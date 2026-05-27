import { Router } from "express";
import { subscriptions, videos } from "../store/index.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/clients/me/feed", requireAuth, (req: AuthRequest, res) => {
  if (req.userRole === "trainer") {
    res.status(403).json({ error: "Clients only" });
    return;
  }

  const activeTrainerIds = subscriptions
    .filter((s) => s.clientId === req.userId && s.status === "active")
    .map((s) => s.trainerId);

  const feed = videos
    .filter((v) => activeTrainerIds.includes(v.trainerId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(feed);
});

router.get("/clients/me/stats", requireAuth, (req: AuthRequest, res) => {
  if (req.userRole === "trainer") {
    res.status(403).json({ error: "Clients only" });
    return;
  }

  const allSubs = subscriptions.filter((s) => s.clientId === req.userId);
  const activeSubs = allSubs.filter((s) => s.status === "active");

  const activeTrainerIds = activeSubs.map((s) => s.trainerId);
  const totalVideosAvailable = videos.filter((v) =>
    activeTrainerIds.includes(v.trainerId)
  ).length;

  res.json({
    totalSubscriptions: allSubs.length,
    activeSubscriptions: activeSubs.length,
    totalVideosAvailable,
  });
});

export default router;
