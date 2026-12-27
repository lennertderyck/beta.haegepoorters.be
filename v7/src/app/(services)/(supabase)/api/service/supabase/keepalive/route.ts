import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export const GET = async (request: NextRequest) => {
  const RUN_ID = request.headers.get("ce-id") || "<unknown_or_missing>";

  console.log(`[keepalive runs=${RUN_ID}] Received keepalive request`);
  console.log(`[keepalive runs=${RUN_ID}] Checking authorization for keepalive request`);

  const secret = process.env.CRON_SECRET;
  console.log(`[keepalive runs=${RUN_ID}] Cron secret retrieved:`, new Boolean(secret));

  const auth = request.headers.get("authorization");
  console.log(`[keepalive runs=${RUN_ID}] Authorization header received:`, new Boolean(auth));

  console.log(`[keepalive runs=${RUN_ID}] Checking if authorization header matches CRON secret`);
  if (!secret || auth !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  console.log(`[keepalive runs=${RUN_ID}] Keepalive request authorized`);

  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  if (!supabaseKey) {
    console.log(`[keepalive runs=${RUN_ID}] Supabase anon key is missing`);
    return new Response("Internal Server Error", { status: 500 });
  }

  console.log(`[keepalive runs=${RUN_ID}] Supabase anon key retrieved:`, new Boolean(supabaseKey));
  const headers = new Headers({
    apikey: process.env.SUPABASE_ANON_KEY || "",
  });
  console.log(`[keepalive runs=${RUN_ID}] Headers prepared for keepalive request`);

  console.log(`[keepalive runs=${RUN_ID}] Initiating keepalive request to Supabase`);

  await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/keepalive?select=id&limit=1`,
    { headers: headers, cache: "no-store" },
  );

  console.log(`[keepalive runs=${RUN_ID}] Keepalive request to Supabase completed`);
  console.log(`[keepalive runs=${RUN_ID}] Returning response to initiator`);

  return new Response("OK");
};
