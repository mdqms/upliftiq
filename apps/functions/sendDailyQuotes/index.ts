/**
 * Supabase Edge Function: sendDailyQuotes
 * Schedules: every 15 min, checks for users with local time ≈ DEFAULT_SEND_HOUR_LOCAL ±7min
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { DateTime } from "https://esm.sh/luxon";
import { selectNextQuote } from "../../../packages/shared/src/quoteSelector.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const fcmServerKey = Deno.env.get("FCM_SERVER_KEY")!;
const defaultHour = Number(Deno.env.get("DEFAULT_SEND_HOUR_LOCAL") || 8);

const supabase = createClient(supabaseUrl, serviceKey);

async function sendFCM(token: string, message: any) {
  const res = await fetch("https://fcm.googleapis.com/fcm/send", {
    method: "POST",
    headers: {
      "Authorization": `key=${fcmServerKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      to: token,
      notification: {
        title: "Your Upliftiq",
        body: message.body,
      },
      data: message.data,
    }),
  });
  return res.ok;
}

Deno.serve(async (req) => {
  const nowUTC = DateTime.utc();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("is_active", true);

  if (!profiles) return new Response("No profiles", { status: 200 });

  for (const profile of profiles) {
    // Compute local hour
    const localTime = nowUTC.setZone(profile.timezone);
    if (
      Math.abs(localTime.hour - defaultHour) <= 0.12 // ~7min window
    ) {
      // Check eligibility (trial or active sub)
      const { data: subscription } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", profile.user_id)
        .single();

      const trialValid =
        subscription?.trial_start_at &&
        DateTime.fromISO(subscription.trial_end_at) > nowUTC;
      const subValid =
        ["active", "grace"].includes(subscription?.status);

      if (trialValid || subValid) {
        // Fetch eligible quotes
        const { data: quotes } = await supabase.from("quotes").select("*");
        const { data: deliveries } = await supabase
          .from("deliveries")
          .select("*")
          .eq("user_id", profile.user_id);

        // Pick next quote
        const quote = selectNextQuote(profile, quotes, deliveries || []);
        if (!quote || !profile.fcm_token) continue;

        // Send FCM
        await sendFCM(profile.fcm_token, {
          body: quote.text,
          data: { quoteId: quote.quote_id },
        });

        // Insert delivery log
        await supabase.from("deliveries").insert([
          {
            user_id: profile.user_id,
            quote_id: quote.quote_id,
            delivered_at: nowUTC.toISO(),
            delivery_status: "sent",
          },
        ]);
      }
    }
  }
  return new Response("OK", { status: 200 });
});