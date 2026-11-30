import { describe, expect, it } from "vitest";
import { validateUpload } from "./upload";

const MB = 1024 * 1024;

describe("validateUpload", () => {
  it("accepts an mp4 by mime type", () => {
    expect(
      validateUpload({ fileName: "clip.mp4", mimeType: "video/mp4", sizeBytes: MB }),
    ).toEqual({ ok: true, extension: "mp4" });
  });

  it("accepts a known extension with a generic mime type", () => {
    expect(
      validateUpload({
        fileName: "clip.MOV",
        mimeType: "application/octet-stream",
        sizeBytes: MB,
      }),
    ).toEqual({ ok: true, extension: "mov" });
  });

  it("rejects a disguised extension/mime mismatch", () => {
    expect(
      validateUpload({
        fileName: "evil.mp4",
        mimeType: "application/x-msdownload",
        sizeBytes: MB,
      }),
    ).toEqual({ ok: false, reason: "type" });
  });

  it("rejects non-video extensions", () => {
    expect(
      validateUpload({ fileName: "notes.txt", mimeType: "text/plain", sizeBytes: 10 }),
    ).toEqual({ ok: false, reason: "type" });
  });

  it("accepts files of any size", () => {
    expect(
      validateUpload({
        fileName: "big.mp4",
        mimeType: "video/mp4",
        sizeBytes: 10 * 1024 * MB,
      }),
    ).toEqual({ ok: true, extension: "mp4" });
  });
});
