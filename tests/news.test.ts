import { describe, it, expect, vi } from "vitest";
import { getTopStories } from "../lib/news";

vi.mock("server-only", () => ({}));

// Skip the AI summary step here. Use the feed text as the summary.
vi.mock("../lib/writer/summarize", () => ({
  writeSummaries: vi.fn(async (items: { text: string }[]) => items.map((i) => i.text)),
}));

// 36 words that never repeat, so each title is its own story.
const WORDS =
  "apple bridge cobalt dolphin ember falcon glacier harbor igloo jasmine kayak lemur mango nectar orbit pepper quasar rocket saddle tulip umbra violet walrus xenon yacht zephyr amber breeze canyon delta eagle fjord garnet hollow".split(" ");

function rss(items: { title: string; date: Date }[]) {
  const body = items
    .map(
      (i) =>
        `<item><title>${i.title}</title><link>https://example.com/${encodeURIComponent(i.title)}</link><pubDate>${i.date.toUTCString()}</pubDate><description>A short test description.</description></item>`,
    )
    .join("");
  return `<?xml version="1.0"?><rss version="2.0"><channel>${body}</channel></rss>`;
}

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

// Ten unique stories, one fresh story that two sites report, and one old story.
const verge = [
  { title: "Google launches new Gemini model", date: now },
  { title: "Ancient chip story from long ago", date: daysAgo(10) },
  ...Array.from({ length: 10 }, (_, k) => ({
    title: WORDS.slice(k * 3, k * 3 + 3).join(" "),
    date: daysAgo(1),
  })),
];
const wired = [{ title: "Google launches new Gemini model today", date: now }];

function fakeFetch(url: string) {
  let items: { title: string; date: Date }[] = [];
  if (url.includes("theverge")) items = verge;
  if (url.includes("wired")) items = wired;
  return Promise.resolve(new Response(rss(items), { status: 200 }));
}

describe("Top 10 news list", () => {
  it("shows at most 10 stories, newest in the last 4 days, most-reported first", async () => {
    vi.stubGlobal("fetch", vi.fn(fakeFetch));

    const stories = await getTopStories();

    expect(stories.length).toBe(10);
    expect(stories[0].title).toContain("Gemini");
    expect(stories[0].score).toBe(2);
    expect(stories.some((s) => s.title.includes("Ancient"))).toBe(false);

    const fourDaysAgo = daysAgo(4).getTime();
    for (const s of stories) {
      expect(new Date(s.published_at).getTime()).toBeGreaterThanOrEqual(fourDaysAgo);
    }
  });

  it("keeps the feed text when the AI summary step fails", async () => {
    const summarize = await import("../lib/writer/summarize");
    vi.mocked(summarize.writeSummaries).mockRejectedValueOnce(new Error("down"));
    vi.stubGlobal("fetch", vi.fn(fakeFetch));

    const stories = await getTopStories();

    expect(stories.length).toBe(10);
    expect(stories[0].summary).toBe("A short test description.");
  });
});
