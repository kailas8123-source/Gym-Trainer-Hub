import bcrypt from "bcryptjs";

export type Role = "trainer" | "client";
export type SubscriptionPlan = "monthly" | "quarterly";
export type SubscriptionStatus = "active" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  bio: string | null;
  specialization: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Plan {
  monthlyPrice: number;
  quarterlyPrice: number;
}

export interface Video {
  id: string;
  title: string;
  description: string | null;
  trainerId: string;
  trainerName: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: string | null;
  category: string | null;
  createdAt: string;
}

export interface Subscription {
  id: string;
  clientId: string;
  trainerId: string;
  plan: SubscriptionPlan;
  amount: number;
  status: SubscriptionStatus;
  razorpayOrderId: string | null;
  createdAt: string;
  expiresAt: string;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 86400000).toISOString();
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

export const users: User[] = [];
export const plans: Map<string, Plan> = new Map();
export const videos: Video[] = [];
export const subscriptions: Subscription[] = [];

async function seed() {
  const hash = (p: string) => bcrypt.hashSync(p, 8);

  const t1: User = {
    id: "trainer1",
    name: "Arjun Sharma",
    email: "arjun@fitcoach.com",
    passwordHash: hash("password123"),
    role: "trainer",
    bio: "NASM-certified personal trainer with 8 years of experience in strength training and functional fitness. Former national-level powerlifter.",
    specialization: "Strength & Powerlifting",
    avatarUrl: "https://i.pravatar.cc/150?img=11",
    createdAt: daysAgo(200),
  };
  const t2: User = {
    id: "trainer2",
    name: "Priya Nair",
    email: "priya@fitcoach.com",
    passwordHash: hash("password123"),
    role: "trainer",
    bio: "Yoga & HIIT specialist. RYT-500 certified yoga instructor and certified HIIT coach. Passionate about holistic wellness and movement.",
    specialization: "Yoga & HIIT",
    avatarUrl: "https://i.pravatar.cc/150?img=47",
    createdAt: daysAgo(180),
  };
  const t3: User = {
    id: "trainer3",
    name: "Rohan Kapoor",
    email: "rohan@fitcoach.com",
    passwordHash: hash("password123"),
    role: "trainer",
    bio: "Sports performance coach specializing in athletic conditioning, speed training, and injury prevention protocols.",
    specialization: "Athletic Conditioning",
    avatarUrl: "https://i.pravatar.cc/150?img=15",
    createdAt: daysAgo(150),
  };

  const c1: User = {
    id: "client1",
    name: "Kavya Reddy",
    email: "kavya@example.com",
    passwordHash: hash("password123"),
    role: "client",
    bio: null,
    specialization: null,
    avatarUrl: "https://i.pravatar.cc/150?img=23",
    createdAt: daysAgo(90),
  };
  const c2: User = {
    id: "client2",
    name: "Vikram Mehta",
    email: "vikram@example.com",
    passwordHash: hash("password123"),
    role: "client",
    bio: null,
    specialization: null,
    avatarUrl: "https://i.pravatar.cc/150?img=52",
    createdAt: daysAgo(60),
  };

  users.push(t1, t2, t3, c1, c2);

  plans.set("trainer1", { monthlyPrice: 199, quarterlyPrice: 299 });
  plans.set("trainer2", { monthlyPrice: 199, quarterlyPrice: 299 });
  plans.set("trainer3", { monthlyPrice: 199, quarterlyPrice: 299 });

  const thumbs = [
    "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=480&q=80",
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=480&q=80",
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=480&q=80",
    "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=480&q=80",
    "https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=480&q=80",
    "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=480&q=80",
  ];

  const vids: Omit<Video, "id">[] = [
    { title: "Deadlift Fundamentals", description: "Master the hip hinge and build a foundation for heavy pulls.", trainerId: "trainer1", trainerName: "Arjun Sharma", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[0], duration: "18:32", category: "Strength", createdAt: daysAgo(60) },
    { title: "5x5 Strength Program – Week 1", description: "Full walkthrough of the classic 5x5 protocol for maximum strength gains.", trainerId: "trainer1", trainerName: "Arjun Sharma", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[1], duration: "24:10", category: "Strength", createdAt: daysAgo(45) },
    { title: "Squat Depth & Mobility", description: "How to achieve proper squat depth and fix common mobility restrictions.", trainerId: "trainer1", trainerName: "Arjun Sharma", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[2], duration: "15:00", category: "Mobility", createdAt: daysAgo(30) },
    { title: "Morning Yoga Flow – 30 Min", description: "Energizing morning flow to activate your body and center your mind.", trainerId: "trainer2", trainerName: "Priya Nair", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[3], duration: "30:00", category: "Yoga", createdAt: daysAgo(55) },
    { title: "HIIT Cardio Blast", description: "High-intensity interval training — burn 400+ calories in 20 minutes.", trainerId: "trainer2", trainerName: "Priya Nair", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[4], duration: "20:00", category: "HIIT", createdAt: daysAgo(40) },
    { title: "Sprint & Agility Drills", description: "Elite-level speed and agility drills used by professional athletes.", trainerId: "trainer3", trainerName: "Rohan Kapoor", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4", thumbnailUrl: thumbs[5], duration: "22:45", category: "Cardio", createdAt: daysAgo(35) },
  ];

  for (const v of vids) {
    videos.push({ id: uid(), ...v });
  }

  const sub1: Subscription = {
    id: uid(),
    clientId: "client1",
    trainerId: "trainer1",
    plan: "quarterly",
    amount: 299,
    status: "active",
    razorpayOrderId: "order_mock_001",
    createdAt: daysAgo(30),
    expiresAt: daysFromNow(60),
  };
  const sub2: Subscription = {
    id: uid(),
    clientId: "client1",
    trainerId: "trainer2",
    plan: "monthly",
    amount: 199,
    status: "active",
    razorpayOrderId: "order_mock_002",
    createdAt: daysAgo(10),
    expiresAt: daysFromNow(20),
  };
  const sub3: Subscription = {
    id: uid(),
    clientId: "client2",
    trainerId: "trainer1",
    plan: "monthly",
    amount: 199,
    status: "active",
    razorpayOrderId: "order_mock_003",
    createdAt: daysAgo(5),
    expiresAt: daysFromNow(25),
  };

  subscriptions.push(sub1, sub2, sub3);
}

seed().catch(console.error);

export function nextId() {
  return uid();
}

export function daysLater(days: number) {
  return daysFromNow(days);
}

export function publicUser(u: User) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    bio: u.bio,
    specialization: u.specialization,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
  };
}
