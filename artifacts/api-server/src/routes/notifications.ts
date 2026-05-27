import { Router, type Response } from "express";
import {
  notifications,
  registerSseClient,
} from "../store/notifications.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

// SSE stream endpoint — accepts token via query param because EventSource can't send headers
router.get("/notifications/stream", (req: AuthRequest, res: Response) => {
  // Try Authorization header first, fall back to ?token= query param (needed for EventSource)
  const { token: queryToken } = req.query as { token?: string };
  if (queryToken && !req.headers["authorization"]) {
    req.headers["authorization"] = `Bearer ${queryToken}`;
  }
  return requireAuth(req, res, () => _handleSse(req, res));
});

function _handleSse(req: AuthRequest, res: Response) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.flushHeaders();

  // Send a heartbeat comment immediately so the connection is confirmed open
  res.write(": connected\n\n");

  const userId = req.userId!;
  const unregister = registerSseClient(userId, (data) => {
    res.write(data);
  });

  // Heartbeat every 25s to prevent proxy timeouts
  const heartbeat = setInterval(() => {
    res.write(": heartbeat\n\n");
  }, 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    unregister();
  });
}

// REST: list all notifications for current user
router.get("/notifications", requireAuth, (req: AuthRequest, res) => {
  const userNotifs = notifications
    .filter((n) => n.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(userNotifs);
});

// REST: unread count
router.get("/notifications/unread-count", requireAuth, (req: AuthRequest, res) => {
  const count = notifications.filter((n) => n.userId === req.userId && !n.read).length;
  res.json({ count });
});

// REST: mark one as read
router.post("/notifications/:notificationId/read", requireAuth, (req: AuthRequest, res) => {
  const n = notifications.find(
    (n) => n.id === req.params["notificationId"] && n.userId === req.userId
  );
  if (!n) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  n.read = true;
  res.json(n);
});

// REST: mark all as read
router.post("/notifications/read-all", requireAuth, (req: AuthRequest, res) => {
  notifications
    .filter((n) => n.userId === req.userId)
    .forEach((n) => { n.read = true; });
  res.json({ count: 0 });
});

export default router;
