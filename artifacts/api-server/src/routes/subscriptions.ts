import { Router } from "express";
import { subscriptions, users, plans, nextId, daysLater, publicUser } from "../store/index.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";
import { notifyNewSubscriber } from "../store/notifications.js";

const router = Router();

function enrichSub(s: (typeof subscriptions)[number]) {
  const trainer = users.find((u) => u.id === s.trainerId);
  return {
    ...s,
    trainerName: trainer?.name ?? "Unknown",
    trainerAvatarUrl: trainer?.avatarUrl ?? null,
  };
}

router.get("/subscriptions", requireAuth, (req: AuthRequest, res) => {
  let result;
  if (req.userRole === "trainer") {
    result = subscriptions.filter((s) => s.trainerId === req.userId).map(enrichSub);
  } else {
    result = subscriptions.filter((s) => s.clientId === req.userId).map(enrichSub);
  }
  res.json(result);
});

router.post("/subscriptions", requireAuth, (req: AuthRequest, res) => {
  if (req.userRole === "trainer") {
    res.status(403).json({ error: "Trainers cannot subscribe" });
    return;
  }

  const { trainerId, plan } = req.body as {
    trainerId: string;
    plan: "monthly" | "quarterly";
  };

  if (!trainerId || !["monthly", "quarterly"].includes(plan)) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const existing = subscriptions.find(
    (s) =>
      s.clientId === req.userId &&
      s.trainerId === trainerId &&
      s.status === "active"
  );
  if (existing) {
    res.status(400).json({ error: "Already subscribed to this trainer" });
    return;
  }

  const trainerPlan = plans.get(trainerId) ?? { monthlyPrice: 199, quarterlyPrice: 299 };
  const amount = plan === "monthly" ? trainerPlan.monthlyPrice : trainerPlan.quarterlyPrice;
  const days = plan === "monthly" ? 30 : 90;

  const sub = {
    id: nextId(),
    clientId: req.userId!,
    trainerId,
    plan,
    amount,
    status: "active" as const,
    razorpayOrderId: `order_mock_${nextId()}`,
    createdAt: new Date().toISOString(),
    expiresAt: daysLater(days),
  };

  subscriptions.push(sub);

  // Notify the trainer about their new subscriber
  const client = users.find((u) => u.id === req.userId);
  if (client) {
    notifyNewSubscriber(trainerId, client.name, client.avatarUrl, plan);
  }

  res.status(201).json(enrichSub(sub));
});

router.post("/subscriptions/:subscriptionId/cancel", requireAuth, (req: AuthRequest, res) => {
  const sub = subscriptions.find(
    (s) =>
      s.id === req.params["subscriptionId"] &&
      (s.clientId === req.userId || s.trainerId === req.userId)
  );

  if (!sub) {
    res.status(404).json({ error: "Subscription not found" });
    return;
  }

  sub.status = "cancelled";
  res.json(enrichSub(sub));
});

export default router;
