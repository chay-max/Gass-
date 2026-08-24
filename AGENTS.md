# AGENTS.md — Instructions for AI Coding Agents

## Project
Interest-driven real-time activity matching web app ("Unamed Project").
Users declare interests → synthesis engine clusters nearby users by shared interest + availability → generates activity proposals (e.g., "Code Jam · 17:00 · Pakuwon Mall") → any matched user claims it to host → group fills 2–8 → hangout happens today.

**📖 Source of truth: [`PRD.md`](./PRD.md)** — read it fully before writing code. Feature priorities (P0/P1/P2), data model, affinity algorithm spec, and milestones live there. Do not invent features outside its scope; if requirements are ambiguous, ask.

## Tech Stack (locked — do not substitute)
| Layer | Choice |
|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS, mobile-web-first (360–430px primary target) |
| API | Express + TypeScript (separate service) |
| DB/Auth/Realtime | Supabase (Postgres + PostGIS, RLS enabled on all tables, Realtime channels) |
| Payments | PayPal (webhook-driven fulfillment, always verify signatures server-side) |
| Maps | MapLibre/Leaflet + OpenStreetMap |

## Suggested Structure (monorepo)
```
apps/web      # Next.js frontend
apps/api      # Express API
packages/shared  # zod schemas + shared types
```

## Commands
```bash
npm run dev        # run web + api concurrently
npm run build      # production build
npm run lint       # eslint — must pass before committing
npm run typecheck  # tsc --noEmit — must pass before committing
npm run test       # vitest
```

## Environment Variables (never commit real values)
```
SUPABASE_URL=            SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # server-only, NEVER expose to client
PAYPAL_CLIENT_ID=       PAYPAL_CLIENT_SECRET=      PAYPAL_WEBHOOK_ID=
NEXT_PUBLIC_APP_URL=
MAPTILER_API_KEY=        # optional, OSM works without
```

## Engineering Rules
1. **TypeScript strict mode** everywhere; validate external input with zod.
2. **RLS is mandatory**: every table has row-level security policies; the API uses the service-role key only for synthesis jobs/webhooks.
3. **Proposal claim must be atomic**: single conditional `UPDATE ... WHERE status='surfaced'`; never check-then-write.
4. Mobile-first styling: design for smallest viewport, enhance upward; touch targets ≥44px; bottom tab nav per PRD §7.1.
5. All geo queries use PostGIS (`geography` type + spatial index), not lat/lng math in JS.
6. No comments explaining obvious code; write self-documenting names. JSDoc only for non-obvious algorithms (affinity scoring).
7. Migrations via supabase CLI files in `/supabase/migrations`, numbered sequentially.
8. Follow milestone order (PRD §10): M0 foundations → M1 core loop → … Don't jump ahead to monetization before the core loop works.
9. Write tests for: affinity score function, claim atomicity, join capacity edge cases, webhook signature verification.

## Definition of Done (per feature)
- [ ] Typecheck + lint pass
- [ ] Tests written and green
- [ ] RLS policies added for any new table
- [ ] Works at 360px viewport width
- [ ] Analytics event emitted (activation-relevant flows)