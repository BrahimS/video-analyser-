import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getSummaryProvider, getTranscriptionProvider } from "./index";
import { mockTranscriptionProvider } from "./mock";

const ENV_KEYS = [
  "TRANSCRIPTION_PROVIDER",
  "SUMMARY_PROVIDER",
  "AI_PROVIDER",
  "OPENAI_API_KEY",
  "HF_TOKEN",
] as const;

let saved: Record<string, string | undefined>;

beforeEach(() => {
  saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  for (const k of ENV_KEYS) delete process.env[k];
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

describe("getTranscriptionProvider", () => {
  it("defaults to the mock with no configuration", () => {
    expect(getTranscriptionProvider().name).toBe("mock");
    expect(getTranscriptionProvider().mock).toBe(true);
  });

  it("uses OpenAI automatically when a key is present", () => {
    process.env.OPENAI_API_KEY = "sk-test";
    expect(getTranscriptionProvider().name).toBe("openai-whisper");
    expect(getTranscriptionProvider().mock).toBe(false);
  });

  it("honours an explicit mock selection even with a key", () => {
    process.env.OPENAI_API_KEY = "sk-test";
    process.env.TRANSCRIPTION_PROVIDER = "mock";
    expect(getTranscriptionProvider().name).toBe("mock");
  });

  it("throws when openai is requested without a key", () => {
    process.env.TRANSCRIPTION_PROVIDER = "openai";
    expect(() => getTranscriptionProvider()).toThrow("provider_not_configured");
  });
});

describe("getSummaryProvider", () => {
  it("returns the extractive fallback", () => {
    expect(getSummaryProvider().name).toBe("extractive");
  });
});

describe("huggingface selection", () => {
  it("prefers HF providers when only HF_TOKEN is set", () => {
    process.env.HF_TOKEN = "hf_test";
    expect(getTranscriptionProvider().name).toBe("hf-whisper");
    expect(getSummaryProvider().name).toBe("hf-bart");
  });

  it("prefers HF over OpenAI when both tokens exist", () => {
    process.env.HF_TOKEN = "hf_test";
    process.env.OPENAI_API_KEY = "sk-test";
    expect(getTranscriptionProvider().name).toBe("hf-whisper");
  });

  it("supports the huggingface alias and per-stage overrides", () => {
    process.env.HF_TOKEN = "hf_test";
    process.env.TRANSCRIPTION_PROVIDER = "huggingface";
    process.env.SUMMARY_PROVIDER = "extractive";
    expect(getTranscriptionProvider().name).toBe("hf-whisper");
    expect(getSummaryProvider().name).toBe("extractive");
  });

  it("throws when hf is requested without a token", () => {
    process.env.AI_PROVIDER = "hf";
    expect(() => getTranscriptionProvider()).toThrow("provider_not_configured");
    expect(() => getSummaryProvider()).toThrow("provider_not_configured");
  });
});

describe("local (offline) selection", () => {
  it("selects local providers with no token required", () => {
    process.env.AI_PROVIDER = "local";
    expect(getTranscriptionProvider().name).toBe("local-whisper");
    expect(getSummaryProvider().name).toBe("local-bart");
  });

  it("supports the offline alias and wins over tokens", () => {
    process.env.HF_TOKEN = "hf_test";
    process.env.OPENAI_API_KEY = "sk-test";
    process.env.TRANSCRIPTION_PROVIDER = "offline";
    process.env.SUMMARY_PROVIDER = "local";
    expect(getTranscriptionProvider().name).toBe("local-whisper");
    expect(getSummaryProvider().name).toBe("local-bart");
  });

  it("does not auto-select local without an explicit choice", () => {
    expect(getTranscriptionProvider().name).toBe("mock");
  });
});

describe("mockTranscriptionProvider", () => {
  it("returns a labelled demo transcript for a real file", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "va-mock-"));
    try {
      const audio = path.join(dir, "a.wav");
      await writeFile(audio, "RIFF-demo");
      const t = await mockTranscriptionProvider.transcribe(audio);
      expect(t.segments.length).toBeGreaterThan(0);
      expect(t.segments[0].text).toContain("démonstration");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("getSummaryProvider selection", () => {
  it("uses OpenAI automatically when a key is present", () => {
    process.env.OPENAI_API_KEY = "sk-test";
    expect(getSummaryProvider().name).toBe("openai-chat");
  });

  it("honours an explicit extractive selection even with a key", () => {
    process.env.OPENAI_API_KEY = "sk-test";
    process.env.SUMMARY_PROVIDER = "extractive";
    expect(getSummaryProvider().name).toBe("extractive");
  });

  it("throws when openai is requested without a key", () => {
    process.env.SUMMARY_PROVIDER = "openai";
    expect(() => getSummaryProvider()).toThrow("provider_not_configured");
  });
});
