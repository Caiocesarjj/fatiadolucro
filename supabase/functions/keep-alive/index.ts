const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Banco usado pelo app (mesmo do client.ts)
const TARGET_URL = "https://weqxzfmghlrwrtnhbjue.supabase.co";
const TARGET_KEY = "sb_publishable_zM14tAsDx7JKyb-MM_uK5Q_KUS-nike";

// Tabelas leves consultadas para gerar atividade no banco
const TABLES = ["profiles", "recipes", "ingredients"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const results: Record<string, string> = {};

  for (const table of TABLES) {
    try {
      const res = await fetch(`${TARGET_URL}/rest/v1/${table}?select=id&limit=1`, {
        headers: {
          apikey: TARGET_KEY,
          Authorization: `Bearer ${TARGET_KEY}`,
          Prefer: "count=exact",
        },
      });
      results[table] = res.ok ? "ok" : `http_${res.status}`;
    } catch (err) {
      results[table] = `error: ${String(err)}`;
    }
  }

  console.log("keep-alive ping:", JSON.stringify(results));

  return new Response(
    JSON.stringify({
      success: Object.values(results).some((v) => v === "ok"),
      pinged_at: new Date().toISOString(),
      results,
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
