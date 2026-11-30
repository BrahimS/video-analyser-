import type { Transcript } from "@/lib/validation/job";

export interface SummaryProvider {
  name: string;
  mock: boolean;
  summarize(transcript: Transcript): Promise<string>;
}
