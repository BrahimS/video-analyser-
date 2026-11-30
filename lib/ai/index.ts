import { extractiveSummaryProvider } from "./extractive";
import { mockTranscriptionProvider } from "./mock";
import { openaiSummaryProvider } from "./openai-summary";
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
  const wanted = explicit("summary");
  if (wanted === "openai") {
    if (!process.env.OPENAI_API_KEY) throw new Error("provider_not_configured");
    return openaiSummaryProvider;
  }
  if (wanted === "mock" || wanted === "extractive") return extractiveSummaryProvider;
  return process.env.OPENAI_API_KEY ? openaiSummaryProvider : extractiveSummaryProvider;
}
