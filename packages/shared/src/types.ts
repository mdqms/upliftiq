import { z } from "zod";

export const Gender = z.enum(["male", "female", "nonbinary", "unspecified", "any"]);
export type Gender = z.infer<typeof Gender>;

export function parseAgeBucket(bucket: string) {
  const [min, max] = bucket.split("-").map(Number);
  if (isNaN(min) || isNaN(max)) throw new Error("Invalid age bucket");
  return { min, max };
}

export const ProfileDTO = z.object({
  user_id: z.string().uuid(),
  email: z.string().email(),
  gender: Gender,
  birth_year: z.number().int().nullable(),
  age: z.number().int().nullable(),
  timezone: z.string(),
  is_active: z.boolean(),
  role: z.string(),
  fcm_token: z.string().nullable(),
});

export type ProfileDTO = z.infer<typeof ProfileDTO>;

export const SubscriptionDTO = z.object({
  user_id: z.string().uuid(),
  status: z.enum(["active","grace","paused","canceled","expired"]),
  trial_start_at: z.string().nullable(),
  trial_end_at: z.string().nullable(),
  renews_at: z.string().nullable(),
});

export type SubscriptionDTO = z.infer<typeof SubscriptionDTO>;

export const QuoteDTO = z.object({
  quote_id: z.string(),
  text: z.string(),
  target_gender: Gender,
  age_min: z.number().int(),
  age_max: z.number().int(),
  is_active: z.boolean()
});
export type QuoteDTO = z.infer<typeof QuoteDTO>;

export const DeliveryDTO = z.object({
  user_id: z.string().uuid(),
  quote_id: z.string(),
  delivered_at: z.string(),
  delivery_status: z.string(),
});
export type DeliveryDTO = z.infer<typeof DeliveryDTO>;