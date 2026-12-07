import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function normalizeColor(value: unknown, fallback: string) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return respond({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return respond({ error: "Server configuration is incomplete." }, 500);

  const accessToken = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!accessToken) return respond({ error: "Authentication required." }, 401);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const { data: userResult, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !userResult.user) return respond({ error: "Invalid admin session." }, 401);

    const { data: adminRecord, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userResult.user.id)
      .maybeSingle();

    if (adminError) return respond({ error: adminError.message }, 500);
    if (!adminRecord) return respond({ error: "Admin access required." }, 403);

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const slug = slugify(typeof body.slug === "string" ? body.slug : name);
    const locale = slugify(typeof body.locale === "string" ? body.locale : "");
    const allowedBusinessTypes = new Set([
      "cafe",
      "restaurant",
      "bar",
      "bar_and_restaurant",
      "cafe_and_bar",
      "bar_and_cafe",
    ]);
    const businessType = allowedBusinessTypes.has(body.business_type) ? body.business_type : "cafe";
    const urlConflictMessage = `This ${businessType.replaceAll("_", " ")} URL is already in use for that locale. Choose a different URL.`;

    if (!name || name.length > 120 || !slug || !locale) {
      return respond({ error: "Store name, valid store URL, and locale are required." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) {
      return respond({ error: "Enter a valid owner email and a password with at least 6 characters." }, 400);
    }

    const { data: existingCafe, error: lookupError } = await supabase
      .from("cafes")
      .select("id")
      .eq("slug", slug)
      .eq("locale", locale)
      .eq("business_type", businessType)
      .maybeSingle();

    if (lookupError) return respond({ error: lookupError.message }, 500);
    if (existingCafe) {
      return respond({ error: urlConflictMessage }, 409);
    }

    const { data: createdUser, error: createUserError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (createUserError || !createdUser.user) {
      const errorCode = String(createUserError?.code || "").toLowerCase();
      const errorMessage = String(createUserError?.message || "").toLowerCase();
      const duplicateEmail = errorCode.includes("email_exists")
        || errorCode.includes("user_already_exists")
        || /already (registered|exists)|already been registered/.test(errorMessage);

      if (duplicateEmail) {
        return respond({ error: "An account with this email already exists. Use a different email." }, 409);
      }

      return respond({ error: createUserError?.message || "Unable to create the owner account." }, 400);
    }

    const { error: cafeError } = await supabase.from("cafes").insert({
      owner_id: createdUser.user.id,
      name,
      slug,
      description: typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : "Fresh food and great drinks.",
      primary_color: normalizeColor(body.primary_color, "#173B30"),
      accent_color: normalizeColor(body.accent_color, "#E9C99A"),
      background_color: normalizeColor(body.background_color, "#F7F4ED"),
      logo_url: typeof body.logo_url === "string" ? body.logo_url.trim() : "",
      business_type: businessType,
      locale,
    });

    if (cafeError) {
      await supabase.auth.admin.deleteUser(createdUser.user.id);
      const status = cafeError.code === "23505" ? 409 : 400;
      const message = cafeError.code === "23505"
        ? urlConflictMessage
        : cafeError.message;
      return respond({ error: message }, status);
    }

    return respond({ success: true }, 201);
  } catch (error) {
    return respond({ error: error instanceof Error ? error.message : "Unable to create the owner account." }, 500);
  }
});