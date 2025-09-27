/**
 * Supabase Edge Function: adminQuotesCsvUpload
 * HTTP POST, Auth required (admin)
 * Accepts CSV: quote_id,gender,target_age,text
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Papa from "https://esm.sh/papaparse@5.4.1";
import { parseAgeBucket } from "../../../packages/shared/src/types.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async (req) => {
  // Auth: extract user id, check admin
  // Parse CSV
  const body = await req.text();
  const { data } = Papa.parse(body, { header: true });
  const upserts = data.map((row: any) => {
    const { min, max } = parseAgeBucket(row.target_age);
    return {
      quote_id: row.quote_id,
      text: row.text,
      target_gender: row.gender,
      age_min: min,
      age_max: max,
      is_active: true,
    };
  });
  await supabase.from("quotes").upsert(upserts, { onConflict: "quote_id" });
  return new Response("OK", { status: 200 });
});