import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createJob } from "@/lib/db";
import { GET } from "./route";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "va-"));
  process.env.DATA_DIR = dir;
});

afterEach(async () => {
  delete process.env.DATA_DIR;
  await rm(dir, { recursive: true, force: true });
});

const req = new NextRequest("http://localhost/api/jobs/x");

describe("GET /api/jobs/[id]", () => {
  it("returns 404 for a missing job", async () => {
    const res = await GET(req, { params: Promise.resolve({ id: "nope" }) });
    expect(res.status).toBe(404);
  });

  it("returns the job", async () => {
    const job = await createJob({
      id: "j1",
      fileName: "clip.mp4",
      mimeType: "video/mp4",
      sizeBytes: 10,
    });
    const res = await GET(req, { params: Promise.resolve({ id: job.id }) });
    expect(res.status).toBe(200);
    expect((await res.json()).job.id).toBe("j1");
  });
});
