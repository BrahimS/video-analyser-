import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { rm } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import { NextRequest, NextResponse } from "next/server";
import { config } from "@/lib/config";
import { createJob } from "@/lib/db";
import { runPipeline } from "@/lib/pipeline";
import { ensureStorage, uploadPath } from "@/lib/storage";
import { validateUpload } from "@/lib/validation/upload";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "missing_file" }, { status: 400 });
  }

  const maxBytes = config.maxUploadMb * 1024 * 1024;
  const verdict = validateUpload(
    { fileName: file.name, mimeType: file.type, sizeBytes: file.size },
    maxBytes,
  );
  if (!verdict.ok) {
    return NextResponse.json({ error: `invalid_${verdict.reason}` }, { status: 400 });
  }

  const id = randomUUID();
  await ensureStorage();
  const destination = uploadPath(id, verdict.extension);
  try {
    await pipeline(
      Readable.fromWeb(file.stream() as unknown as NodeReadableStream),
      createWriteStream(destination),
    );
  } catch (err) {
    await rm(destination, { force: true });
    throw err;
  }

  const job = await createJob({
    id,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
  });

  // Fire-and-forget: this assumes a long-running Node server (next dev /
  // next start). On serverless this must move to a queue + worker.
  void runPipeline(job.id);

  return NextResponse.json({ job }, { status: 201 });
}
