import { Router } from "express";
import bcrypt from "bcryptjs";
import { users, publicUser, nextId } from "../store/index.js";
import { generateToken, requireAuth, type AuthRequest } from "../middlewares/auth.js";
import { plans } from "../store/index.js";

const router = Router();

router.post("/auth/register", async (req, res) => {
  const { name, email, password, role, bio, specialization } = req.body as {
    name: string;
    email: string;
    password: string;
    role: "trainer" | "client";
    bio?: string;
    specialization?: string;
  };

  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  if (!["trainer", "client"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  if (users.find((u) => u.email === email)) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 8);
  const id = nextId();

  const user = {
    id,
    name,
    email,
    passwordHash,
    role,
    bio: bio ?? null,
    specialization: specialization ?? null,
    avatarUrl: `https://i.pravatar.cc/150?u=${id}`,
    createdAt: new Date().toISOString(),
  };

  users.push(user);

  if (role === "trainer") {
    plans.set(id, { monthlyPrice: 199, quarterlyPrice: 299 });
  }

  const token = generateToken(id);
  res.status(201).json({ token, user: publicUser(user) });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    res.status(400).json({ error: "Missing credentials" });
    return;
  }

  const user = users.find((u) => u.email === email);
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = generateToken(user.id);
  res.json({ token, user: publicUser(user) });
});

router.get("/auth/me", requireAuth, (req: AuthRequest, res) => {
  const user = users.find((u) => u.id === req.userId);
  if (!user) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(publicUser(user));
});

export default router;
