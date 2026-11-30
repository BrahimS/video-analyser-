import { z } from "zod";
import type { Transcript } from "@/lib/validation/job";
import { getPipeline } from "./local";
import { transcriptText } from "./openai-summary";
import type { SummaryProvider } from "./summary";

const MAX_INPUT_CHARS = 3_000;

const summaryResultSchema = z.array(z.object({ summary_text: z.string() }));

export const localSummaryProvider: SummaryProvider = {
  name: "local-bart",
  mock: false,
  async summarize(transcript: Transcript): Promise<string> {
    const summarize = await getPipeline(
      "summarization",
      process.env.LOCAL_SUMMARY_MODEL ?? "Xenova/distilbart-cnn-6-6",
      { dtype: "q8" },
    );
    const res = summaryResultSchema.parse(
      await summarize(transcriptText(transcript).slice(0, MAX_INPUT_CHARS), {
        max_length: 150,
        min_length: 30,
      }),
    );
    const text = res[0]?.summary_text.trim();
    if (!text) throw new Error("empty_summary");
    return text;
  },
};
