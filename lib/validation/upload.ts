import { z } from "zod";

export const ALLOWED_EXTENSIONS = ["mp4", "mov", "webm", "mkv", "avi", "m4v"] as const;

const EXTENSION_MIME: Record<(typeof ALLOWED_EXTENSIONS)[number], string[]> = {
  mp4: ["video/mp4", "video/x-mp4"],
  mov: ["video/quicktime"],
  webm: ["video/webm"],
  mkv: ["video/x-matroska"],
  avi: ["video/x-msvideo", "video/avi"],
  m4v: ["video/x-m4v", "video/mp4"],
};

export const uploadInputSchema = z.object({
  fileName: z.string().min(1),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
});

export type UploadValidation =
  | { ok: true; extension: (typeof ALLOWED_EXTENSIONS)[number] }
  | { ok: false; reason: "type" | "size" };

export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function validateUpload(
  input: z.input<typeof uploadInputSchema>,
  maxBytes: number,
): UploadValidation {
  const parsed = uploadInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, reason: "type" };

  if (parsed.data.sizeBytes > maxBytes) return { ok: false, reason: "size" };

  const ext = extensionOf(parsed.data.fileName);
  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    return { ok: false, reason: "type" };
  }
  const extension = ext as (typeof ALLOWED_EXTENSIONS)[number];

  // Browsers sometimes send an empty/generic MIME type; the extension is the
  // source of truth and the MIME (when specific) must agree with it.
  const mime = parsed.data.mimeType;
  const generic = mime === "" || mime === "application/octet-stream";
  if (!generic && !EXTENSION_MIME[extension].includes(mime)) {
    return { ok: false, reason: "type" };
  }

  return { ok: true, extension };
}
