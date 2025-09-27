import { ProfileDTO, QuoteDTO, DeliveryDTO } from "./types";

// Selects the next quote for the user (not sent in last 21 days, fallback if needed)
export function selectNextQuote(
  profile: ProfileDTO,
  quotes: QuoteDTO[],
  deliveries: DeliveryDTO[]
): QuoteDTO | undefined {
  const age = profile.birth_year
    ? new Date().getFullYear() - profile.birth_year
    : profile.age || 30;
  const gender = profile.gender;

  // Filter quotes by gender/age, is_active
  const eligible = quotes.filter(q =>
    q.is_active &&
    (q.target_gender === "any" || q.target_gender === gender) &&
    age >= q.age_min &&
    age <= q.age_max
  );

  if (!eligible.length) return undefined;

  // Exclude quotes sent in last 21 days
  const sentQuoteIds = new Set(
    deliveries
      .filter(d => {
        const daysAgo = (Date.now() - new Date(d.delivered_at).getTime()) / (1000 * 3600 * 24);
        return daysAgo < 21;
      })
      .map(d => d.quote_id)
  );
  const notSent = eligible.filter(q => !sentQuoteIds.has(q.quote_id));
  return notSent.length ? notSent[0] : eligible[0]; // fallback to first
}