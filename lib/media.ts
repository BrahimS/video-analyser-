import { execFile } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { promisify } from "node:util";

const run = promisify(execFile);

/** Extract mono 16 kHz WAV audio — the format speech-to-text APIs expect. */
export async function extractAudio(videoPath: string, outPath: string): Promise<void> {
  if (!ffmpegPath) throw new Error("ffmpeg_unavailable");
  await run(
    ffmpegPath,
    ["-y", "-i", videoPath, "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", outPath],
    { maxBuffer: 4 * 1024 * 1024 },
  );
}
