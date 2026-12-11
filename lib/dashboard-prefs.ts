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
  { id: "blog", label: "Hub Blog", hint: "The Hub's writing, and what is coming up" },
];

const DEFAULT_RAIL: RailPanel[] = ["saved", "recommended", "profile"];

/**
 * A notice that something was written.
 *
 * Several places keep a copy of what was saved — the rail shows the account's name
 * and picture — and they would otherwise go stale until the next page load, which
 * reads as the save not having worked. The writers dispatch this, so no caller has
 * to remember to tell anyone.
 */
const CHANGED = "aihub:prefs-changed";

function announce(): void {
  try {
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    /* no window: nothing is listening anyway */
  }
}

/** Subscribe to saved-detail changes. Returns the unsubscribe. */
export function onPrefsChanged(handler: () => void): () => void {
  window.addEventListener(CHANGED, handler);
  return () => window.removeEventListener(CHANGED, handler);
}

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
  announce();
}

/**
 * The picture as it was chosen, kept for editing.
 *
 * The avatar is a 256px circle, which is the right size for a circle and the wrong
 * size to edit from — opening the editor on it would mean cropping a crop, and
 * applying a filter to it would stack the filter on one already baked in. This holds
 * the picture before any of that: fit inside 1024px, a few hundred kilobytes, which
 * the browser's store can hold beside the avatar.
 */
export const PICTURE_SOURCE_KEY = "aihub.dashboard.picture-source";

export function readPictureSource(): string | null {
  const stored = read<string | null>(PICTURE_SOURCE_KEY, null);
  return typeof stored === "string" && stored.startsWith("data:image/") ? stored : null;
}

export function writePictureSource(dataUrl: string | null): void {
  if (dataUrl === null) {
    try {
      window.localStorage.removeItem(PICTURE_SOURCE_KEY);
    } catch {
      /* nothing to do */
    }
    return;
  }
  write(PICTURE_SOURCE_KEY, dataUrl);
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
  announce();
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
 * Everything the cropper can do to a picture before it is cut down.
 *
 * These are applied in one pass onto a canvas rather than as CSS on the element on
 * screen, for the same reason the rotation was: the crop that comes out at the end
 * is an upright rectangle of the picture's own pixels, so the effects have to be
 * real pixels by the time the rectangle is worked out. Doing it this way also means
 * the person sees the effect and the result is the same thing, not two things that
 * have to be kept in step.
 */
export type FilterId = "none" | "mono" | "sepia" | "warm" | "cool" | "vivid" | "faded";

export type PictureOps = {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  filter: FilterId;
  /** -50 to 50, where 0 leaves the picture alone */
  brightness: number;
  /** -50 to 50, where 0 leaves the picture alone */
  contrast: number;
};

export const DEFAULT_OPS: PictureOps = {
  rotation: 0,
  flipH: false,
  flipV: false,
  filter: "none",
  brightness: 0,
  contrast: 0,
};

export const FILTERS: { id: FilterId; label: string; css: string }[] = [
  { id: "none", label: "None", css: "" },
  { id: "mono", label: "Black and white", css: "grayscale(1)" },
  { id: "sepia", label: "Sepia", css: "sepia(0.75)" },
  { id: "warm", label: "Warm", css: "saturate(1.15) sepia(0.18) hue-rotate(-8deg)" },
  { id: "cool", label: "Cool", css: "saturate(1.05) hue-rotate(14deg)" },
  { id: "vivid", label: "Vivid", css: "saturate(1.5) contrast(1.08)" },
  { id: "faded", label: "Faded", css: "saturate(0.72) contrast(0.9) brightness(1.06)" },
];

/** The filter string for the chosen look, with brightness and contrast folded in. */
export function filterCss(ops: PictureOps): string {
  const parts: string[] = [];
  const preset = FILTERS.find((f) => f.id === ops.filter)?.css;
  if (preset) parts.push(preset);
  if (ops.brightness !== 0) parts.push(`brightness(${(100 + ops.brightness) / 100})`);
  if (ops.contrast !== 0) parts.push(`contrast(${(100 + ops.contrast) / 100})`);
  return parts.join(" ");
}

/** True when nothing has been changed, so the interface can leave the reset alone. */
export function isUntouched(ops: PictureOps): boolean {
  return (
    ops.rotation === 0 &&
    !ops.flipH &&
    !ops.flipV &&
    ops.filter === "none" &&
    ops.brightness === 0 &&
    ops.contrast === 0
  );
}

/**
 * Draw the picture with every chosen effect applied, and hand back a source the
 * cropper can work from.
 *
 * The working copy is capped at 1600px on its long side: an avatar is 256px, so
 * nothing is lost, and re-drawing a phone photograph at full size on every nudge of
 * a slider would be felt on a laptop, never mind a phone.
 *
 * `ctx.filter` does the colour work. It is supported in every current browser, and
 * where it is not the picture simply comes through untouched — a picture that is not
 * filtered is a mild disappointment, whereas a picture that fails to load is a bug.
 */
export async function renderPicture(
  src: string,
  ops: PictureOps,
  maxSide = 1600,
): Promise<string> {
  const image = await loadImage(src);
  const rad = (ops.rotation * Math.PI) / 180;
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

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate(rad);
  ctx.scale(ops.flipH ? -1 : 1, ops.flipV ? -1 : 1);
  const filter = filterCss(ops);
  if (filter) ctx.filter = filter;
  ctx.drawImage(image, -w / 2, -h / 2, w, h);
  ctx.restore();

  return canvas.toDataURL("image/jpeg", 0.92);
}
