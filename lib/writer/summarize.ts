import "server-only";
import OpenAI from "openai";

// Reads OPENAI_API_KEY from .env.local automatically.
const client = new OpenAI();

const MAX_WORDS = 50;

function capWords(text: string): string {
  const words = text.trim().split(/\s+/);
  return words.length > MAX_WORDS ? words.slice(0, MAX_WORDS).join(" ") + "..." : words.join(" ");
}

// Writes one 30 to 50 word summary per story, using only the given text.
export async function writeSummaries(
  stories: { title: string; text: string }[],
): Promise<string[]> {
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          'You write short news summaries in plain, simple English. For each story, write a summary of 30 to 50 words. Use only facts from the title and text given. Do not add facts. Answer with JSON only, in this shape: {"summaries": ["...", "..."]} with one summary per story, in the same order.',
      },
      {
        role: "user",
        content: stories
          .map((s, i) => `${i + 1}. Title: ${s.title}\nText: ${s.text}`)
          .join("\n\n"),
      },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No summaries came back");

  const data = JSON.parse(text) as { summaries: string[] };
  if (!Array.isArray(data.summaries) || data.summaries.length !== stories.length) {
    throw new Error("Summaries came back in the wrong shape");
  }

  return data.summaries.map(capWords);
}
