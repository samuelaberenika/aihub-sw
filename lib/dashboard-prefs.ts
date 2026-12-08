/**
 * The dashboard's own preferences, kept in the browser.
 *
 * There is no account store yet, so these live in localStorage exactly as the
 * sign-up draft does. When the back end arrives, each of these functions is the one
 * place that changes: everything above it already treats them as the source of
 * truth.
 *
 * Every read is defensive. localStorage throws in a private window on some
 * browsers and holds whatever an older version of this code wrote, so a bad value
 * must fall back to a sensible default rather than take the page down.
 */

/** The panels that can sit in the right-hand column. */
export type RailPanel = "saved" | "recommended" | "profile" | "matches" | "blog";

export const RAIL_OPTIONS: { id: RailPanel; label: string; hint: string }[] = [
  { id: "saved", label: "Saved providers", hint: "Who you kept, so they are findable again" },
  { id: "recommended", label: "Recommended", hint: "One event or guide, with the reason it is shown" },
  { id: "profile", label: "Your profile", hint: "How complete it is, and what would improve it" },
  { id: "matches", label: "Your matches", hint: "Your requests, with what has happened since" },
  { id: "blog", label: "From the Hub", hint: "The Hub's writing and what is coming up" },
];

const DEFAULT_RAIL: RailPanel[] = ["saved", "recommended", "profile"];

const KEYS = {
  rail: "aihub.dashboard.rail",
  avatar: "aihub.dashboard.avatar",
  profile: "aihub.dashboard.profile",
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // a full or blocked store is not worth breaking the page over
  }
}

/** Which panels are in the right-hand column. An empty list means no column at all. */
export function readRail(): RailPanel[] {
  const stored = read<unknown>(KEYS.rail, DEFAULT_RAIL);
  if (!Array.isArray(stored)) return DEFAULT_RAIL;
  const valid = RAIL_OPTIONS.map((o) => o.id);
  return stored.filter((v): v is RailPanel => valid.includes(v as RailPanel));
}

export function writeRail(panels: RailPanel[]): void {
  write(KEYS.rail, panels);
}

/** The profile picture, as a data URL. Small enough for localStorage because it is
 *  downscaled before it is stored — a full-size photo would blow the quota. */
export function readAvatar(): string | null {
  const stored = read<string | null>(KEYS.avatar, null);
  return typeof stored === "string" && stored.startsWith("data:image/") ? stored : null;
}

export function writeAvatar(dataUrl: string | null): void {
  if (dataUrl === null) {
    try {
      window.localStorage.removeItem(KEYS.avatar);
    } catch {
      /* nothing to do */
    }
    return;
  }
  write(KEYS.avatar, dataUrl);
}

export type Profile = {
  displayName: string;
  organisation: string;
  sector: string;
  location: string;
  about: string;
  /** Why they are here, in their words. Feeds what gets recommended to them. */
  reason: string;
};

export const EMPTY_PROFILE: Profile = {
  displayName: "",
  organisation: "",
  sector: "",
  location: "",
  about: "",
  reason: "",
};

export function readProfile(): Profile {
  const stored = read<Partial<Profile>>(KEYS.profile, {});
  return {
    displayName: typeof stored.displayName === "string" ? stored.displayName : "",
    organisation: typeof stored.organisation === "string" ? stored.organisation : "",
    sector: typeof stored.sector === "string" ? stored.sector : "",
    location: typeof stored.location === "string" ? stored.location : "",
    about: typeof stored.about === "string" ? stored.about : "",
    reason: typeof stored.reason === "string" ? stored.reason : "",
  };
}

export function writeProfile(profile: Profile): void {
  write(KEYS.profile, profile);
}

export type CropRect = { sx: number; sy: number; sw: number };

/**
 * Draw the chosen part of a picture into a square thumbnail and return it as a data
 * URL.
 *
 * A phone photograph is several megabytes and localStorage holds about five in
 * total, so storing the file as chosen fails on the second attempt. A 256px square
 * keeps the quality that matters for an avatar and the size that fits.
 *
 * The rectangle arrives from the cropper in the picture's own pixels, so what gets
 * stored is exactly what was inside the circle on screen rather than a guess at the
 * middle of the file.
 */
export function cropToDataUrl(src: string, rect: CropRect, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("no 2d context"));
        return;
      }
      ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sw, 0, 0, size, size);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = () => reject(new Error("could not read that image"));
    image.src = src;
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("could not read that image"));
    image.src = src;
  });
}

/**
 * Turn a picture by some degrees and hand back a new source to work from.
 *
 * Rotation is baked into a fresh canvas rather than applied to the picture on
 * screen, because the crop that comes out at the end is an upright rectangle of the
 * picture's own pixels. If the element were merely rotated with a CSS transform, the
 * rectangle under the circle would be a rotated one, and `drawImage` cannot take
 * that. Baking it also means the cropper's arithmetic never has to know about
 * angles.
 *
 * The working copy is capped at 1600px on its long side. An avatar is 256px, so
 * nothing is lost, and turning a phone photograph at full size on every nudge of the
 * slider would be felt.
 */
export async function rotateToDataUrl(src: string, degrees: number, maxSide = 1600): Promise<string> {
  const image = await loadImage(src);
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));

  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const w = image.width * scale;
  const h = image.height * scale;
  const outW = Math.max(1, Math.round(w * cos + h * sin));
  const outH = Math.max(1, Math.round(w * sin + h * cos));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");

  ctx.translate(outW / 2, outH / 2);
  ctx.rotate(rad);
  ctx.drawImage(image, -w / 2, -h / 2, w, h);

  return canvas.toDataURL("image/jpeg", 0.92);
}
