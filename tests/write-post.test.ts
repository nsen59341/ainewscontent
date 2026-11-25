import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const create = vi.hoisted(() => vi.fn());
vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create } };
  },
}));

import { writeLinkedInPost } from "../lib/writer/write-post";

const story = { title: "t", summary: "s", source_name: "n", source_link: "https://x.com" };

function reply(data: unknown) {
  return { choices: [{ message: { content: JSON.stringify(data) } }] };
}

describe("LinkedIn post writer", () => {
  beforeEach(() => create.mockReset());

  it("returns 5 hooks and a post body", async () => {
    const hooks = ["a", "b", "c", "d", "e"];
    create.mockResolvedValueOnce(reply({ hooks, body: "Line one.\nLine two." }));
    const result = await writeLinkedInPost(story);
    expect(result.hooks).toHaveLength(5);
    expect(result.body).toBe("Line one.\nLine two.");
  });

  it("fails when there are not exactly 5 hooks", async () => {
    create.mockResolvedValueOnce(reply({ hooks: ["a", "b"], body: "text" }));
    await expect(writeLinkedInPost(story)).rejects.toThrow();
  });

  it("fails when the post body is empty", async () => {
    create.mockResolvedValueOnce(reply({ hooks: ["a", "b", "c", "d", "e"], body: "  " }));
    await expect(writeLinkedInPost(story)).rejects.toThrow();
  });
});
