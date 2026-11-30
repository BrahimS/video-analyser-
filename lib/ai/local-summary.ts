import { z } from "zod";
import type { Transcript } from "@/lib/validation/job";
import { localSummarize } from "./local";
import { transcriptText } from "./openai-summary";
import type { SummaryProvider } from "./summary";

const summaryResultSchema = z.array(z.object({ summary_text: z.string() }));

export const localSummaryProvider: SummaryProvider = {
  name: "local-bart",
  mock: false,
  async summarize(transcript: Transcript): Promise<string> {
    const res = summaryResultSchema.parse(
      await localSummarize(transcriptText(transcript), process.env.LOCAL_SUMMARY_MODEL),
    );
    const text = res[0]?.summary_text.trim();
    if (!text) throw new Error("empty_summary");
    return text;
  },
};
