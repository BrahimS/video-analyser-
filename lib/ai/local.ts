// Local inference via scripts/local-infer.mjs — transformers.js ONNX/WASM in a
// child Node process. Keeping inference off the main thread matters: WASM
// execution blocks the event loop for the whole call (minutes on long audio),
// which would freeze every concurrent request on the dev/start server.
// Models download once into the hub cache then run fully offline.

import { spawn } from "node:child_process";
import path from "node:path";

const SCRIPT = path.join(process.cwd(), "scripts", "local-infer.mjs");
const MAX_STDOUT = 64 * 1024 * 1024;

function runInfer(task: "transcribe" | "summarize", args: string[], stdin?: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SCRIPT, task, ...args], {
      stdio: [stdin === undefined ? "ignore" : "pipe", "pipe", "pipe"],
    });
    let out = "";
    let err = "";
    child.stdout?.on("data", (d) => {
      out += d;
      if (out.length > MAX_STDOUT) child.kill();
    });
    child.stderr?.on("data", (d) => {
      err += d;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        // stderr tail only — progress bars/model logs are bulk, keep the signal.
        reject(new Error(`local_${task}_failed:${err.trim().split("\n").pop() ?? "unknown"}`));
      } else {
        try {
          resolve(JSON.parse(out));
        } catch {
          reject(new Error(`local_${task}_bad_json`));
        }
      }
    });
    if (stdin !== undefined) {
      child.stdin?.write(stdin);
      child.stdin?.end();
    }
  });
}

export function localTranscribe(audioPath: string, model?: string): Promise<unknown> {
  return runInfer("transcribe", model ? [audioPath, model] : [audioPath]);
}

export function localSummarize(text: string, model?: string): Promise<unknown> {
  return runInfer("summarize", model ? ["-", model] : ["-"], text);
}
