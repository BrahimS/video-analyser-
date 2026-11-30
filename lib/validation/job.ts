import { z } from "zod";

export const jobStatusSchema = z.enum([
  "uploaded",
  "extracting",
  "transcribing",
  "summarizing",
  "done",
  "failed",
]);

export type JobStatus = z.infer<typeof jobStatusSchema>;

export const transcriptSegmentSchema = z.object({
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  text: z.string(),
});

export const transcriptSchema = z.object({
  segments: z.array(transcriptSegmentSchema),
  language: z.string().optional(),
});

export type Transcript = z.infer<typeof transcriptSchema>;

export const jobResultSchema = z.object({
  transcript: transcriptSchema,
  summary: z.string(),
  transcriptProvider: z.string(),
  summaryProvider: z.string(),
  mock: z.boolean(),
});

export const jobSchema = z.object({
  id: z.string().min(1),
  fileName: z.string().min(1),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
  status: jobStatusSchema,
  error: z.string().optional(),
  result: jobResultSchema.optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Job = z.infer<typeof jobSchema>;
export type JobResult = z.infer<typeof jobResultSchema>;
