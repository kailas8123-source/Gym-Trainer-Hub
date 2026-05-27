import { Router } from "express";
import { videos, users, subscriptions, nextId } from "../store/index.js";
import { requireAuth, requireTrainer, type AuthRequest } from "../middlewares/auth.js";
import { notifyNewVideo } from "../store/notifications.js";

const router = Router();

router.get("/videos", requireAuth, (req: AuthRequest, res) => {
  const { trainerId } = req.query as { trainerId?: string };

  let result = [...videos];

  if (trainerId) {
    result = result.filter((v) => v.trainerId === trainerId);
  } else if (req.userRole === "trainer") {
    result = result.filter((v) => v.trainerId === req.userId);
  }

  result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(result);
});

router.post("/videos", requireTrainer, (req: AuthRequest, res) => {
  const { title, description, videoUrl, thumbnailUrl, duration, category } = req.body as {
    title: string;
    description?: string;
    videoUrl: string;
    thumbnailUrl?: string;
    duration?: string;
    category?: string;
  };

  if (!title || !videoUrl) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const trainer = users.find((u) => u.id === req.userId)!;
  const video = {
    id: nextId(),
    title,
    description: description ?? null,
    trainerId: req.userId!,
    trainerName: trainer.name,
    videoUrl,
    thumbnailUrl: thumbnailUrl ?? null,
    duration: duration ?? null,
    category: category ?? null,
    createdAt: new Date().toISOString(),
  };

  videos.push(video);

  // Notify all active subscribers of this trainer
  const activeSubscriberIds = subscriptions
    .filter((s) => s.trainerId === req.userId && s.status === "active")
    .map((s) => s.clientId);

  for (const clientId of activeSubscriberIds) {
    notifyNewVideo(clientId, trainer.name, trainer.avatarUrl, title, video.id);
  }

  res.status(201).json(video);
});

router.get("/videos/:videoId", requireAuth, (req, res) => {
  const video = videos.find((v) => v.id === req.params["videoId"]);
  if (!video) {
    res.status(404).json({ error: "Video not found" });
    return;
  }
  res.json(video);
});

router.delete("/videos/:videoId", requireTrainer, (req: AuthRequest, res) => {
  const idx = videos.findIndex(
    (v) => v.id === req.params["videoId"] && v.trainerId === req.userId
  );
  if (idx === -1) {
    res.status(404).json({ error: "Video not found" });
    return;
  }
  videos.splice(idx, 1);
  res.status(204).send();
});

export default router;
