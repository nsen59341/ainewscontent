"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { chooseHook, makeImage, writePost } from "./actions";

export type HookRow = { id: string; text: string; position: number; is_chosen: boolean };

export type PostRow = {
  id: string;
  body: string;
  image_link: string | null;
  hooks: HookRow[];
};

const primaryButton =
  "flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButton =
  "flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

const card = "flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm";

export function PostMaker({
  storyId,
  post,
  imageUrl,
}: {
  storyId: string;
  post: PostRow | null;
  imageUrl: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [copied, setCopied] = useState(false);

  const hooks = post ? [...post.hooks].sort((a, b) => a.position - b.position) : [];
  const chosen = hooks.find((h) => h.is_chosen);
  const fullPost = post && chosen ? `${chosen.text}\n\n${post.body}` : "";

  function handleWrite() {
    setError("");
    startTransition(async () => {
      const result = await writePost(storyId);
      if (!result.ok) setError(result.message);
      // Go to the plain story page, so the newest post shows (not an older one from History).
      router.replace(`/post/${storyId}`);
      router.refresh();
    });
  }

  function handlePick(hookId: string) {
    if (!post) return;
    startTransition(async () => {
      await chooseHook(storyId, post.id, hookId);
      router.refresh();
    });
  }

  function handleImage() {
    if (!post) return;
    setImageError("");
    startTransition(async () => {
      const result = await makeImage(storyId, post.id);
      if (!result.ok) setImageError(result.message);
      router.refresh();
    });
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(fullPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!post) {
    return (
      <section className={card}>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-slate-900">Write your post</h2>
          <p className="text-base text-slate-600">
            We&apos;ll write 5 hooks and a post for this story.
          </p>
        </div>
        <button onClick={handleWrite} disabled={pending} className={primaryButton}>
          {pending ? "Writing your post…" : "Write my post"}
        </button>
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section className={card}>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-slate-900">Pick a hook</h2>
          <p className="text-sm text-slate-500">
            The hook you pick becomes the first line of your post.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {hooks.map((hook) => (
            <button
              key={hook.id}
              onClick={() => handlePick(hook.id)}
              disabled={pending}
              aria-pressed={hook.is_chosen}
              className={`flex items-start gap-3 rounded-lg border p-4 text-left text-base leading-snug transition disabled:cursor-not-allowed ${
                hook.is_chosen
                  ? "border-indigo-500 bg-indigo-50 text-slate-900 ring-2 ring-indigo-100"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span
                aria-hidden
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  hook.is_chosen ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white"
                }`}
              >
                {hook.is_chosen && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <span>{hook.text}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={card}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Your post</h2>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            Saved
          </span>
        </div>
        <pre className="whitespace-pre-wrap rounded-lg border border-slate-100 bg-slate-50 p-5 font-sans text-base leading-relaxed text-slate-800">
          {fullPost}
        </pre>
        <button onClick={handleCopy} className={primaryButton}>
          {copied ? "Copied!" : "Copy post"}
        </button>
        <button onClick={handleWrite} disabled={pending} className={secondaryButton}>
          {pending ? "Writing a new post…" : "Write a new post"}
        </button>
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      <section className={card}>
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-slate-900">Picture (optional)</h2>
          <p className="text-sm text-slate-500">
            Add a simple picture that matches this post.
          </p>
        </div>
        {imageUrl ? (
          <>
            <Image
              src={imageUrl}
              alt="Picture for this post"
              width={1024}
              height={1024}
              unoptimized
              className="h-auto w-full rounded-lg border border-slate-200"
            />
            <a
              href={imageUrl}
              download="linkedin-picture.png"
              className={secondaryButton}
            >
              Download image
            </a>
            <button onClick={handleImage} disabled={pending} className={secondaryButton}>
              {pending ? "Making a new picture…" : "Make a new image"}
            </button>
          </>
        ) : (
          <button onClick={handleImage} disabled={pending} className={secondaryButton}>
            {pending ? "Making your picture…" : "Make image"}
          </button>
        )}
        {imageError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {imageError}
          </p>
        )}
      </section>
    </div>
  );
}
