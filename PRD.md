# PRD — Unamed Project (Interest-Driven Real-Time Activity Matching)

> **Status:** Draft v0.2 · **Owner:** MexiMexx · **Last updated:** 2026-08-23

---

## 1. Overview

### 1.1 Vision
A **mobile-web-first** platform that synthesizes real-time local activities out of what users genuinely love doing. During onboarding, users declare their passions from a curated interest taxonomy (e.g., *Coding, Futsal, Board Games, Coffee*). Our **affinity engine** continuously detects co-located users whose declared interests and availability overlap, then **synthesizes concrete activity proposals** — e.g., *"Code Jam · 17:00 · Pakuwon Mall"* — which any matched user can claim to host. Groups fill at 2–8 participants; the hangout happens today.

In short: users tell us what they love; the app manufactures the meetup.

**Candidate names:** *Down?* · *Sponty* · *LinkUp* · *Rally*

### 1.2 Problem Statement
- People want spontaneous social activity, but existing tools don't support it:
  - **Meetup** = weeks-ahead planning, large formal groups.
  - **Bumble BFF / dating apps** = profile-first matching, no concrete activity intent.
  - **Group chats** = limited reach, high friction to organize.
- Result: missed hangouts, loneliness, and unused free time.

### 1.3 Target Users
| Segment | Description | Primary use case |
|---|---|---|
| Young urbanites (18–30) | New in town, big student populations | Same-day sports, food, gaming hangouts |
| Hobbyists | Climbers, board gamers, runners, futsal players | Filling a slot ("need 1 more for futsal") |
| Expats / newcomers | No local network yet | Fast way to meet people via shared activities |

### 1.4 Key Differentiators
1. **Interest-synthesized activities (core innovation)** — the app does not merely list what people posted; it *manufactures* activity proposals by clustering nearby users around shared passions, guaranteeing relevant supply even when nobody has hosted yet. Competitors (Timeleft, Meetup) either fix the format (dinners only) or wait for organizers; we generate both supply and demand from the interest graph.
2. **Activity-first, not profile-first** — you match over shared intent and interests, not photos.
3. **Real-time / same-day energy** — proposals and cards expire; the feed is "what's happening soon near me."
4. **Small groups (2–8)** — low social friction, easy commitment.
5. **Mobile-web-first UX** — engineered thumb-first for 360–430px viewports; desktop is progressive enhancement, not an afterthought.

---

## 2. Goals & Success Metrics

### 2.1 Product Goals (v1)
- Prove that strangers will join each other's real-time activities.
- Achieve a repeatable match → meetup loop in at least one launch city.

### 2.2 Success Metrics
| Metric | Definition | Target (90 days post-launch) |
|---|---|---|
| Activation | % of signups who post or join an activity within 48h | ≥ 40% |
| Match rate | % of posted activities that fill up | ≥ 60% |
| Meetup completion | % of full activities where ≥ 80% check in | ≥ 50% |
| Retention | W4 retention of activated users | ≥ 20% |
| Repeat posting | % of hosts posting again within 14 days | ≥ 35% |
| Synthesis share | % of live activities originating from engine-synthesized proposals (vs manual posts) | ≥ 50% |

---

## 3. Core User Flows

### 3.1 The Synthesis Loop (primary flow)

```
┌───────────────┐    ┌─────────────────────┐    ┌──────────────────┐
│ Interest      │───▶│ Demand clustering   │───▶│ Activity proposal│
│ declaration   │    │ (geo × time × tag)  │    │ synthesized      │
└───────────────┘    └─────────────────────┘    └────────┬─────────┘
                                                         │ one-tap claim
┌───────────────┐    ┌─────────────────────┐    ┌────────▼─────────┐
│ Rate + rep    │◀───│ Hangout + check-in  │◀───│ Live activity    │
│ update        │    │                     │    │ (claimer=host)   │
└───────────────┘    └─────────────────────┘    └──────────────────┘
```

1. **Onboard:** sign up (email/OAuth) → select **≥ 3 interests** from taxonomy → set home area + recurring availability windows (e.g., *weekdays after 17:00*).
2. **Get proposed:** the synthesis engine clusters nearby users by shared dominant interest + temporal overlap and generates concrete proposals (*title, venue hint, start time, capacity*) targeted at each cluster.
3. **Claim:** any cluster member can claim a proposal in one tap → becomes host → proposal converts into a live activity card.
4. **Fan-out:** cluster members receive a realtime notification; the card is affinity-ranked to the top of their feed.
5. **Manual posting (fallback path):** power users may still compose a custom activity from scratch.
6. **Join:** request-to-join → host approves (or auto-accept) → group chat unlocks when ≥ 2 participants.
7. **Hang out:** check-in prompt at start time (optional GPS confirm).
8. **Close:** participants rate each other; rep score updates; interest weights reinforce for positively-rated activities; card archives.

### 3.2 Discovery Flow (secondary)
Browse live cards + open proposals sorted by `affinity × distance × recency`; filter by interest & radius.

---

## 4. Feature Spec — v1 MVP

### P0 (must ship)
| Feature | Detail |
|---|---|
| Auth & profiles | Supabase Auth (email + Google OAuth). Profile: name, photo, bio, age, **interest graph**, availability windows, **hangout rep score**. |
| Interest taxonomy & onboarding | Two-level category → interest taxonomy (~60–100 seeded interests). Mandatory selection of ≥ 3 interests with implicit weighting; editable anytime. |
| **Proposal synthesis engine** | Scheduler-driven clustering job (geo × interest × time-overlap) generating `activity_proposals` per §4.1. Venue hints via OSM POI lookup; locale-aware title templates. |
| Claim-to-host flow | Atomic one-tap claim converting a surfaced proposal into a live activity; claimer becomes host. Exactly-once semantics enforced. |
| Activity cards | Category, title, time window (starts within ~6h), map-pin location, radius visibility, capacity 2–8, auto-expiry. |
| Affinity-ranked discovery feed | Realtime feed sorted by `affinity × distance × recency`; interest + radius filters; live updates via Supabase Realtime. |
| Join / approve flow | Request-to-join with host approval, or instant join if auto-accept enabled. |
| Group chat | Auto-created per activity; participants only; text + emoji; report/block. |
| Ratings & rep | Post-hangout thumbs rating; no-show penalties (rep decay after 2 strikes); positive ratings reinforce the relevant interest weights. |
| Safety basics | Report user/activity, block user, community guidelines at signup. |
| Mobile-first responsive shell | Bottom tab navigation, thumb-zone primary actions, ≥44px touch targets, skeleton loaders; desktop = progressive enhancement. |

### P1 (fast follow)
| Feature | Detail |
|---|---|
| Web push notifications | Proposal targeted at you, card filled, chat mentions, hangout starting soon. |
| Installable PWA | Manifest + service worker, offline shell, add-to-homescreen prompt. |
| Boosts (monetized) | Paid visibility boost for activity cards via PayPal. |
| Mutual-unlock contacts | Direct contact unlocked only when both parties rate the hangout positively. |
| Verified badges | Phone verification tier to raise trust. |
| Venue mode pilot | Venues claim listings; sponsored proposals/cards. |

### P2 (later)
- Native mobile apps, planned/multi-day events, public hangout history, referrals, city-launch playbook, ML-personalized ranking on top of rule-based affinity.

### 4.1 Deep Dive: Affinity & Proposal Synthesis Engine (developer spec)

**Interest taxonomy**
- Two-level hierarchy stored in `interests`: `category` (e.g., *Tech*) → `interest` (e.g., *Coding*). Seeded ~60–100 entries across 8–10 categories at MVP; admin-manageable.
- Onboarding requires ≥ 3 selections; each user-interest edge carries a weight `w(u,i) ∈ [0,1]`, initialized uniform (`1/n`).

**User-interest vector & reinforcement**
- Each user `u` holds a sparse weighted vector over the taxonomy.
- Weights **reinforce multiplicatively** after each positively-rated hangout tied to that interest and **decay** with inactivity (exponential half-life ≈ 30 days), yielding a self-improving preference model without explicit ML.

**Pairwise affinity score**
```
A(u,v) = Σ_{i ∈ I_u ∩ I_v} min(w_ui, w_vi) · d̂(u,v)^-1 · t̂(u,v)

d̂ = haversine distance normalized by discovery radius R (default 10km)
t̂ = Jaccard overlap coefficient of declared availability windows
```
Top-K neighbor lists are precomputed nightly and recomputed incrementally on interest/location/profile updates.

**Demand clustering → proposal synthesis (scheduler, every N minutes per metro cell)**
1. Candidate set `C` = users seen in last 24h within radius `R`.
2. Greedily cluster `C` on shared dominant interest `i*`; require `|cluster| ≥ m_min` (default 3) and mean pairwise affinity `≥ τ` (tunable, start 0.35).
3. Per cluster, synthesize proposal `p`:
   - `title` drawn from a locale-aware template pool keyed by interest (*"Code Jam"*, *"Futsal 5v5"*, *"Board Game Night"*),
   - venue hint from OSM POI query near cluster centroid — **public venues only** (malls, cafés, courts, coworking spaces),
   - `starts_at` snapped to next half-hour within the majority availability window,
   - `capacity` sampled in [2,8] (default 6), `expires_at` = starts_at − 90min if unclaimed.
4. Persist to `activity_proposals` with `status='surfaced'`; realtime fan-out to cluster members' feeds ranked by affinity.

**Proposal lifecycle & integrity**
- `surfaced → claimed → live(activity)` or `surfaced → expired`. Claim is an atomic conditional update (`UPDATE ... WHERE status='surfaced'`) guaranteeing exactly-once conversion.
- Anti-gaming: ≤ 1 open proposal per user/day; synthesis rate-limited per (interest, geo-cell); expired unclaimed proposals log telemetry for threshold tuning.

**Cold-start fallback ladder**
While urban density < `m_min`: (a) widen radius progressively, (b) merge adjacent geo-cells, (c) surface *tentative wishlist proposals* that require explicit opt-ins before activation — preserving the illusion of supply while density compounds.

---

## 5. Monetization

| Stream | Model | Phase |
|---|---|---|
| Freemium | Free core. Premium: unlimited daily joins, advanced filters, card viewers. | v1.1 |
| Boosts | Pay to pin/promote your activity card in the nearby feed. | v1.1 |
| Venue partnerships | Sponsored placements / booking fees with cafes, futsal courts, gyms. | v2 |
| Event take-rate | Small fee on paid activities (hosted classes etc.). | v3 |

**Payments:** all transactions processed via **PayPal** (PayPal balance, linked cards; local payment methods via PayPal's supported coverage). Currency: IDR first.

---

## 6. Tech Stack & Architecture

| Layer | Choice | Notes |
|---|---|---|
| Frontend | **Next.js** (App Router, TypeScript, Tailwind) | SSR + PWA-ready web app |
| API | **Express** (Node.js, TypeScript) | Business logic layer; REST |
| DB / Auth / Realtime | **Supabase** | Postgres + RLS, Auth, Realtime for chat & feed |
| Payments | **PayPal** | Invoice + local payment methods; webhook-driven fulfillment |
| Geo queries | PostGIS extension (Supabase) | Radius-based discovery feed |
| Hosting | Vercel (Next.js) + Railway/Fly.io (Express) | Cheap start, easy scale |
| Maps | MapLibre / Leaflet + OpenStreetMap tiles | No vendor lock-in at MVP |

### Data model (sketch)
```sql
users(id, auth_id, name, photo_url, bio, birthdate,
      home_geog geography(point), rep_score, created_at)
interests(id, category_id, slug, label, template_pool jsonb)   -- taxonomy + title templates
user_interests(user_id, interest_id, weight numeric, created_at)
availability_windows(user_id, day_of_week int, start_time time, end_time time)
activity_proposals(id, interest_id, title, venue_hint, geog geography(point),
                   starts_at, expires_at, capacity int,
                   target_user_ids uuid[],
                   status[surfaced|claimed|expired], claimed_by uuid, created_at)
activities(id, host_id, interest_id, proposal_id nullable, title, note,
           geog geography(point), starts_at, expires_at, capacity, auto_accept,
           status[live|full|done|cancelled], created_at)
participants(activity_id, user_id, state[requested|joined|checked_in|no_show], joined_at)
messages(id, activity_id, sender_id, body, created_at)
ratings(activity_id, rater_id, ratee_id, thumbs_up, flagged, created_at)
payments(id, user_id, paypal_order_id, product[boost|premium], amount_idr, status, created_at)
```

### Key flows (backend)
- **Synthesis job:** cron per metro cell → load 24h-active candidates → cluster by dominant shared interest (`m_min`, `τ`) → insert `activity_proposals` → Supabase Realtime fan-out to `target_user_ids`.
- **Claim:** `POST /proposals/:id/claim` → atomic `status` transition → creates `activities` row + chat channel → realtime notify cluster.
- **Discovery:** `GET /feed?lat&lng&radius&interests` → PostGIS radius query union of live activities + surfaced proposals, ranked `affinity × distance × recency`.
- **Reinforcement:** on activity completion, ratings job adjusts `user_interests.weight` (+ positive, exponential decay scheduled).
- **Chat:** Supabase Realtime channel per activity; Express validates membership before send.
- **Payments:** PayPal webhook → verify signature → activate boost/premium → update `payments`.

---

## 7. Non-Functional Requirements

### 7.1 Design Principles — Mobile Web First
- Layouts optimized for **360–430px** viewports; desktop rendered as progressive enhancement.
- **Bottom tab navigation** (Home feed / Proposals / Host / Chats / Profile); all primary actions within thumb reach; touch targets ≥ 44×44px.
- Core loops (view proposal → claim; view card → join) achievable in **≤ 3 taps**.
- Skeleton loading + optimistic UI for join/claim actions.
- Performance budget: Lighthouse mobile ≥ 85, TTI < 3s on mid-range Android over 4G.

### 7.2 Platform & Reliability
- **Performance:** feed loads < 1.5s p95 at city-scale data (< 100k activities).
- **Realtime latency:** chat message delivery < 500ms; proposal fan-out < 2s from synthesis.
- **Privacy:** precise location stored only for active activities/proposals; profile location fuzzed to ~1km; proposal venue hints limited to public POIs. GDPR/PDP-law friendly: export & delete account.
- **Safety:** photo moderation on upload, block/report SLA < 24h, no exact home addresses in v1 (public meeting spots only).
- **Availability:** 99.5% target at MVP.

---

## 8. Out of Scope (v1)

- Native iOS/Android apps
- Planned/multi-day events and ticketing
- In-app payments between users
- DMs outside activity group chats
- ML-based personalized ranking (v1 ships deterministic rule-based affinity scoring; learned models are P2)

---

## 9. Open Questions & Risks

| Risk | Impact | Mitigation |
|---|---|---|
| **Cold start** — empty feed kills retention | High | Synthesis fallback ladder (widen radius → merge cells → tentative wishlist proposals); seed with campus/community ambassadors in one city |
| Harassment / unsafe meetups | High | Public-place-only prompts, ratings, verification tier, fast report handling |
| Location privacy concerns | Medium | Fuzzed locations, join-to-reveal exact spot, clear privacy copy |
| Host flakiness (cards expiring unfilled) | Medium | Rep incentives, reminder nudges, minimum viable capacity defaults |
| PayPal KYC/compliance lead time | Medium | Start merchant onboarding during development |

### Open questions
1. Launch city? (affects seeding strategy & language: ID vs EN first)
2. Minimum age — 17+ or 13+ with parental consent?
3. Auto-accept default on or off?
4. Do we require phone verification before joining, or only to post?

---

## 10. Milestones

| Milestone | Scope | Est. |
|---|---|---|
| M0 — Foundations | Repo, CI, auth, profiles, interest taxonomy + onboarding, schema migrations | 2 wks |
| M1 — Core loop | Synthesis engine v0 (rule-based clustering), proposal feed, claim-to-host, join flow, realtime chat, check-in, ratings | 5 wks |
| M2 — Private beta | One city, 50–100 seed users, synthesis telemetry + threshold tuning, analytics wired | 2 wks |
| M3 — Monetization | PayPal integration, boosts + premium tier | 2 wks |
| M4 — Public launch | Push notifications, moderation tooling, performance pass | 3 wks |