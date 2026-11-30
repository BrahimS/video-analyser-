import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hfFetch } from "./hf";
import { hfSummaryProvider } from "./hf-summary";
import { hfTranscriptionProvider } from "./hf-transcription";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  process.env.HF_TOKEN = "hf_test";
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.HF_TOKEN;
});

describe("hfTranscriptionProvider", () => {
  it("maps whisper chunks to segments", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          text: "full text",
          chunks: [
            { text: " hello ", timestamp: [0, 1.5] },
            { text: " world ", timestamp: [1.5, 3] },
          ],
        }),
      ),
    );
    const dir = await mkdtemp(path.join(tmpdir(), "va-hf-"));
    try {
      const audio = path.join(dir, "a.wav");
      await writeFile(audio, "RIFF");
      const t = await hfTranscriptionProvider.transcribe(audio);
      expect(t.segments).toEqual([
        { start: 0, end: 1.5, text: "hello" },
        { start: 1.5, end: 3, text: "world" },
      ]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("hfSummaryProvider", () => {
  it("returns the summary text", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse([{ summary_text: "  Résumé HF. " }])),
    );
    const out = await hfSummaryProvider.summarize({
      segments: [{ start: 0, end: 1, text: "contenu" }],
    });
    expect(out).toBe("Résumé HF.");
  });
});

describe("hfFetch", () => {
  it("retries once while the model loads (503)", async () => {
    const spy = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ estimated_time: 0 }, 503))
      .mockResolvedValueOnce(jsonResponse({ text: "ok" }));
    vi.stubGlobal("fetch", spy);
    const res = await hfFetch("m/model", { method: "POST" });
    expect(spy).toHaveBeenCalledTimes(2);
    expect(res.status).toBe(200);
  });

  it("throws with status on persistent failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error: "bad" }, 500)));
    await expect(hfFetch("m/model", {}, { retries: 0 })).rejects.toThrow("hf_500");
  });
});
