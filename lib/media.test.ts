import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import ffmpegPath from "ffmpeg-static";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { extractAudio } from "./media";

const run = promisify(execFile);
let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "va-media-"));
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("extractAudio", () => {
  it("produces a WAV file from a real video", async () => {
    const video = path.join(dir, "sample.mp4");
    const audio = path.join(dir, "out.wav");
    await run(ffmpegPath!, [
      "-y",
      "-f", "lavfi", "-i", "testsrc=duration=1:size=160x120:rate=10",
      "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
      "-pix_fmt", "yuv420p",
      video,
    ]);
    await extractAudio(video, audio);
    const buf = await readFile(audio);
    expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(buf.length).toBeGreaterThan(1000);
  }, 30000);

  it("throws for a missing input", async () => {
    await expect(
      extractAudio(path.join(dir, "nope.mp4"), path.join(dir, "x.wav")),
    ).rejects.toThrow();
  });
});
