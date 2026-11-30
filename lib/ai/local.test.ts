import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import ffmpegPath from "ffmpeg-static";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { decodeWav } from "../../scripts/local-infer.mjs";

const run = promisify(execFile);
let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "va-wav-"));
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("decodeWav", () => {
  it("decodes a real 16kHz mono WAV to float32 samples", async () => {
    const wav = path.join(dir, "tone.wav");
    await run(ffmpegPath!, [
      "-y",
      "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
      "-ac", "1", "-ar", "16000", "-f", "wav",
      wav,
    ]);
    const pcm = decodeWav(await readFile(wav));
    expect(pcm).toBeInstanceOf(Float32Array);
    expect(pcm.length).toBeGreaterThanOrEqual(15_000);
    expect(pcm.length).toBeLessThanOrEqual(17_000);
    for (const s of pcm) expect(Math.abs(s)).toBeLessThanOrEqual(1);
    // a 440 Hz tone is not silence
    expect(Math.max(...pcm)).toBeGreaterThan(0.1);
  });

  it("rejects non-WAV input", () => {
    expect(() => decodeWav(Buffer.from("not a wav file at all, nope, nada"))).toThrow(
      "bad_wav",
    );
  });
});
