"use client";

import { motion } from "framer-motion";
import { BrandArrow } from "@/components/brand-arrow";
import { BASE, DOT, WASH, WASH_INK } from "@/lib/washes";
import type { AudienceTone } from "@/lib/palette";

/**
 * One of the matches on the overview, in the shape of the gradient card: a soft
 * wash of one brand colour, a badge carrying when it is for, who it is, what it
 * amounts to, and the actions underneath.
 *
 * The cards are washed from the same four colours as the onboarding cards, in the
 * same order, so the overview looks like the screen that led to it.
 *
 * The corner shape is the Hub's own mark rather than a borrowed one, and the whole
 * card is a surface rather than a link: the actions underneath are the buttons, so
 * nothing here pretends that clicking anywhere will take you somewhere.
 */
export function MatchCard({
  title,
  when,
  summary,
  action,
  tone,
  onOpen,
}: {
  title: string;
  when: string;
  summary: string;
  action?: string;
  tone: AudienceTone;
  onOpen?: () => void;
}) {
  return (
    <motion.li
      initial="rest"
      animate="rest"
      whileHover="hover"
      variants={{ rest: { scale: 1, y: 0 }, hover: { scale: 1.015, y: -3 } }}
      transition={{ type: "spring", duration: 0.3, bounce: 0 }}
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#212120]/10 bg-gradient-to-br p-4 ${BASE[tone]} ${WASH[tone]}`}
      style={{ color: WASH_INK }}
    >
      <motion.span
        aria-hidden="true"
        variants={{ rest: { scale: 1, opacity: 0.09 }, hover: { scale: 1.06, opacity: 0.15 } }}
        transition={{ type: "spring", duration: 0.3, bounce: 0 }}
        className="pointer-events-none absolute -bottom-6 -right-6"
      >
        <BrandArrow className="h-16 w-16" />
      </motion.span>

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold">{title}</h2>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#212120]/5 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
            <span className={`h-2 w-2 rounded-full ${DOT[tone]}`} aria-hidden="true" />
            {when}
          </span>
        </div>
        <p className="mt-2 text-sm leading-snug" style={{ color: `${WASH_INK}cc` }}>
          {summary}
        </p>
      </div>

      <div className="relative z-10 mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="group inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#212120]/85 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#212120]"
        >
          Open
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            <BrandArrow className="h-3 w-3" />
          </span>
        </button>
        {action ? (
          <button
            type="button"
            className="min-h-9 rounded-lg border border-[#212120]/25 px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-[#212120]/10"
          >
            {action}
          </button>
        ) : null}
      </div>
    </motion.li>
  );
}
