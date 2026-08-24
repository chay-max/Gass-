/**
 * Shared schema + domain types for Unamed Project.
 * All external input is validated with zod. See PRD.md §4 data model.
 */

import { z } from 'zod'

// ─── Primitives ─────────────────────────────────────────────

export const UUID = z.string().uuid()
export const GeoPoint = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

export const InterestWeight = z.number().min(0).max(1)

// ─── Enums ──────────────────────────────────────────────────

export const ActivityStatus = z.enum(['live', 'full', 'done', 'cancelled'])
export type ActivityStatus = z.infer<typeof ActivityStatus>

export const ProposalStatus = z.enum(['surfaced', 'claimed', 'expired'])
export type ProposalStatus = z.infer<typeof ProposalStatus>

export const ParticipantState = z.enum([
  'requested',
  'joined',
  'checked_in',
  'no_show',
  'left',
])
export type ParticipantState = z.infer<typeof ParticipantState>

// ─── Taxonomy ───────────────────────────────────────────────

export const InterestSchema = z.object({
  id: UUID,
  category: z.string().min(1),
  slug: z.string().min(1),
  label: z.string().min(1),
  templatePool: z.array(z.string()).default([]),
})
export type Interest = z.infer<typeof InterestSchema>

export const UserInterestSchema = z.object({
  userId: UUID,
  interestId: UUID,
  weight: InterestWeight.default(0.5),
})
export type UserInterest = z.infer<typeof UserInterestSchema>

// ─── Availability ─────────────────────────────────────────────

export const AvailabilityWindowSchema = z.object({
  userId: UUID,
  dayOfWeek: z.number().int().min(0).max(6), // 0 = Mon
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), // HH:MM
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
})
export type AvailabilityWindow = z.infer<typeof AvailabilityWindowSchema>

// ─── Users ───────────────────────────────────────────────────

export const UserSchema = z.object({
  id: UUID,
  authId: UUID,
  name: z.string().min(1).max(80),
  photoUrl: z.string().url().optional(),
  bio: z.string().max(300).optional(),
  birthDate: z.coerce.date(), // min 16 yrs (validated at signup)
  homeGeo: GeoPoint,
  repScore: z.number().default(50),
  phoneVerified: z.boolean().default(false), // required to POST a manual activity
  created: z.coerce.date(),
})
export type User = z.infer<typeof UserSchema>

export function userAge(user: User): number {
  const m = user.birthDate.getMonth() + 1
  const d = user.birthDate.getDate()
  return (
    new Date().getFullYear() -
    user.birthDate.getFullYear() -
    (new Date().getMonth() + 1 < m ||
      (new Date().getMonth() + 1 === m && new Date().getDate() < d)
      ? 1
      : 0)
  )
}

// ─── Proposals (synthesis engine) ─────────────────────────

export const ProposalInputSchema = z.object({
  interestId: UUID,
  title: z.string().min(1).max(120),
  venueHint: z.string().min(1).max(200),
  geo: GeoPoint,
  startsAt: z.coerce.date(), // snapped to next half-hour
  capacity: z.number().int().min(2).max(8).default(6),
  targetUserIds: z.array(UUID),
})
export type ProposalInput = z.infer<typeof ProposalInputSchema>

export const ActivityProposalSchema = ProposalInputSchema.extend({
  id: UUID,
  status: ProposalStatus.default('surfaced'),
  expiresAt: z.coerce.date(),
  claimedBy: UUID.optional(),
  createdAt: z.coerce.date(),
})
export type ActivityProposal = z.infer<typeof ActivityProposalSchema>

// ─── Activities ─────────────────────────────────────────────

export const ActivitySchema = z.object({
  id: UUID,
  hostId: UUID,
  interestId: UUID,
  proposalId: UUID.optional(),
  title: z.string().min(1).max(120),
  note: z.string().max(500).optional(),
  geo: GeoPoint,
  startsAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  capacity: z.number().int().min(2).max(8),
  autoAccept: z.boolean().default(false),
  status: ActivityStatus.default('live'),
  createdAt: z.coerce.date(),
})
export type Activity = z.infer<typeof ActivitySchema>

// ─── Participants ───────────────────────────────────────────

export const ParticipantSchema = z.object({
  activityId: UUID,
  userId: UUID,
  state: ParticipantState.default('requested'),
  joinedAt: z.coerce.date(),
})
export type Participant = z.infer<typeof ParticipantSchema>

// ─── Ratings ─────────────────────────────────────────────────

export const RatingSchema = z.object({
  activityId: UUID,
  raterId: UUID,
  rateeId: UUID,
  thumbsUp: z.boolean(),
  flagged: z.boolean().default(false),
  createdAt: z.coerce.date(),
})
export type Rating = z.infer<typeof RatingSchema>

// ─── Chat snapshot archive (T-2h safety retention) ─────────

export const ChatSnapshotSchema = z.object({
  activityId: UUID,
  archivedAt: z.coerce.date(), // T-2h or at event end, whichever first
  messageCount: z.number().int().min(0),
  // blob or path: full message list at T-2h (for moderation / safety)
  data: z.string(),
})
export type ChatSnapshot = z.infer<typeof ChatSnapshotSchema>

// ─── API payloads ───────────────────────────────────────────

export const ClaimProposalRequest = z.object({
  userId: UUID,
})
export type ClaimProposalRequest = z.infer<typeof ClaimProposalRequest>

export const JoinActivityRequest = z.object({
  userId: UUID,
})
export type JoinActivityRequest = z.infer<typeof JoinActivityRequest>

export const CreateActivityRequest = z.object({
  hostId: UUID,
  interestId: UUID,
  title: z.string().min(1).max(120),
  note: z.string().max(500).optional(),
  geo: GeoPoint,
  startsAt: z.coerce.date(),
  capacity: z.number().int().min(2).max(8),
  autoAccept: z.boolean().default(false),
})
export type CreateActivityRequest = z.infer<typeof CreateActivityRequest>
