import { extractiveSummaryProvider } from "./extractive";
import { hfSummaryProvider } from "./hf-summary";
import { hfTranscriptionProvider } from "./hf-transcription";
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

const isHf = (v?: string) => v === "hf" || v === "huggingface";

export function getTranscriptionProvider(): TranscriptionProvider {
  const wanted = explicit("transcription");
  if (isHf(wanted)) {
    if (!process.env.HF_TOKEN) throw new Error("provider_not_configured");
    return hfTranscriptionProvider;
  }
  if (wanted === "openai") {
    if (!process.env.OPENAI_API_KEY) throw new Error("provider_not_configured");
    return openaiTranscriptionProvider;
  }
  if (wanted === "mock") return mockTranscriptionProvider;
  // Unset: HF (free) → OpenAI → honest mock.
  if (process.env.HF_TOKEN) return hfTranscriptionProvider;
  if (process.env.OPENAI_API_KEY) return openaiTranscriptionProvider;
  return mockTranscriptionProvider;
}

export function getSummaryProvider(): SummaryProvider {
  const wanted = explicit("summary");
  if (isHf(wanted)) {
    if (!process.env.HF_TOKEN) throw new Error("provider_not_configured");
    return hfSummaryProvider;
  }
  if (wanted === "openai") {
    if (!process.env.OPENAI_API_KEY) throw new Error("provider_not_configured");
    return openaiSummaryProvider;
  }
  if (wanted === "mock" || wanted === "extractive") return extractiveSummaryProvider;
  if (process.env.HF_TOKEN) return hfSummaryProvider;
  if (process.env.OPENAI_API_KEY) return openaiSummaryProvider;
  return extractiveSummaryProvider;
}
