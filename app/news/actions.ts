"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTopStories } from "@/lib/news";

// Gets fresh news and saves the top 10. Only a signed-in person can use it.
export async function refreshNews(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  try {
    const stories = await getTopStories();
    const admin = createAdminClient();
    const now = new Date().toISOString();

    const saved = await admin
      .from("stories")
      .upsert(stories.map((s) => ({ ...s, fetched_at: now })));
    if (saved.error) throw saved.error;

    // Remove stories from older refreshes, so only the new top 10 stay.
    const cleaned = await admin.from("stories").delete().lt("fetched_at", now);
    if (cleaned.error) throw cleaned.error;

    revalidatePath("/news");
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
