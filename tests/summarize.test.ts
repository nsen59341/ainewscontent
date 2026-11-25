import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const create = vi.hoisted(() => vi.fn());
vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create } };
  },
}));

import { writeSummaries } from "../lib/writer/summarize";

function reply(summaries: string[]) {
  return { choices: [{ message: { content: JSON.stringify({ summaries }) } }] };
}

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

describe("AI summaries (30 to 50 words)", () => {
  beforeEach(() => create.mockReset());

  it("keeps a 40 word summary as it is", async () => {
    create.mockResolvedValueOnce(reply([words(40)]));
    const [summary] = await writeSummaries([{ title: "t", text: "x" }]);
    expect(summary.split(" ").length).toBe(40);
  });

  it("cuts a summary longer than 50 words down to 50", async () => {
    create.mockResolvedValueOnce(reply([words(70)]));
    const [summary] = await writeSummaries([{ title: "t", text: "x" }]);
    expect(summary.replace(/\.\.\.$/, "").split(" ").length).toBe(50);
  });

  it("fails when the AI returns the wrong number of summaries", async () => {
    create.mockResolvedValueOnce(reply([words(40)]));
    await expect(
      writeSummaries([
        { title: "a", text: "x" },
        { title: "b", text: "y" },
      ]),
    ).rejects.toThrow();
  });
});
