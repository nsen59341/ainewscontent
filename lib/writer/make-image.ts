import "server-only";
import OpenAI from "openai";

// Reads OPENAI_API_KEY from .env.local automatically.
const client = new OpenAI();

// Makes one simple picture for a story. Returns the PNG file as bytes.
export async function makePostImage(storyTitle: string): Promise<Buffer> {
  const result = await client.images.generate({
    model: "gpt-image-1-mini",
    prompt: `A clean, modern flat illustration that shows this AI news idea: "${storyTitle}". Bright colors, simple shapes, no text, no letters, no logos, no people's faces.`,
    size: "1024x1024",
  });

  const base64 = result.data?.[0]?.b64_json;
  if (!base64) throw new Error("No image came back");

  return Buffer.from(base64, "base64");
}
