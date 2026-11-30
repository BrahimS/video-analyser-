// Local inference via @huggingface/transformers (ONNX runtime, in-process).
// Models download once from the Hub then run fully offline.
//
// onnxruntime-node is aliased to onnxruntime-web (see package.json overrides):
// the native binding dropped darwin-x64 and needs macOS 13.3+, so the WASM
// backend is used everywhere — portable across Node 18+ on all platforms.

import path from "node:path";

type AnyPipeline = (input: unknown, options?: Record<string, unknown>) => Promise<unknown>;

const cache = new Map<string, Promise<AnyPipeline>>();

function wasmDistDir(): string {
  // require.resolve is unusable here — the bundler substitutes the bundled
  // module's numeric ID for the specifier. Resolved against the real
  // filesystem: next dev / next start run with cwd = project root.
  return path.join(process.cwd(), "node_modules", "onnxruntime-web", "dist");
}

function configureEnv(env: unknown): void {
  const wasm = (
    env as {
      backends?: {
        onnx?: { wasm?: { proxy?: boolean; numThreads?: number; wasmPaths?: string } };
      };
    }
  ).backends?.onnx?.wasm;
  if (!wasm) return;
  wasm.proxy = false;
  wasm.numThreads = 1;
  wasm.wasmPaths = `file://${wasmDistDir()}/`;
}

export function getPipeline(
  task: string,
  model: string,
  options?: Record<string, unknown>,
): Promise<AnyPipeline> {
  const key = `${task}:${model}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = (async () => {
      const { env, pipeline } = await import("@huggingface/transformers");
      configureEnv(env);
      return (await pipeline(task as never, model, options)) as unknown as AnyPipeline;
    })();
    cache.set(key, pending);
  }
  return pending;
}

/**
 * Decode the 16 kHz mono PCM s16le WAV files our ffmpeg extraction produces
 * into the Float32Array the ASR pipeline expects.
 */
export function decodeWav(buf: Buffer): Float32Array {
  if (
    buf.length < 44 ||
    buf.toString("ascii", 0, 4) !== "RIFF" ||
    buf.toString("ascii", 8, 12) !== "WAVE"
  ) {
    throw new Error("bad_wav");
  }

  let offset = 12;
  let audioFormat = 1;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataLength = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      audioFormat = buf.readUInt16LE(offset + 8);
      bitsPerSample = buf.readUInt16LE(offset + 22);
    }
    if (id === "data") {
      dataOffset = offset + 8;
      dataLength = Math.min(size, buf.length - dataOffset);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  if (dataOffset < 0 || audioFormat !== 1 || bitsPerSample !== 16) {
    throw new Error("unsupported_wav");
  }

  const samples = Math.floor(dataLength / 2);
  const out = new Float32Array(samples);
  for (let i = 0; i < samples; i++) {
    out[i] = buf.readInt16LE(dataOffset + i * 2) / 32768;
  }
  return out;
}
