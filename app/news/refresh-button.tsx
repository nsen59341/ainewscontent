"use client";

import { useState, useTransition } from "react";
import { refreshNews } from "./actions";

export function RefreshButton() {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function handleClick() {
    startTransition(async () => {
      const result = await refreshNews();
      setFailed(!result.ok);
    });
  }

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <button
        onClick={handleClick}
        disabled={pending}
        className="flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Getting the news…" : "Refresh"}
      </button>
      {failed && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          We couldn&apos;t load the news. Try again.
        </p>
      )}
    </div>
  );
}
