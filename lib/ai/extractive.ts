import type { Transcript } from "@/lib/validation/job";
import type { SummaryProvider } from "./summary";

const STOPWORDS = new Set(
  (
    "le la les de des du un une et est en dans que qui pour pas sur avec au aux ce cette " +
    "il elle nous vous ils elles son sa ses leur leurs par plus ou où mais donc or ni car " +
    "the a an of to and is in that it for on with as are was be this by from or at not " +
    "ne se sa si ça été être avoir fait faire très bien tout tous"
  ).split(" "),
);

const MAX_SENTENCES = 5;

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

/**
 * Real extractive fallback: scores sentences by term frequency and returns the
 * top ones in original order. Works fully offline — honest, no AI claim.
 */
export function extractiveSummary(text: string, maxSentences = MAX_SENTENCES): string {
  const sents = sentences(text);
  if (sents.length <= maxSentences) return sents.join(" ");

  const freq = new Map<string, number>();
  for (const w of words(text)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const max = Math.max(1, ...freq.values());

  const scored = sents.map((s, i) => {
    const ws = words(s);
    const score =
      ws.length === 0 ? 0 : ws.reduce((acc, w) => acc + (freq.get(w) ?? 0) / max, 0) / Math.sqrt(ws.length);
    return { i, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.i - b.i)
    .map(({ i }) => sents[i])
    .join(" ");
}

export const extractiveSummaryProvider: SummaryProvider = {
  name: "extractive",
  mock: true,
  async summarize(transcript: Transcript): Promise<string> {
    const text = transcript.segments.map((s) => s.text).join(" ");
    if (!text.trim()) throw new Error("empty_transcript");
    return extractiveSummary(text);
  },
};
