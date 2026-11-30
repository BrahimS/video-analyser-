import { extractiveSummaryProvider } from "./extractive";
import { mockTranscriptionProvider } from "./mock";
import type { SummaryProvider } from "./summary";
import type { TranscriptionProvider } from "./transcription";

// Real providers (OpenAI Whisper, LLM summary) are added behind these env
// selectors in follow-up issues; built-ins keep the app runnable meanwhile.
export function getTranscriptionProvider(): TranscriptionProvider {
  switch (process.env.TRANSCRIPTION_PROVIDER ?? process.env.AI_PROVIDER ?? "mock") {
    default:
      return mockTranscriptionProvider;
  }
}

export function getSummaryProvider(): SummaryProvider {
  switch (process.env.SUMMARY_PROVIDER ?? process.env.AI_PROVIDER ?? "extractive") {
    case "mock":
      return extractiveSummaryProvider;
    default:
      return extractiveSummaryProvider;
  }
}
