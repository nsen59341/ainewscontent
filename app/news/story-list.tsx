import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Keeps the first 25 words of a summary for the list.
function firstWords(text: string, count: number) {
  const words = text.split(" ");
  return words.length > count ? words.slice(0, count).join(" ") + "…" : text;
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export async function StoryList() {
  // Wait for a real visit, so this list is never built ahead of time.
  await connection();
  const supabase = await createClient();
  const { data: stories, error } = await supabase
    .from("stories")
    .select("id, title, summary, source_name, published_at, score")
    .order("score", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(10);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-base text-red-700">
        We couldn&apos;t load the news. Try again.
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-base text-slate-600">
        No stories yet. Tap Refresh to get today&apos;s news.
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-4">
      {stories.map((story, index) => (
        <li
          key={story.id}
          className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <h2 className="text-lg font-semibold leading-snug text-slate-900">
                {story.title}
              </h2>
              {story.summary && (
                <p className="text-base leading-relaxed text-slate-600">
                  {firstWords(story.summary, 25)}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span>{shortDate(story.published_at)}</span>
              <span aria-hidden>·</span>
              <span>{story.source_name}</span>
              {story.score > 1 && (
                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                  Reported by {story.score} sites
                </span>
              )}
            </div>
            <Link
              href={`/post/${story.id}`}
              className="flex h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Go on!
            </Link>
          </div>
        </li>
      ))}
    </ol>
  );
}
