import { describe, expect, it } from "vitest";
import { jobSchema } from "./job";

describe("jobSchema", () => {
  const base = {
    id: "abc",
    fileName: "clip.mp4",
    mimeType: "video/mp4",
    sizeBytes: 1024,
    status: "uploaded",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it("round-trips a valid job", () => {
    expect(jobSchema.parse(base).status).toBe("uploaded");
  });

  it("rejects an unknown status", () => {
    expect(jobSchema.safeParse({ ...base, status: "weird" }).success).toBe(false);
  });

  it("accepts a full result payload", () => {
    const job = jobSchema.parse({
      ...base,
      status: "done",
      result: {
        transcript: { segments: [{ start: 0, end: 1.5, text: "bonjour" }] },
        summary: "Résumé.",
        transcriptProvider: "mock",
        summaryProvider: "extractive",
        mock: true,
      },
    });
    expect(job.result?.summary).toBe("Résumé.");
  });
});
