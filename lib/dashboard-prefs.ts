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

/**
 * Shrink a chosen image to a square thumbnail before storing it.
 *
 * A phone photograph is several megabytes and localStorage holds about five in
 * total, so storing the file as chosen fails on the second attempt. Drawing it to
 * a 256px canvas first keeps the quality that matters for an avatar and the size
 * that fits.
 */
export function toAvatarDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("no 2d context"));
        return;
      }
      // centre-crop so a portrait or landscape photo still fills the square
      const scale = Math.max(size / image.width, size / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      ctx.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("could not read that image"));
    };
    image.src = url;
  });
}
