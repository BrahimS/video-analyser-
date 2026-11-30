import { mkdir } from "node:fs/promises";
import path from "node:path";
import { config } from "./config";

export const DIRS = {
  uploads: "uploads",
  audio: "audio",
  jobs: "jobs",
} as const;

export function uploadPath(id: string, extension: string): string {
  return path.join(config.dataDir, DIRS.uploads, `${id}.${extension}`);
}

export function audioPath(id: string): string {
  return path.join(config.dataDir, DIRS.audio, `${id}.wav`);
}

export function jobPath(id: string): string {
  return path.join(config.dataDir, DIRS.jobs, `${id}.json`);
}

export async function ensureStorage(): Promise<void> {
  for (const dir of Object.values(DIRS)) {
    await mkdir(path.join(config.dataDir, dir), { recursive: true });
  }
}
