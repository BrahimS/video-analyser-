import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./local", async (importOriginal) => {
  const original = await importOriginal<typeof import("./local")>();
  return { ...original, getPipeline: vi.fn() };
});

import { getPipeline } from "./local";
import { localSummaryProvider } from "./local-summary";
import { localTranscriptionProvider } from "./local-transcription";

afterEach(() => {
  vi.mocked(getPipeline).mockReset();
});

describe("localTranscriptionProvider", () => {
  it("maps pipeline chunks to timestamped segments", async () => {
    vi.mocked(getPipeline).mockResolvedValue(async () => ({
      text: "bonjour monde",
      chunks: [
        { text: " bonjour ", timestamp: [0, 1.2] },
        { text: " monde ", timestamp: [1.2, 2.4] },
      ],
    }));
    const dir = await mkdtemp(path.join(tmpdir(), "va-local-"));
    try {
      // minimal valid 16-bit PCM WAV header + a few silent samples
      const wav = Buffer.alloc(46);
      wav.write("RIFF", 0); wav.writeUInt32LE(38, 4); wav.write("WAVE", 8);
      wav.write("fmt ", 12); wav.writeUInt32LE(16, 16);
      wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
      wav.writeUInt32LE(16000, 24); wav.writeUInt32LE(32000, 28);
      wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
      wav.write("data", 36); wav.writeUInt32LE(2, 40);
      const file = path.join(dir, "a.wav");
      await writeFile(file, wav);
      const t = await localTranscriptionProvider.transcribe(file);
      expect(t.segments).toEqual([
        { start: 0, end: 1.2, text: "bonjour" },
        { start: 1.2, end: 2.4, text: "monde" },
      ]);
      expect(getPipeline).toHaveBeenCalledWith(
        "automatic-speech-recognition",
        "onnx-community/whisper-tiny",
        { dtype: "q8" },
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("localSummaryProvider", () => {
  it("returns the summary text", async () => {
    vi.mocked(getPipeline).mockResolvedValue(async () => [
      { summary_text: "  Résumé local. " },
    ]);
    const out = await localSummaryProvider.summarize({
      segments: [{ start: 0, end: 1, text: "contenu" }],
    });
    expect(out).toBe("Résumé local.");
    expect(getPipeline).toHaveBeenCalledWith(
      "summarization",
      "Xenova/distilbart-cnn-6-6",
      { dtype: "q8" },
    );
  });
});
