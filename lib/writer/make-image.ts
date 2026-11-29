import "server-only";
import OpenAI from "openai";

// Reads OPENAI_API_KEY from .env.local automatically.
const client = new OpenAI();

// Writes one picture prompt for a story, using its title and the post text.
async function writeImagePrompt(storyTitle: string, postBody: string): Promise<string> {
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You write one prompt for an image model, to illustrate an AI news post. The picture must show the real subject of the story: the company, product, or event, and anonymous techies (developers or engineers) where they fit. You may name the company or product. Never show real named people or their faces. Keep any text in the picture to a few words or none. Pick the visual style that suits the story, such as photo-like, 3D, or illustration. Answer with the prompt only, in about 80 words.",
      },
      {
        role: "user",
        content: `Story title: ${storyTitle}\n\nPost text: ${postBody}`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("No image prompt came back");
  return text.trim();
}

// Makes a picture for a post and returns the PNG file as bytes.
export async function makePostImage(storyTitle: string, postBody: string): Promise<Buffer> {
  const prompt = await writeImagePrompt(storyTitle, postBody);

  const result = await client.images.generate({
    model: "gpt-image-1-mini",
    prompt,
    size: "1024x1024",
  });

  const base64 = result.data?.[0]?.b64_json;
  if (!base64) throw new Error("No image came back");

  return Buffer.from(base64, "base64");
}
