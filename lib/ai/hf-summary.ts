import { z } from "zod";
import type { Transcript } from "@/lib/validation/job";
import { transcriptText } from "./openai-summary";
import { hfFetch } from "./hf";
import type { SummaryProvider } from "./summary";

// BART summarization caps at ~1024 input tokens; keep the prompt well under it.
const MAX_INPUT_CHARS = 3_000;

const summaryResponseSchema = z.array(z.object({ summary_text: z.string() }));

export const hfSummaryProvider: SummaryProvider = {
  name: "hf-bart",
  mock: false,
  async summarize(transcript: Transcript): Promise<string> {
    const res = await hfFetch(process.env.HF_SUMMARY_MODEL ?? "facebook/bart-large-cnn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inputs: transcriptText(transcript).slice(0, MAX_INPUT_CHARS),
        parameters: { max_length: 150, min_length: 30 },
      }),
    });

    const parsed = summaryResponseSchema.safeParse(await res.json());
    if (!parsed.success || !parsed.data[0]?.summary_text.trim()) {
      throw new Error("hf_bad_response");
    }
    return parsed.data[0].summary_text.trim();
  },
};
