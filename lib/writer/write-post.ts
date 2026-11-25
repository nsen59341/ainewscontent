import "server-only";
import OpenAI from "openai";

export type WrittenPost = {
  hooks: string[];
  body: string;
};

// Reads OPENAI_API_KEY from .env.local automatically.
const client = new OpenAI();

const STYLE_RULES = `You write LinkedIn posts for an AI agency owner who helps businesses automate calls, chats and customer messages with AI.
Style:
- Simple, energetic and friendly. A developer or business owner should feel motivated and learn something.
- The body is 10 to 20 short lines. Use a line break for each new thought.
- Each sentence has 22 words or fewer.
- No hashtags. No emoji, or at most one.
- Include one short, relevant example. If the story is about code, include a short code snippet as plain text lines.
- Explain why the story matters to business owners: leads, customers, time saved or money.
Hooks:
- Give exactly 5 hooks. Each is one line, under 15 words.
- Each hook uses a different angle: a quick win, a common mistake, a bold claim, a question, and a number.
- Hooks must stop the scroll.
Answer with JSON only, in this shape: {"hooks": ["...", "...", "...", "...", "..."], "body": "..."}
The body must not repeat the hook. Use \\n for line breaks inside the body.`;

export async function writeLinkedInPost(story: {
  title: string;
  summary: string;
  source_name: string;
  source_link: string;
}): Promise<WrittenPost> {
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: STYLE_RULES },
      {
        role: "user",
        content: `Story title: ${story.title}\nSummary: ${story.summary}\nSource: ${story.source_name}\nLink: ${story.source_link}`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No text came back");

  const data = JSON.parse(text) as WrittenPost;

  if (
    !Array.isArray(data.hooks) ||
    data.hooks.length !== 5 ||
    typeof data.body !== "string" ||
    data.body.trim() === ""
  ) {
    throw new Error("The post came back in the wrong shape");
  }

  return data;
}
