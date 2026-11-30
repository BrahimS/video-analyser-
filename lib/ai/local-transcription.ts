import { readFile } from "node:fs/promises";
import { z } from "zod";
import type { Transcript } from "@/lib/validation/job";
import { decodeWav, getPipeline } from "./local";
import type { TranscriptionProvider } from "./transcription";

const asrResultSchema = z.object({
  text: z.string(),
  chunks: z
    .array(
      z.object({
        text: z.string(),
        timestamp: z.tuple([z.number().nullable(), z.number().nullable()]),
      }),
    )
    .optional(),
});

export const localTranscriptionProvider: TranscriptionProvider = {
  name: "local-whisper",
  mock: false,
  async transcribe(audioPath: string): Promise<Transcript> {
    const transcribe = await getPipeline(
      "automatic-speech-recognition",
      process.env.LOCAL_ASR_MODEL ?? "onnx-community/whisper-tiny",
      { dtype: "q8" },
    );
    const audio = decodeWav(await readFile(audioPath));
    const res = asrResultSchema.parse(
      await transcribe(audio, { chunk_length_s: 30, return_timestamps: true }),
    );

    const segments =
      res.chunks && res.chunks.length > 0
        ? res.chunks.map((c) => ({
            start: c.timestamp[0] ?? 0,
            end: c.timestamp[1] ?? c.timestamp[0] ?? 0,
            text: c.text.trim(),
          }))
        : [{ start: 0, end: 0, text: res.text.trim() }];

    return { segments };
  },
};
