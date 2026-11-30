import { readFile } from "node:fs/promises";
import type { Transcript } from "@/lib/validation/job";
import type { TranscriptionProvider } from "./transcription";

const SAMPLE_TEXT =
  "Ceci est une transcription de démonstration. Aucun fournisseur d'IA n'est configuré, " +
  "le contenu affiché ne reflète pas l'audio de la vidéo.";

/**
 * Honest demo provider: returns a clearly-labelled placeholder transcript so
 * the pipeline is exercisable with zero configuration. Never claims to have
 * analysed the audio.
 */
export const mockTranscriptionProvider: TranscriptionProvider = {
  name: "mock",
  mock: true,
  async transcribe(audioPath: string): Promise<Transcript> {
    // Fail early if the extraction stage produced nothing usable.
    const stat = await readFile(audioPath);
    if (stat.byteLength === 0) throw new Error("empty_audio");
    const half = Math.ceil(SAMPLE_TEXT.length / 2);
    return {
      language: "fr",
      segments: [
        { start: 0, end: 2, text: SAMPLE_TEXT.slice(0, half).trim() },
        { start: 2, end: 4, text: SAMPLE_TEXT.slice(half).trim() },
      ],
    };
  },
};
