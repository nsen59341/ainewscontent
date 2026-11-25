import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PostMaker, type PostRow } from "./post-maker";

export default function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ storyId: string }>;
  searchParams: Promise<{ post?: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/news"
            className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
          >
            ← Back to the news
          </Link>
          <span className="hidden text-sm font-medium text-slate-500 sm:block">
            Writer Linkedin Picks
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-base text-slate-600">
              Loading…
            </div>
          }
        >
          <PostContent params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function PostContent({
  params,
  searchParams,
}: {
  params: Promise<{ storyId: string }>;
  searchParams: Promise<{ post?: string }>;
}) {
  // Wait for a real visit, so this page is never built ahead of time.
  await connection();
  const { storyId } = await params;
  const { post: postId } = await searchParams;
  const supabase = await createClient();

  const { data: story } = await supabase
    .from("stories")
    .select("id, title, summary, source_name")
    .eq("id", storyId)
    .single();
  if (!story) redirect("/news");

  // Open the post picked from History, or else the newest one for this story.
  let query = supabase
    .from("posts")
    .select("id, body, image_link, created_at, hooks(id, text, position, is_chosen)")
    .eq("story_id", storyId);
  query = postId
    ? query.eq("id", postId)
    : query.order("created_at", { ascending: false });

  const { data: posts } = await query.limit(1);

  const post = (posts?.[0] ?? null) as PostRow | null;

  // The picture is private, so it gets a link that lasts one hour.
  let imageUrl: string | null = null;
  if (post?.image_link) {
    const { data } = await supabase.storage
      .from("post-images")
      .createSignedUrl(post.image_link, 3600);
    imageUrl = data?.signedUrl ?? null;
  }

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {story.source_name}
        </span>
        <h1 className="text-xl font-bold leading-snug tracking-tight text-slate-900">
          {story.title}
        </h1>
        {story.summary && (
          <p className="text-base leading-relaxed text-slate-600">{story.summary}</p>
        )}
      </section>
      <PostMaker storyId={storyId} post={post} imageUrl={imageUrl} />
    </>
  );
}
