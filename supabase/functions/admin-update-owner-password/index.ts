import { createClient } from "npm:@supabase/supabase-js@2";
import { handleRequest, respond } from "./handler.js";

Deno.serve(async (request) => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const supabase = supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

  try {
    return await handleRequest(request, supabase);
  } catch (error) {
    console.error("Unable to process owner password update:", error instanceof Error ? error.name : "unknown error");
    return respond({ error: "Unable to update the owner password." }, 500);
  }
});
