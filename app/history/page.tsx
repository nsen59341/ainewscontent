import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <span className="text-base font-semibold text-slate-900">
            Writer Linkedin Picks
          </span>
          <Link
            href="/news"
            className="flex h-10 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Back to news
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">History</h1>
          <p className="text-base text-slate-600">Your posts, newest first.</p>
        </div>
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-base text-slate-600">
              Loading…
            </div>
          }
        >
          <PostList />
        </Suspense>
      </main>
    </div>
  );
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function PostList() {
  // Wait for a real visit, so this list is never built ahead of time.
  await connection();
  const supabase = await createClient();

  const { data: posts, error } = await supabase
    .from("posts")
    .select("id, story_id, story_title, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-base text-red-700">
        We couldn&apos;t load your history. Try again.
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-base text-slate-600">
        No posts yet. Pick a story to start.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`/post/${post.story_id}?post=${post.id}`}
            className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-base font-semibold text-slate-900">
                {post.story_title}
              </span>
              <span className="text-sm text-slate-500">
                {shortDate(post.created_at)}
              </span>
            </div>
            <span aria-hidden className="shrink-0 text-lg text-slate-400">
              ›
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
