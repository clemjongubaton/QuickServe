export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function respond(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export async function handleRequest(request, supabase) {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return respond({ error: "Method not allowed." }, 405);
  if (!supabase) return respond({ error: "Server configuration is incomplete." }, 500);

  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) return respond({ error: "Authentication required." }, 401);

  const { data: userResult, error: authError } = await supabase.auth.getUser(match[1]);
  if (authError || !userResult.user) return respond({ error: "Invalid admin session." }, 401);

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userResult.user.id)
    .maybeSingle();
  if (adminError) return respond({ error: "Unable to verify admin access." }, 500);
  if (!admin) return respond({ error: "Admin access required." }, 403);

  let body;
  try {
    body = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return respond({ error: "Invalid request." }, 400);
  }
  const cafeId = body && typeof body.cafe_id === "string" ? body.cafe_id : "";
  const password = body && typeof body.password === "string" ? body.password : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cafeId)
    || password.length < 8 || password.length > 1024) {
    return respond({ error: "Choose an owner and enter a password of at least 8 characters." }, 400);
  }

  const { data: cafe, error: cafeError } = await supabase
    .from("cafes")
    .select("owner_id")
    .eq("id", cafeId)
    .maybeSingle();
  if (cafeError) return respond({ error: "Unable to find the store owner." }, 500);
  if (!cafe?.owner_id) return respond({ error: "This store has no assigned owner." }, 404);

  const { data: targetAdmin, error: targetAdminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", cafe.owner_id)
    .maybeSingle();
  if (targetAdminError) return respond({ error: "Unable to verify the owner account." }, 500);
  if (targetAdmin) return respond({ error: "Admin accounts cannot be updated here." }, 403);

  const { data: updated, error: updateError } = await supabase.auth.admin.updateUserById(cafe.owner_id, { password });
  if (updateError || !updated?.user) {
    console.error("Owner password update failed:", updateError?.code || updateError?.status || "missing confirmation");
    return respond({ error: "Unable to update the password. Check the password requirements and try again." }, updateError?.status === 400 || updateError?.status === 422 ? 400 : 500);
  }

  return respond({ success: true });
}
