/**
 * Supabase Edge Function: syncPurchase
 * HTTP POST, Auth required
 * Body: { purchaseToken }
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async (req) => {
  const { purchaseToken } = await req.json();
  // Auth: extract user id from JWT
  const authHeader = req.headers.get("Authorization");
  // ...Verify JWT, get user_id
  // ...Verify purchaseToken with Google Play API
  // ...Encrypt token, upsert subscription for user
  return new Response("OK", { status: 200 });
});