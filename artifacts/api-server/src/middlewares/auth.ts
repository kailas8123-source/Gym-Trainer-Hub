import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { users } from "../store/index.js";

const JWT_SECRET = process.env["JWT_SECRET"] || "fitcoach-mock-secret-key-2024";

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
}

export function generateToken(userId: string) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers["authorization"];
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = users.find((u) => u.id === payload.userId);
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }
    req.userId = payload.userId;
    req.userRole = user.role;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

export function requireTrainer(req: AuthRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.userRole !== "trainer") {
      res.status(403).json({ error: "Trainers only" });
      return;
    }
    next();
  });
}
