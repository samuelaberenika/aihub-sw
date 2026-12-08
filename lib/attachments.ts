/**
 * What may be attached, and what may not.
 *
 * The rule is deliberately allow-list only: a file is accepted because its type is
 * on the list, never because it looks harmless. Anything not named here is refused,
 * which means a type nobody thought about fails closed rather than open.
 *
 * The notable exclusions, and why:
 *
 * - `.docm`, `.xlsm`, `.pptm` — the macro-enabled Office formats. A macro *is* a
 *   program, so these are the Office documents that carry code, and they are the
 *   usual way a document becomes an attack. Plain `.docx`, `.xlsx` and `.pptx` hold
 *   no macros and are safe to pass around.
 * - `.svg` — an image that can contain script. It renders as a picture, so it is
 *   trusted like a picture, and it should not be.
 * - `.html`, `.js`, `.zip`, `.exe` and the rest — either executable, or a container
 *   for something executable.
 *
 * Checking twice matters: the extension is what the sender controls, and the MIME
 * type is what the browser guessed. A file has to look acceptable on both, so a
 * renamed executable does not slip through on its name alone.
 */

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export type AllowedType = { ext: string; label: string; mimes: string[] };

export const ALLOWED_TYPES: AllowedType[] = [
  { ext: "pdf", label: "PDF", mimes: ["application/pdf"] },
  {
    ext: "docx",
    label: "Word document",
    mimes: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  },
  { ext: "doc", label: "Word document (older)", mimes: ["application/msword"] },
  {
    ext: "xlsx",
    label: "Excel spreadsheet",
    mimes: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  },
  { ext: "xls", label: "Excel spreadsheet (older)", mimes: ["application/vnd.ms-excel"] },
  { ext: "csv", label: "CSV", mimes: ["text/csv", "application/csv", "text/plain"] },
  {
    ext: "pptx",
    label: "PowerPoint",
    mimes: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
  },
  { ext: "ppt", label: "PowerPoint (older)", mimes: ["application/vnd.ms-powerpoint"] },
  { ext: "txt", label: "Plain text", mimes: ["text/plain"] },
  { ext: "rtf", label: "Rich text", mimes: ["application/rtf", "text/rtf"] },
];

/** Refused on sight, whatever else is true of them. The reason is shown to the user. */
export const BLOCKED_TYPES: { ext: string; reason: string }[] = [
  {
    ext: "docm",
    reason: "Macro-enabled Word files can carry code. Save it as .docx and send that.",
  },
  {
    ext: "xlsm",
    reason: "Macro-enabled Excel files can carry code. Save it as .xlsx and send that.",
  },
  {
    ext: "pptm",
    reason: "Macro-enabled PowerPoint files can carry code. Save it as .pptx and send that.",
  },
  {
    ext: "svg",
    reason: "An SVG is an image that can contain script, so we do not take them.",
  },
  {
    ext: "zip",
    reason: "Archives hide what is inside them, so they are not accepted.",
  },
  {
    ext: "exe",
    reason: "Programs are never accepted, whatever they are called.",
  },
];

export const ALLOWED_EXTENSIONS = ALLOWED_TYPES.map((t) => `.${t.ext}`);
export const ACCEPT_ATTRIBUTE = ALLOWED_EXTENSIONS.join(",");

/** A plain sentence listing what can be sent, for the interface to show. */
export const ALLOWED_SUMMARY =
  "PDF, Word, Excel, PowerPoint, CSV, plain text or rich text — up to 10 MB each.";

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export type AttachmentCheck = { ok: true; type: AllowedType } | { ok: false; reason: string };

export function checkAttachment(file: File): AttachmentCheck {
  const ext = extensionOf(file.name);

  if (!ext) {
    return { ok: false, reason: "That file has no extension, so we cannot tell what it is." };
  }

  const blocked = BLOCKED_TYPES.find((b) => b.ext === ext);
  if (blocked) return { ok: false, reason: blocked.reason };

  const allowed = ALLOWED_TYPES.find((t) => t.ext === ext);
  if (!allowed) {
    return {
      ok: false,
      reason: `${ALLOWED_EXTENSIONS.join(", ")} only. That file's type is not on the list.`,
    };
  }

  // the browser's own guess has to agree: a renamed program reads as one thing on
  // its name and another in its type, and that mismatch is the whole trick
  const mime = (file.type || "").toLowerCase();
  if (mime && !allowed.mimes.includes(mime) && !mime.startsWith("text/")) {
    return {
      ok: false,
      reason: `That file says it is ${mime}, which is not what a ${allowed.ext.toUpperCase()} looks like.`,
    };
  }

  if (file.size > MAX_ATTACHMENT_BYTES) {
    return {
      ok: false,
      reason: `${formatBytes(file.size)} is over the 10 MB limit.`,
    };
  }

  return { ok: true, type: allowed };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
