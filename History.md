# History — AI Contributor Log

Every AI model that contributed to this repo, what it did, and its rough share of
the project as it stands. Human (MexiMexx) owns product direction and review.

| # | Model / Agent | When | What it did | Rough impact |
|---|---------------|------|-------------|--------------|
| 1 | **Claude (Anthropic)** — via Claude Code | 2026-08-23 | PRD.md v0.1–v0.2, AGENTS.md, COMPETITIVE-ANALYSIS.md, MASTER-PROMPT.md — full product spec, data model sketch, affinity algorithm spec, milestone plan. Monorepo scaffold: workspaces, tsconfig.base, package scripts. | **~20%** |
| 2 | **GPT-5 Codex (OpenAI)** — via Codex CLI | 2026-08-24 | API service (apps/api): Express server, claim atomicity route, join/approve routes, phone-verify gate, synthesis engine + affinity math (`affinity.ts`, `synthesis.ts`), chat-snapshot job. Vitest suites: affinity, claim, join-capacity, phone-gate, chat-snapshot, synthesis, haversine. Supabase migrations 0001–0003 (schema, RLS, interest seed). Scripts: apply-migrations, seed-demo, seed-activity, e2e-test, claim-atomicity-test, clean-test, test-anon, test-supabase. | **~45%** |
| 3 | **ox-alpha (undisclosed)** — via Hermes Agent | 2026-08-24 | Entire frontend (apps/web): Next.js App Router shell, Tailwind v4 setup, mobile-first bottom tab nav, Home feed (proposals + live cards), Proposals list + detail with claim-to-host, Activity detail with join, Host form (phone-gate aware), Chats index + realtime group chat (Supabase channel), Onboarding interest picker (≥3 rule) with demo identities, Profile page, middleware onboarding gate. Shared `lib/` helpers (api client, auth shim, geo hook, formatters), UI primitives (skeletons, error notes, buttons). Migration 0004 (users_insert_own RLS), .env.example refresh for NEXT_PUBLIC vars. This History.md. | **~35%** |
| 4 | **ox-alpha (undisclosed)** — via Hermes Agent | 2026-08-24 | Full UI/UX overhaul of apps/web per PRD §7.1 + agent-skills design guidance (high-end-visual-design, design-taste-frontend, frontend-ui-engineering): dark glass design system in `globals.css` (@theme tokens iris/mint/ember, double-bezel `.bezel`/`.core`, `.glass`, spring `.press`, staggered `.reveal`, reduced-motion guard), Outfit font via next/font, Phosphor icons replacing emoji chrome, floating glass pill TabBar with center Host FAB, ambient radial background field, redesigned cards (live pulse dot, capacity dots), onboarding progress bar, all 9 routes restyled. Typecheck/lint/build green, 41 tests pass. | **~42%** |

> Keep appending rows as new models contribute. Percentages are rough shares of
> total project value/content at time of writing; they don't need to sum to 100.
