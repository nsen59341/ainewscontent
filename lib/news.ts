import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { writeSummaries } from "./writer/summarize";

const FEEDS = [
  { name: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
  { name: "MIT Technology Review", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed" },
  { name: "Ars Technica", url: "https://arstechnica.com/ai/feed/" },
  { name: "Wired", url: "https://www.wired.com/feed/tag/ai/latest/rss" },
  { name: "MarkTechPost", url: "https://www.marktechpost.com/feed/" },
];

const MAX_AGE_DAYS = 4;
const STOP_WORDS = new Set(
  "the and for with that this from into over after about your you are was were has have will its new how what why who can could may more than not but out all one two get gets said says say".split(" "),
);

export type Story = {
  id: string;
  title: string;
  summary: string;
  source_name: string;
  source_link: string;
  published_at: string;
  score: number;
};

type Item = Omit<Story, "id" | "score"> & { words: Set<string> };

const parser = new XMLParser({ ignoreAttributes: false, htmlEntities: true });

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "#text" in value) {
    return String((value as Record<string, unknown>)["#text"]);
  }
  return "";
}

function linkOf(value: unknown): string {
  const first = Array.isArray(value) ? value[0] : value;
  if (first && typeof first === "object" && "@_href" in first) {
    return String((first as Record<string, unknown>)["@_href"]);
  }
  return text(first);
}

// Keeps up to 50 words of the feed's summary text.
function cleanSummary(html: string): string {
  const words = html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().split(" ");
  return words.length > 50 ? words.slice(0, 50).join(" ") + "..." : words.join(" ");
}

function wordsOf(title: string): Set<string> {
  const words = title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return new Set(words);
}

// Two titles are about the same story if they share enough key words.
function sameStory(a: Set<string>, b: Set<string>): boolean {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  const smaller = Math.min(a.size, b.size);
  return shared >= 3 || (shared >= 2 && shared / smaller >= 0.5);
}

async function readFeed(feed: { name: string; url: string }): Promise<Item[]> {
  const res = await fetch(feed.url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`${feed.name} failed`);

  const xml = parser.parse(await res.text());
  const raw = xml.rss?.channel?.item ?? xml.feed?.entry ?? [];
  const entries: Record<string, unknown>[] = Array.isArray(raw) ? raw : [raw];

  const items: Item[] = [];
  for (const e of entries) {
    const title = text(e.title).trim();
    const link = linkOf(e.link);
    const date = new Date(text(e.pubDate ?? e.published ?? e.updated));
    if (!title || !link || isNaN(date.getTime())) continue;

    items.push({
      title,
      summary: cleanSummary(text(e.description ?? e.summary ?? e.content)),
      source_name: feed.name,
      source_link: link,
      published_at: date.toISOString(),
      words: wordsOf(title),
    });
  }
  return items;
}

// Gets the news from all feeds, groups the same story together,
// and returns the 10 stories that the most sites reported.
export async function getTopStories(): Promise<Story[]> {
  const results = await Promise.allSettled(FEEDS.map(readFeed));
  const all = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  if (all.length === 0) throw new Error("No news could be loaded");

  const oldest = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  const recent = all
    .filter((i) => new Date(i.published_at).getTime() >= oldest)
    .sort((a, b) => b.published_at.localeCompare(a.published_at));

  const groups: { first: Item; sites: Set<string> }[] = [];
  for (const item of recent) {
    const group = groups.find((g) => sameStory(g.first.words, item.words));
    if (group) group.sites.add(item.source_name);
    else groups.push({ first: item, sites: new Set([item.source_name]) });
  }

  const top = groups
    .sort(
      (a, b) =>
        b.sites.size - a.sites.size ||
        b.first.published_at.localeCompare(a.first.published_at),
    )
    .slice(0, 10);

  // Write a 30 to 50 word summary for each story. If that fails, keep the feed text.
  const summaries = await writeSummaries(
    top.map(({ first }) => ({ title: first.title, text: first.summary })),
  ).catch(() => top.map(({ first }) => first.summary));

  return top.map(({ first, sites }, index) => ({
    id: createHash("sha1").update(first.source_link).digest("hex"),
    title: first.title,
    summary: summaries[index],
    source_name: first.source_name,
    source_link: first.source_link,
    published_at: first.published_at,
    score: sites.size,
  }));
}
