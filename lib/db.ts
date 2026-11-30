import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config";
import { DIRS, ensureStorage, jobPath } from "./storage";
import { jobSchema, type Job, type JobStatus } from "./validation/job";

export async function createJob(
  init: Pick<Job, "id" | "fileName" | "mimeType" | "sizeBytes">,
): Promise<Job> {
  await ensureStorage();
  const now = new Date().toISOString();
  const job: Job = { ...init, status: "uploaded", createdAt: now, updatedAt: now };
  await writeJob(job);
  return job;
}

export async function writeJob(job: Job): Promise<void> {
  await writeFile(jobPath(job.id), JSON.stringify(job, null, 2), "utf8");
}

export async function updateJob(
  id: string,
  patch: Partial<Pick<Job, "status" | "error" | "result">>,
): Promise<Job | null> {
  const job = await readJob(id);
  if (!job) return null;
  const next: Job = { ...job, ...patch, updatedAt: new Date().toISOString() };
  await writeJob(next);
  return next;
}

export async function setJobStatus(id: string, status: JobStatus): Promise<Job | null> {
  return updateJob(id, { status });
}

export async function readJob(id: string): Promise<Job | null> {
  let raw: string;
  try {
    raw = await readFile(jobPath(id), "utf8");
  } catch {
    return null;
  }
  const parsed = jobSchema.safeParse(JSON.parse(raw));
  return parsed.success ? parsed.data : null;
}

export async function listJobs(): Promise<Job[]> {
  await ensureStorage();
  const dir = path.join(config.dataDir, DIRS.jobs);
  const files = await readdir(dir);
  const jobs = await Promise.all(
    files.filter((f) => f.endsWith(".json")).map((f) => readJob(f.slice(0, -5))),
  );
  return jobs
    .filter((j): j is Job => j !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
