import { readFile } from "node:fs/promises";
import { z } from "zod";
import type { Transcript } from "@/lib/validation/job";
import { hfFetch } from "./hf";
import type { TranscriptionProvider } from "./transcription";

const asrResponseSchema = z.object({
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

export const hfTranscriptionProvider: TranscriptionProvider = {
  name: "hf-whisper",
  mock: false,
  async transcribe(audioPath: string): Promise<Transcript> {
    const audio = await readFile(audioPath);
    const res = await hfFetch(process.env.HF_ASR_MODEL ?? "openai/whisper-large-v3", {
      method: "POST",
      headers: { "Content-Type": "audio/wav" },
      body: new Uint8Array(audio),
    });

    const parsed = asrResponseSchema.safeParse(await res.json());
    if (!parsed.success) throw new Error("hf_bad_response");

    const { text, chunks } = parsed.data;
    const segments =
      chunks && chunks.length > 0
        ? chunks.map((c) => ({
            start: c.timestamp[0] ?? 0,
            end: c.timestamp[1] ?? c.timestamp[0] ?? 0,
            text: c.text.trim(),
          }))
        : [{ start: 0, end: 0, text: text.trim() }];

    return { segments };
  },
};
