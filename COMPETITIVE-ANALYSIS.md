# Competitive Analysis — Unamed Project

> Researched: 2026-08-23 · Sources: TechCrunch, SELF, Seattle Times, app stores, company sites

## Market Snapshot

The friendship/social-discovery market is hot: local-focused friendship apps collectively generated **~$16M US consumer spend** and **~4.3M downloads** in early 2025–2026 (Appfigures via TechCrunch). Big players own *planned* socializing; **nobody owns real-time, same-day matching at scale yet** — that's the open lane we're aiming at.

---

## Competitor Breakdown

### 1. Meetup (since 2002 · global giant)
Interest-based groups + organized events, most cities worldwide.
**Steal-worthy features:**
- Deep category system (any hobby has a home) + powerful organizer tools
- Recurring events & RSVPs — infrastructure for habit formation
- Group chat + photo sharing per event builds continuity
- Organizer subscriptions ($16.49–47/mo) = proven B2B-ish revenue
**Weakness:** 20–200 person events, rotating strangers, weeks-ahead planning. No intimacy, no spontaneity.

### 2. Bumble For Friends (relaunched Sep 2025 on Geneva tech)
Standalone friendship app from Bumble; just pivoted hard into groups.
**Steal-worthy features:**
- New **Groups tab**: chat rooms + in-app **calendar** to plan/track hangouts
- 1:1 matching UX that mainstream users already know
- Safety culture inherited from dating: verification, block/report maturity
- Massive distribution via Bumble brand
**Weakness:** Profile-first swiping = appearance-driven; discovery still slow; no real-time intent.

### 3. Timeleft (2020 · 3M+ users · 250 cities · 52 countries) ⭐ closest in spirit
Weekly personality-matched dinners with strangers; Google Play "Best Hidden Gem 2024".
**Steal-worthy features:**
- **Personality quiz matching algorithm** (hundreds of parameters, improves via post-event feedback loop)
- **Mystery reveal mechanic** — venue + tablemates revealed day-of (reduces pre-judgment, boosts commitment)
- **Ritual cadence** — "every Wednesday 8pm" turns meetups into habit
- **Mutual rating unlock** — connect only if you rate each other highly (consent-first, no cold DMs)
- **Venue partnerships** — curated restaurants, ~$1M/week driven to local venues
- Women-only formats (women are 60%+ of their base)
- Subscription monetization (~price of 2 cocktails/mo) works at scale
**Weakness (per reviews):** fixed schedule/times, can't message tablemates night-of, limited formats/cities, basic app.

### 4. Yubo (Gen Z live-social · millions of users worldwide)
Live video rooms + swipe matching for teens/young adults.
**Steal-worthy features:**
- **"Online now" presence signals** — see who's available *right now* before matching
- Interest tags drive discovery (gaming, music, sports…)
- Live rooms let people vet each other before meeting IRL
- Industry-leading safety stack (age gates, AI moderation)
**Weakness:** Online-only, screen-based; no physical-world activity intent.

### 5. Meet5 (Europe · top-3 friendship app by spend)
Activity-based meetings aimed mostly at 40+; hosts propose, others join.
**Steal-worthy features:**
- Host-proposes-others-join model with low friction
- Strong retention via regular attendee communities
- Serves underserved older demographic
**Weakness:** Regional (EU), older skew, still planned-events model.

---

## Emerging Direct Competitors (small, validating our exact niche)

| App | Angle | Notable mechanic |
|---|---|---|
| **Zynzi** | Spontaneous meetups "tonight" | Post a vibe in <60s, filter by vibe/distance |
| **Meetfree** | Auto-grouping of free people | Toggle "ready now" → algorithm forms group → **venue voting** |
| **sry** | Hyperlocal broadcast | 100m radius presence toggle + "vibes" (beer/park/party) |
| **Wink.do** | In-venue connections | Check-in at public places only; consent-driven winks |
| **Fringle** | On-demand hangouts | Activity selection → instant invites tonight |

All pre-scale/waitlist-stage → **the real-time lane is validated demand but unclaimed territory.**

---

## Feature Gap Map (vs Unamed Project)

| Capability | Meetup | BFF | Timeleft | Yubo | Meet5 | **Ours v1** |
|---|---|---|---|---|---|---|
| Same-day / real-time intent | ❌ | ❌ | ❌ | ⚠️ online only | ❌ | ✅ core |
| Activity-first matching | ✅ | ❌ | ⚠️ fixed menu | ❌ | ✅ | ✅ core |
| Small intimate groups (2–8) | ❌ | ❌ | ✅ | ❌ | ⚠️ | ✅ core |
| Personality/compatibility matching | ❌ | ⚠️ | ✅✅ | ⚠️ tags | ❌ | ❌ gap |
| Venue partnerships | ⚠️ | ❌ | ✅✅ | ❌ | ⚠️ | P1/P2 |
| Mutual-rating connection unlock | ❌ | ❌ | ✅✅ | ❌ | ❌ | partial (rep) |
| Ritual/recurring cadence | ✅ | ❌ | ✅✅ | ❌ | ✅ | ❌ gap |
| Live presence signals | ❌ | ❌ | ❌ | ✅✅ | ❌ | ❌ gap |
| In-app event calendar | ❌ | ✅ | ⚠️ | ❌ | ✅ | ❌ gap |
| Proven subscription revenue | ✅ | ✅ | ✅✅ | ⚠️ ads/IAP | ✅ | planned |

---

## Biggest Innovation Opportunities for Us

1. **Real-time + compatibility** — nobody combines "right now" matching with smart compatibility. Steal Timeleft's quiz/feedback loop, apply it to spontaneous matching.
2. **Presence signals** — steal Yubo's "available now" toggle so feed shows both live activities AND free people.
3. **Mystery reveal** — hide exact location until join/approval (privacy + Timeleft-style commitment boost).
4. **Mutual-unlock contacts** — only unlock DMs if both rate the hangout highly (kills creepiness).
5. **Venue voting + partnerships** — Meetfree's group-vote mechanic is a perfect wedge into venue monetization.