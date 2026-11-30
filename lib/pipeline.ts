import { getSummaryProvider, getTranscriptionProvider } from "./ai";
import { readJob, updateJob } from "./db";
import { extractAudio } from "./media";
import { audioPath, uploadPath } from "./storage";
import type { Transcript } from "./validation/job";
import { extensionOf } from "./validation/upload";

export interface PipelineStages {
  extractAudio(videoPath: string, outPath: string): Promise<void>;
  transcribe(audioPath: string): Promise<{ transcript: Transcript; provider: string; mock: boolean }>;
  summarize(transcript: Transcript): Promise<{ summary: string; provider: string; mock: boolean }>;
}

function defaultStages(): PipelineStages {
  const transcription = getTranscriptionProvider();
  const summary = getSummaryProvider();
  return {
    extractAudio,
    transcribe: async (audio) => ({
      transcript: await transcription.transcribe(audio),
      provider: transcription.name,
      mock: transcription.mock,
    }),
    summarize: async (transcript) => ({
      summary: await summary.summarize(transcript),
      provider: summary.name,
      mock: summary.mock,
    }),
  };
}

/**
 * Drive a job through extract → transcribe → summarize. Any stage failure marks
 * the job `failed` with a machine-readable error code (never raw internals).
 */
export async function runPipeline(jobId: string, stages = defaultStages()): Promise<void> {
  const job = await readJob(jobId);
  if (!job) return;

  const fail = async (stage: string) => {
    await updateJob(jobId, { status: "failed", error: `${stage}_failed` });
  };

  try {
    const video = uploadPath(job.id, extensionOf(job.fileName));
    const audio = audioPath(job.id);

    await updateJob(jobId, { status: "extracting" });
    try {
      await stages.extractAudio(video, audio);
    } catch (err) {
      console.error(`[pipeline ${jobId}] extract failed:`, err);
      return fail("extract");
    }

    await updateJob(jobId, { status: "transcribing" });
    let transcriptOut: { transcript: Transcript; provider: string; mock: boolean };
    try {
      transcriptOut = await stages.transcribe(audio);
    } catch (err) {
      console.error(`[pipeline ${jobId}] transcribe failed:`, err);
      return fail("transcribe");
    }

    await updateJob(jobId, { status: "summarizing" });
    let summaryOut: { summary: string; provider: string; mock: boolean };
    try {
      summaryOut = await stages.summarize(transcriptOut.transcript);
    } catch (err) {
      console.error(`[pipeline ${jobId}] summarize failed:`, err);
      return fail("summarize");
    }

    await updateJob(jobId, {
      status: "done",
      result: {
        transcript: transcriptOut.transcript,
        summary: summaryOut.summary,
        transcriptProvider: transcriptOut.provider,
        summaryProvider: summaryOut.provider,
        mock: transcriptOut.mock || summaryOut.mock,
      },
    });
  } catch (err) {
    console.error(`[pipeline ${jobId}] pipeline failed:`, err);
    return fail("unknown");
  }
}
