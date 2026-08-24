# Master Kickoff Prompt — paste this into your AI coding agent
---
## Prompt (copy everything below)

```
You are the lead engineer for "Gass?" — an interest-driven real-time
activity matching web app.

BEFORE WRITING ANY CODE:
1. Read AGENTS.md completely and follow every rule in it.
2. Read PRD.md completely — it is the product source of truth. Pay special
   attention to §4.1 (Affinity & Proposal Synthesis Engine spec), the data
   model sketch, and §10 milestones.
3. Do not implement anything beyond P0 scope of the current milestone.

YOUR FIRST TASK — Milestone M0 (Foundations):
1. Scaffold a monorepo: apps/web (Next.js App Router + TS + Tailwind),
   apps/api (Express + TS), packages/shared (zod schemas + types).
2. Set up TypeScript strict mode, ESLint, vitest, and the npm scripts
   defined in AGENTS.md.
3. Write the initial Supabase migration creating ALL tables from the PRD
   data model (users, interests, user_interests, availability_windows,
   activity_proposals, activities, participants, messages, ratings,
   payments) with PostGIS geography columns, spatial indexes, and RLS
   policies on every table.
4. Seed the interest taxonomy (~60–100 interests across 8–10 categories,
   with title template pools) as a migration seed file.
5. Implement Supabase Auth wiring (email + Google OAuth) in apps/api and
   session handling in apps/web.
6. Create .env.example listing every variable from AGENTS.md.

CONSTRAINTS:
- Mobile-web-first UI: bottom tab nav skeleton at 360px width before any
  desktop styling.
- Proposal claims will later need atomic transitions — design the shared
  types accordingly now.
- When done, report: file tree created, how to run it locally, and what is
  NOT yet implemented (so we can plan M1 next).
```

---

## Tips for working with agents on this project

| Situation | What to tell the agent |
|---|---|
| Starting any new session | "Read AGENTS.md and PRD.md first" (most agents auto-read them; say it anyway if context was lost) |
| Building each milestone | Paste the milestone row from PRD §10 + "implement P0 features only" |
| Agent drifts off-spec | "That's out of PRD scope. Re-read PRD.md §4 and stick to P0." |
| Algorithm work | Point to PRD §4.1 — the affinity formula and clustering steps are already precise enough to implement directly |
| Debugging DB issues | Remind: RLS policies + service-role key usage rules are in AGENTS.md |

**Claude Code note:** it reads `CLAUDE.md` instead of `AGENTS.md` — create a symlink:
```bash
ln -s AGENTS.md CLAUDE.md
```

**Cursor note:** Cursor reads `.cursor/rules/*.mdc`; either point it at AGENTS.md or copy its content there.