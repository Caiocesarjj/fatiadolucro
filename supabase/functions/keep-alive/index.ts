const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Banco REAL do aplicativo (não o banco interno do Lovable)
const APP_URL = "https://weqxzfmghlrwrtnhbjue.supabase.co";
const APP_KEY = "sb_publishable_zM14tAsDx7JKyb-MM_uK5Q_KUS-nike";

// Tabelas leves consultadas para gerar atividade no banco
const TABLES = ["profiles", "recipes", "ingredients", "transactions"];

async function pingProject(baseUrl: string, key: string) {
  const results: Record<string, string> = {};
  for (const table of TABLES) {
    try {
      const res = await fetch(`${baseUrl}/rest/v1/${table}?select=id&limit=1`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
        },
      });
      results[table] = res.ok ? "ok" : `http_${res.status}`;
    } catch (err) {
      results[table] = `error: ${String(err)}`;
    }
  }
  // Toca também o serviço de autenticação, que conta como atividade
  try {
    const res = await fetch(`${baseUrl}/auth/v1/settings`, { headers: { apikey: key } });
    results["auth"] = res.ok ? "ok" : `http_${res.status}`;
  } catch (err) {
    results["auth"] = `error: ${String(err)}`;
  }
  return results;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const app = await pingProject(APP_URL, APP_KEY);

  // Mantém também o banco interno ativo
  const internalUrl = Deno.env.get("SUPABASE_URL") || "";
  const internalKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const internal = internalUrl && internalKey ? await pingProject(internalUrl, internalKey) : {};

  console.log("keep-alive ping:", JSON.stringify({ app, internal }));

  return new Response(
    JSON.stringify({
      success: Object.values(app).some((v) => v === "ok"),
      pinged_at: new Date().toISOString(),
      app,
      internal,
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
