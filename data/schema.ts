import { z } from "zod";

/** Direction a moment pushed net worth. */
export const ImpactSchema = z.enum(["up", "down", "flat"]);

/** What kind of moment it was (drives the icon/label). */
export const CategorySchema = z.enum([
  "founding",
  "ipo",
  "exit",
  "acquisition",
  "market",
  "product",
  "personal",
  "legal",
  "philanthropy",
  "compensation",
]);

/** One point on the net-worth timeline. `t` is "YYYY" or "YYYY-MM". */
export const SeriesPointSchema = z.object({
  t: z.string(),
  v: z.number(),
});

/** A pivotal life/business moment annotated on the timeline. */
export const EventSchema = z.object({
  id: z.string(),
  date: z.string(),
  title: z.string(),
  blurb: z.string(),
  impact: ImpactSchema,
  category: CategorySchema,
  deltaUsd: z.number().optional(),
});

export const PersonStatusSchema = z.enum(["published", "pending", "rejected"]);

export const PersonMetaSchema = z.object({
  isSeed: z.boolean().default(true),
  status: PersonStatusSchema.default("published"),
  submittedBy: z.string().default("curated"),
  createdAt: z.string(),
});

/** A media item (image) with attribution. */
export const ProfileImageSchema = z.object({
  url: z.string(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  source: z.string().optional(),
});

export const ProfileVideoSchema = z.object({
  youtubeId: z.string(),
  title: z.string().optional(),
});

/** Rich, optional editorial layer rendered on a person's dedicated page. */
export const ProfileSchema = z.object({
  bio: z.string().optional(),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  sections: z.array(z.object({ heading: z.string(), body: z.string() })).default([]),
  image: ProfileImageSchema.optional(),
  gallery: z.array(ProfileImageSchema).default([]),
  videos: z.array(ProfileVideoSchema).default([]),
  sources: z.array(z.string()).default([]),
});

export const PersonSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  title: z.string(),
  org: z.string(),
  country: z.string(),
  accent: z.string().default("#d4af37"),
  currentNetWorthUsd: z.number(),
  asOf: z.string(),
  sources: z.array(z.string()).default([]),
  series: z.array(SeriesPointSchema).min(2),
  events: z.array(EventSchema).default([]),
  profile: ProfileSchema.optional(),
  meta: PersonMetaSchema,
});

export type Impact = z.infer<typeof ImpactSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type SeriesPoint = z.infer<typeof SeriesPointSchema>;
export type NetWorthEvent = z.infer<typeof EventSchema>;
export type PersonStatus = z.infer<typeof PersonStatusSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileImage = z.infer<typeof ProfileImageSchema>;
export type Person = z.infer<typeof PersonSchema>;

/** What a visitor submits when paying to add (or edit) a person. */
export const SubmissionInputSchema = z.object({
  name: z.string().min(2).max(80),
  title: z.string().max(140).default(""),
  org: z.string().max(180).default(""),
  country: z.string().max(80).default(""),
  currentNetWorthUsd: z.number().positive(),
  asOf: z.string().max(16).default(""),
  series: z.array(SeriesPointSchema).max(40).default([]),
  events: z.array(EventSchema).max(20).default([]),
  submitterEmail: z.string().email().optional(),
  note: z.string().max(500).optional(),
});

export type SubmissionInput = z.infer<typeof SubmissionInputSchema>;
