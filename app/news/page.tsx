import Link from "next/link";
import { Suspense } from "react";
import { RefreshButton } from "./refresh-button";
import { SignOutButton } from "./sign-out-button";
import { StoryList } from "./story-list";

export default function NewsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
          <span className="text-base font-semibold text-slate-900">
            Writer Linkedin Picks
          </span>
          <div className="flex items-center gap-2">
            <Link
              href="/history"
              className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              History
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Top 10 news
            </h1>
            <p className="text-base text-slate-600">
              AI stories from the last 4 days, ranked by how many sites reported them.
            </p>
          </div>
          <RefreshButton />
        </section>

        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-base text-slate-600">
              Loading…
            </div>
          }
        >
          <StoryList />
        </Suspense>
      </main>
    </div>
  );
}
