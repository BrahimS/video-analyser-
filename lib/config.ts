import path from "node:path";

// Lazily evaluated so tests can override env vars before use.
export const config = {
  get dataDir(): string {
    return process.env.DATA_DIR ?? path.join(process.cwd(), "data");
  },
};
