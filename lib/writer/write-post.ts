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
- The post is about the news story in the user message, and nothing else. Open the body with what happened in that story, using its real facts: the company, the product, the date and any numbers.
- Only in the last 2 or 3 lines, connect the story to business owners: leads, customers, time saved or money.
- The summary may be incomplete, or may not match the title. If it does not match, write from the title only and add no facts you were not given.
- Do not write general advice about automation that is not tied to this story.
Hooks:
- Each hook must name the story's subject (the company, product or event), not only the agency's niche.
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
