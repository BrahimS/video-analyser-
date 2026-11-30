import path from "node:path";

// Lazily evaluated so tests can override env vars before use.
export const config = {
  get dataDir(): string {
    return process.env.DATA_DIR ?? path.join(process.cwd(), "data");
  },
  get maxUploadMb(): number {
    const raw = Number(process.env.MAX_UPLOAD_MB ?? 100);
    return Number.isFinite(raw) && raw > 0 ? raw : 100;
  },
};
