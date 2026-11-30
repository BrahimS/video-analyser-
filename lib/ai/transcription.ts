import type { Transcript } from "@/lib/validation/job";

export interface TranscriptionProvider {
  name: string;
  /** True when the provider produces demo data rather than real analysis. */
  mock: boolean;
  transcribe(audioPath: string): Promise<Transcript>;
}
