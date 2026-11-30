import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST } from "./route";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "va-"));
  process.env.DATA_DIR = dir;
});

afterEach(async () => {
  delete process.env.DATA_DIR;
  await rm(dir, { recursive: true, force: true });
});

function uploadReq(name: string, type: string, content = "fake-video-bytes") {
  const form = new FormData();
  form.set("file", new File([content], name, { type }));
  return new NextRequest("http://localhost/api/videos", { method: "POST", body: form });
}

describe("POST /api/videos", () => {
  it("stores a valid upload and returns 201 with a job", async () => {
    const res = await POST(uploadReq("clip.mp4", "video/mp4"));
    expect(res.status).toBe(201);
    const { job } = await res.json();
    expect(job.status).toBe("uploaded");
    expect(job.fileName).toBe("clip.mp4");
  });

  it("rejects a non-video file", async () => {
    const res = await POST(uploadReq("evil.txt", "text/plain"));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("invalid_type");
  });

  it("rejects when no file is attached", async () => {
    const req = new NextRequest("http://localhost/api/videos", {
      method: "POST",
      body: new FormData(),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("missing_file");
  });
});
