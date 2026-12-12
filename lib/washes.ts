import type { AudienceTone } from "@/lib/palette";

/**
 * The soft washes the brand colours are used at when they are a surface rather
 * than a mark.
 *
 * Two stops of the same colour family, so the card has a direction to it without
 * becoming a poster. They are tints because these sit behind dark ink: at full
 * strength the plum alone would be unreadable, and four flat fills in a row read
 * as four warning labels rather than four choices.
 *
 * Shared between the path cards on the onboarding screen and the match cards on
 * the overview, so the two screens are washed from the same four colours.
 */
export const WASH: Record<AudienceTone, string> = {
  coral: "from-coral/25 via-coral/15 to-pink/40",
  plum: "from-plum/20 via-plum/10 to-periwinkle/35",
  periwinkle: "from-periwinkle/45 via-periwinkle/25 to-pink/40",
  yellow: "from-yellow/35 via-yellow/20 to-sand/45",
};

/**
 * The opaque ground each wash sits on.
 *
 * Without it a wash is a translucent tint over whatever is behind it, and behind it
 * in dark mode is a near-black page: the card turns dark, and the ink on it, which
 * is fixed dark because the wash is fixed light, disappears. These are pale tints of
 * the same four colours, so a washed card is a light surface in both themes and its
 * text stays legible in both.
 */
export const BASE: Record<AudienceTone, string> = {
  coral: "bg-[#fdefeb]",
  plum: "bg-[#f7edf3]",
  periwinkle: "bg-[#eef0fa]",
  yellow: "bg-[#fbf8e1]",
};

/** The dot on a badge, at full strength so it reads as a colour rather than a smudge. */
export const DOT: Record<AudienceTone, string> = {
  coral: "bg-coral",
  plum: "bg-plum",
  periwinkle: "bg-periwinkle",
  yellow: "bg-yellow",
};

/** The order the washes are dealt out in, so a list of cards does not repeat one. */
export const TONE_ORDER: AudienceTone[] = ["coral", "periwinkle", "yellow", "plum"];

/**
 * The ink for anything sitting on a wash.
 *
 * Fixed rather than taken from the theme, deliberately: the washes do not change
 * between light and dark, so their text must not either. The ink token turns
 * near-white in dark mode, which on a pale wash would be white on white.
 */
export const WASH_INK = "#212120";
