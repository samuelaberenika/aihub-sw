"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { BrandArrow } from "@/components/brand-arrow";
import type { Audience, AudienceTone } from "@/lib/palette";

/**
 * One of the four cards a new account chooses between, built in the shape of the
 * gradient card: a soft two-stop wash of that path's brand colour, a badge with its
 * dot, the name, what the path is for, and an action underneath.
 *
 * Three things here are deliberate.
 *
 * The surfaces are tints rather than the flat brand fills they used to be, which is
 * what lets all four share one text colour. They are tinted light enough to stay
 * legible behind dark ink, including the plum, which is far too dark to read on at
 * full strength.
 *
 * The ink and the badge are written out as fixed values rather than taken from the
 * theme, for the same reason: these washes do not change between light and dark, so
 * their text must not either. The ink token turns near-white in dark mode, which on a
 * pale wash would be white on white.
 *
 * The mark in the corner is the Hub's own rather than a stock arrow or a stock
 * shape, and the selected state is a ring, a tick and the word rather than colour
 * alone, because a state that exists only as a colour does not exist for everyone.
 */

const WASH: Record<AudienceTone, string> = {
  coral: "from-coral/25 via-coral/15 to-pink/40",
  plum: "from-plum/20 via-plum/10 to-periwinkle/35",
  periwinkle: "from-periwinkle/45 via-periwinkle/25 to-pink/40",
  yellow: "from-yellow/35 via-yellow/20 to-sand/45",
};

/** The dot on the badge, at full strength so it reads as a colour rather than a smudge. */
const DOT: Record<AudienceTone, string> = {
  coral: "bg-coral",
  plum: "bg-plum",
  periwinkle: "bg-periwinkle",
  yellow: "bg-yellow",
};

const INK = "#212120";

export default function AudienceCard({
  audience,
  selected,
  onSelect,
}: {
  audience: Audience;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      // the card lifts under the pointer and the mark grows with it. One spring,
      // no bounce: this is a card being considered, not a thing being thrown.
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap={{ scale: 0.98 }}
      variants={{ rest: { scale: 1, y: 0 }, hover: { scale: 1.03, y: -4 } }}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br p-5 text-left ${WASH[audience.tone]} ${
        selected ? "border-teal ring-2 ring-teal" : "border-[#212120]/10"
      }`}
      style={{ color: INK }}
    >
      {/* the Hub's own mark, large and nearly gone, sitting in the corner */}
      <motion.span
        aria-hidden="true"
        variants={{ rest: { scale: 1, opacity: 0.09 }, hover: { scale: 1.06, opacity: 0.15 } }}
        transition={{ type: "spring", duration: 0.3, bounce: 0 }}
        className="pointer-events-none absolute -bottom-8 -right-8 text-[#212120]"
      >
        <BrandArrow className="h-32 w-32" />
      </motion.span>

      <span className="relative z-10 flex h-full flex-col">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#212120]/5 px-3 py-1 text-xs font-medium backdrop-blur-sm">
          <span className={`h-2 w-2 rounded-full ${DOT[audience.tone]}`} aria-hidden="true" />
          {audience.needsReview ? "Hub verified" : "Open to join"}
        </span>

        <span className="mt-4 block text-lg font-semibold">{audience.label}</span>
        <span className="mt-1 block text-sm leading-snug" style={{ color: `${INK}cc` }}>
          {audience.detail}
        </span>

        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">
          {selected ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Selected
            </>
          ) : (
            <>
              Choose this path
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                <BrandArrow className="h-3.5 w-3.5" />
              </span>
            </>
          )}
        </span>
      </span>
    </motion.button>
  );
}
