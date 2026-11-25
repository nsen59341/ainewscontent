import "server-only";
import { createClient } from "@supabase/supabase-js";

// Supabase client with the private key. It can write to any table.
// Only use it in server code, never in a page the browser runs.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );
}
