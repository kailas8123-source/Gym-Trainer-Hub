# FitCoach — Gym Training Platform

A full-stack gym training web app where trainers sell workout video subscriptions to clients.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at /api)
- `pnpm --filter @workspace/gym-app run dev` — run the React frontend (port 23457, served at /)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + JWT (jsonwebtoken) + bcryptjs
- DB: In-memory mock store (seeded with mock trainers, clients, videos, subscriptions)
- Frontend: React + Vite + Wouter + TanStack Query + Framer Motion
- Validation: Zod (zod/v4), Orval codegen
- UI: Glassmorphic dark theme with neon green accent (Tailwind CSS)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — generated React Query hooks (from codegen)
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `artifacts/api-server/src/store/index.ts` — in-memory data store with seed data
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth middleware
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/gym-app/src/` — React frontend
- `artifacts/gym-app/src/contexts/AuthContext.tsx` — JWT auth state management

## Architecture decisions

- All data is in-memory (no real MongoDB); restart the API server resets data to seeded mock data.
- JWT secret defaults to a hardcoded dev string if `JWT_SECRET` env var is not set.
- Video "uploads" store a URL string only — no actual file upload (S3 is mocked out).
- Razorpay subscriptions are mocked — payment always succeeds instantly.
- Routes use OpenAPI-first codegen: edit `openapi.yaml` and re-run codegen before touching frontend code.

## Product

- **Trainers** can register, set subscription prices (₹199/month or ₹299/quarter), upload workout videos, and view their subscriber stats and revenue.
- **Clients** can register, browse trainers, subscribe via mock Razorpay, and watch videos from subscribed trainers.
- Role-aware dashboard and navigation: different views for trainers vs clients.

## Mock login credentials

| Role    | Email                   | Password     |
|---------|-------------------------|--------------|
| Trainer | arjun@fitcoach.com      | password123  |
| Trainer | priya@fitcoach.com      | password123  |
| Trainer | rohan@fitcoach.com      | password123  |
| Client  | kavya@example.com       | password123  |
| Client  | vikram@example.com      | password123  |

## User preferences

- Mock/demo mode: no real external services required.
- Glassmorphic dark UI with neon green (#ADFF2F) accent color.

## Gotchas

- Always run codegen after editing `openapi.yaml`.
- In-memory store resets on API server restart — re-register or use seeded accounts.
- The `trainers/me/stats` and `trainers/me/plan` routes must be defined BEFORE `trainers/:trainerId` in Express to avoid route shadowing.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
