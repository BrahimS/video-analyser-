import { describe, expect, it } from "vitest";
import { extractiveSummary, extractiveSummaryProvider } from "./extractive";

describe("extractiveSummary", () => {
  it("keeps short texts intact", () => {
    expect(extractiveSummary("Une phrase. Deux phrases.")).toBe("Une phrase. Deux phrases.");
  });

  it("selects the most informative sentences", () => {
    const text = [
      "Le chat dort sur le tapis.",
      "Les résultats trimestriels montrent une croissance de quarante pour cent.",
      "Le chien joue dans le jardin.",
      "La croissance des revenus dépasse toutes les prévisions des analystes.",
      "Le ciel est bleu aujourd'hui.",
      "Les analystes prévoient que la croissance continuera le trimestre prochain.",
      "Un oiseau chante dehors.",
      "Les revenus et la croissance dominent le rapport annuel publié hier.",
    ].join(" ");
    const summary = extractiveSummary(text, 2);
    expect(summary).toContain("croissance");
    expect(summary).not.toContain("chat dort");
  });
});

describe("extractiveSummaryProvider", () => {
  it("throws on an empty transcript", async () => {
    await expect(
      extractiveSummaryProvider.summarize({ segments: [{ start: 0, end: 1, text: "  " }] }),
    ).rejects.toThrow("empty_transcript");
  });
});
