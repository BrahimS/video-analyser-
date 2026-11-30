// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithTheme } from "@/test/render";
import JobView from "./JobView";

const doneJob = {
  id: "j1",
  fileName: "clip.mp4",
  mimeType: "video/mp4",
  sizeBytes: 100,
  status: "done",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:01Z",
  result: {
    transcript: { segments: [{ start: 0, end: 1.5, text: "Bonjour le monde" }] },
    summary: "Un résumé de test.",
    transcriptProvider: "mock",
    summaryProvider: "extractive",
    mock: true,
  },
};

function mockFetch(payload: unknown, status = 200) {
  return vi.fn(async () => ({
    status,
    ok: status < 400,
    json: async () => payload,
  })) as unknown as typeof fetch;
}

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch({ job: doneJob }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("JobView", () => {
  it("renders transcript and summary once the job is done", async () => {
    renderWithTheme(<JobView id="j1" />);
    await waitFor(() => {
      expect(screen.getByText("Un résumé de test.")).toBeTruthy();
    });
    expect(screen.getByText("Bonjour le monde")).toBeTruthy();
    expect(screen.getByText(/Mode démonstration/)).toBeTruthy();
  });

  it("keeps showing progress while the job runs", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetch({ job: { ...doneJob, status: "transcribing", result: undefined } }),
    );
    renderWithTheme(<JobView id="j1" />);
    await waitFor(() => {
      expect(screen.getAllByText(/Transcription en cours/).length).toBeGreaterThan(0);
    });
  });

  it("shows the not-found state on 404", async () => {
    vi.stubGlobal("fetch", mockFetch({ error: "job_not_found" }, 404));
    renderWithTheme(<JobView id="j1" />);
    await waitFor(() => {
      expect(screen.getByText("Analyse introuvable.")).toBeTruthy();
    });
  });
});
