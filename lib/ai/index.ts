import { extractiveSummaryProvider } from "./extractive";
import { mockTranscriptionProvider } from "./mock";
import { openaiTranscriptionProvider } from "./openai-transcription";
import type { SummaryProvider } from "./summary";
import type { TranscriptionProvider } from "./transcription";

function explicit(kind: "transcription" | "summary"): string | undefined {
  return (
    process.env[kind === "transcription" ? "TRANSCRIPTION_PROVIDER" : "SUMMARY_PROVIDER"] ??
    process.env.AI_PROVIDER
  );
}

export function getTranscriptionProvider(): TranscriptionProvider {
  const wanted = explicit("transcription");
  if (wanted === "openai") {
    if (!process.env.OPENAI_API_KEY) throw new Error("provider_not_configured");
    return openaiTranscriptionProvider;
  }
  if (wanted === "mock") return mockTranscriptionProvider;
  // Unset: use OpenAI when a key is present, otherwise the honest mock.
  return process.env.OPENAI_API_KEY ? openaiTranscriptionProvider : mockTranscriptionProvider;
}

export function getSummaryProvider(): SummaryProvider {
  // The LLM-backed provider lands in the summary issue; the real extractive
  // fallback covers every selection meanwhile.
  return extractiveSummaryProvider;
}
