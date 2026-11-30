import { createReadStream } from "node:fs";
import OpenAI from "openai";
import type { Transcript } from "@/lib/validation/job";
import type { TranscriptionProvider } from "./transcription";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI(); // reads OPENAI_API_KEY; throws if absent
  }
  return client;
}

export const openaiTranscriptionProvider: TranscriptionProvider = {
  name: "openai-whisper",
  mock: false,
  async transcribe(audioPath: string): Promise<Transcript> {
    const res = await getClient().audio.transcriptions.create({
      file: createReadStream(audioPath),
      model: process.env.WHISPER_MODEL ?? "whisper-1",
      response_format: "verbose_json",
      timestamp_granularities: ["segment"],
    });

    const segments =
      res.segments?.map((s) => ({ start: s.start, end: s.end, text: s.text.trim() })) ??
      [{ start: 0, end: res.duration ?? 0, text: res.text }];

    return { segments, language: res.language || undefined };
  },
};
