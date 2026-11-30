// Local inference worker — runs transformers.js ONNX/WASM in a separate Node
// process so the main server's event loop stays responsive during inference.
//
// Usage:
//   node scripts/local-infer.mjs transcribe <audioPath> [model]
//   node scripts/local-infer.mjs summarize  -          [model]   (text on stdin)
//
// Prints the pipeline's JSON result on stdout. Models load once per process
// invocation from the cache dir (TRANSFORMERS_CACHE, else the transformers.js
// default under node_modules/@huggingface/transformers/.cache).

import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import path from "node:path";

const require_ = createRequire(import.meta.url);

const [task, input, model] = process.argv.slice(2);

const MODELS = {
  transcribe: model ?? process.env.LOCAL_ASR_MODEL ?? "onnx-community/whisper-tiny",
  summarize: model ?? process.env.LOCAL_SUMMARY_MODEL ?? "Xenova/distilbart-cnn-6-6",
};

function configureEnv(env) {
  if (process.env.TRANSFORMERS_CACHE) {
    env.cacheDir = path.resolve(process.cwd(), process.env.TRANSFORMERS_CACHE);
  }
  const wasm = env?.backends?.onnx?.wasm;
  if (!wasm) return;
  wasm.proxy = false;
  wasm.numThreads = 1;
  wasm.wasmPaths = "file://" + path.dirname(require_.resolve("onnxruntime-web")) + "/";
}

// Decode 16 kHz mono PCM s16le WAV → Float32Array (what ffmpeg extraction emits).
export function decodeWav(buf) {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("bad_wav");
  }
  let offset = 12, audioFormat = 1, bits = 16, dataOff = -1, dataLen = 0;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      audioFormat = buf.readUInt16LE(offset + 8);
      bits = buf.readUInt16LE(offset + 22);
    }
    if (id === "data") { dataOff = offset + 8; dataLen = Math.min(size, buf.length - dataOff); break; }
    offset += 8 + size + (size % 2);
  }
  if (dataOff < 0 || audioFormat !== 1 || bits !== 16) throw new Error("unsupported_wav");
  const n = Math.floor(dataLen / 2);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(dataOff + i * 2) / 32768;
  return out;
}

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString("utf8");
}

async function main() {
  const { env, pipeline } = await import("@huggingface/transformers");
  configureEnv(env);

  let result;
  if (task === "transcribe") {
    const asr = await pipeline("automatic-speech-recognition", MODELS.transcribe, { dtype: "q8" });
    const audio = decodeWav(await readFile(input));
    result = await asr(audio, { chunk_length_s: 30, return_timestamps: true });
  } else if (task === "summarize") {
    const sum = await pipeline("summarization", MODELS.summarize, { dtype: "q8" });
    const text = (await readStdin()).slice(0, 3000);
    result = await sum(text, { max_length: 150, min_length: 30 });
  } else {
    throw new Error(`unknown task: ${task}`);
  }
  process.stdout.write(JSON.stringify(result));
}

const invoked = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (invoked) {
  main().catch((e) => {
    console.error(e.message ?? e);
    process.exit(1);
  });
}
