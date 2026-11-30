import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createJob, readJob } from "./db";
import { runPipeline, type PipelineStages } from "./pipeline";
import type { Transcript } from "./validation/job";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "va-pipe-"));
  process.env.DATA_DIR = dir;
});

afterEach(async () => {
  delete process.env.DATA_DIR;
  await rm(dir, { recursive: true, force: true });
});

const transcript: Transcript = { segments: [{ start: 0, end: 1, text: "bonjour" }] };

const okStages: PipelineStages = {
  extractAudio: async () => {},
  transcribe: async () => ({ transcript, provider: "mock", mock: true }),
  summarize: async () => ({ summary: "résumé", provider: "extractive", mock: true }),
};

async function makeJob() {
  return createJob({ id: "j", fileName: "clip.mp4", mimeType: "video/mp4", sizeBytes: 10 });
}

describe("runPipeline", () => {
  it("drives a job to done with a result", async () => {
    const job = await makeJob();
    await runPipeline(job.id, okStages);
    const done = await readJob(job.id);
    expect(done?.status).toBe("done");
    expect(done?.result?.summary).toBe("résumé");
    expect(done?.result?.transcriptProvider).toBe("mock");
  });

  it.each([
    ["extractAudio", "extract_failed"],
    ["transcribe", "transcribe_failed"],
    ["summarize", "summarize_failed"],
  ] as const)("marks job failed when %s throws", async (stage, code) => {
    const job = await makeJob();
    const stages = {
      ...okStages,
      [stage]: async () => {
        throw new Error("boom");
      },
    } as PipelineStages;
    await runPipeline(job.id, stages);
    const failed = await readJob(job.id);
    expect(failed?.status).toBe("failed");
    expect(failed?.error).toBe(code);
  });
});
