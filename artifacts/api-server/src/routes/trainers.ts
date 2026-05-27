import { Router } from "express";
import { users, plans, videos, subscriptions, publicUser } from "../store/index.js";
import { requireAuth, requireTrainer, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/trainers", (_req, res) => {
  const trainers = users.filter((u) => u.role === "trainer");

  const result = trainers.map((t) => {
    const plan = plans.get(t.id) ?? { monthlyPrice: 199, quarterlyPrice: 299 };
    const trainerVideos = videos.filter((v) => v.trainerId === t.id);
    const subCount = subscriptions.filter(
      (s) => s.trainerId === t.id && s.status === "active"
    ).length;

    return {
      ...publicUser(t),
      plan,
      videoCount: trainerVideos.length,
      subscriberCount: subCount,
      videos: trainerVideos,
    };
  });

  res.json(result);
});

router.get("/trainers/me/stats", requireTrainer, (req: AuthRequest, res) => {
  const trainerId = req.userId!;
  const activeSubs = subscriptions.filter(
    (s) => s.trainerId === trainerId && s.status === "active"
  );
  const totalVideos = videos.filter((v) => v.trainerId === trainerId).length;

  const monthlyRevenue = activeSubs
    .filter((s) => s.plan === "monthly")
    .reduce((acc, s) => acc + s.amount, 0);
  const quarterlyRevenue = activeSubs
    .filter((s) => s.plan === "quarterly")
    .reduce((acc, s) => acc + s.amount, 0);

  const recentClientIds = [...new Set(activeSubs.map((s) => s.clientId))].slice(0, 5);
  const recentSubscribers = recentClientIds
    .map((id) => users.find((u) => u.id === id))
    .filter(Boolean)
    .map((u) => publicUser(u!));

  res.json({
    totalSubscribers: activeSubs.length,
    totalVideos,
    monthlyRevenue,
    quarterlyRevenue,
    recentSubscribers,
  });
});

router.put("/trainers/me/plan", requireTrainer, (req: AuthRequest, res) => {
  const { monthlyPrice, quarterlyPrice } = req.body as {
    monthlyPrice: number;
    quarterlyPrice: number;
  };

  if (!monthlyPrice || !quarterlyPrice) {
    res.status(400).json({ error: "Missing prices" });
    return;
  }

  plans.set(req.userId!, { monthlyPrice, quarterlyPrice });
  res.json({ monthlyPrice, quarterlyPrice });
});

router.get("/trainers/:trainerId", (req, res) => {
  const { trainerId } = req.params;
  const trainer = users.find((u) => u.id === trainerId && u.role === "trainer");
  if (!trainer) {
    res.status(404).json({ error: "Trainer not found" });
    return;
  }

  const plan = plans.get(trainerId) ?? { monthlyPrice: 199, quarterlyPrice: 299 };
  const trainerVideos = videos.filter((v) => v.trainerId === trainerId);
  const subCount = subscriptions.filter(
    (s) => s.trainerId === trainerId && s.status === "active"
  ).length;

  res.json({
    ...publicUser(trainer),
    plan,
    videoCount: trainerVideos.length,
    subscriberCount: subCount,
    videos: trainerVideos,
  });
});

export default router;
