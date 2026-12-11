"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { BrandArrow } from "@/components/brand-arrow";
import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/utils";

/**
 * The main feature, centred, with the dot pattern behind it.
 *
 * This is the one thing the platform is for: saying what you need in your own words
 * and being shown who can help. It sits at the centre of the dashboard because
 * everything else on the page is a record of this having happened.
 *
 * The pattern is masked to a soft circle so it fades before it reaches the edges —
 * a dot grid running hard into a panel edge reads as a texture fault rather than as
 * a backdrop. It is decoration, so it is aria-hidden and takes no pointer events.
 */
export function MainFeature({
  eyebrow,
  title,
  hint,
  placeholder,
  cta,
  secondary,
  label,
  actions,
}: {
  eyebrow: string;
  title: string;
  hint: string;
  placeholder: string;
  cta: string;
  secondary: string;
  /** Which path this account took, shown quietly in the corner of the panel. */
  label?: string;
  /** Controls that belong to this panel rather than to a bar above it. */
  actions?: React.ReactNode;
}) {
  const [brief, setBrief] = useState("");

  return (
    <section
      aria-labelledby="main-feature-heading"
      className="relative overflow-hidden rounded-2xl border border-plum/20 bg-card"
    >
      <DotPattern
        className={cn("[mask-image:radial-gradient(460px_circle_at_center,white,transparent)]")}
      />

      {/* the account's path and the panel's own controls sit in the corner of the
          box, so the box is the whole thing and needs no bar above it */}
      {label || actions ? (
        <div className="absolute right-3 top-3 z-20 flex items-center gap-2">
          {label ? (
            <span className="rounded-full border border-plum/25 bg-card/80 px-3 py-1 text-xs font-medium text-plum">
              {label}
            </span>
          ) : null}
          {actions}
        </div>
      ) : null}

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-12 text-center">
        <span className="rounded-full bg-plum/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-plum">
          {eyebrow}
        </span>
        <h2
          id="main-feature-heading"
          className="mt-4 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl"
        >
          {title}
        </h2>
        <p className="mt-3 max-w-xl text-sm text-ink/70">{hint}</p>

        <label htmlFor="brief" className="sr-only">
          What do you need help with?
        </label>
        <textarea
          id="brief"
          rows={3}
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          placeholder={placeholder}
          className="mt-6 w-full resize-none rounded-xl border border-plum/25 bg-card px-4 py-3 text-left text-sm text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
        />

        <button
          type="button"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-action px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-action/90 sm:w-auto sm:px-8"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {cta}
        </button>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <button
            type="button"
            className="flex items-center gap-1 text-sm font-medium text-plum underline underline-offset-4"
          >
            {secondary}
            <BrandArrow />
          </button>
        </div>

        {/* What a match is, said in the one place somebody is about to start one.
            The client read "matches" on their own dashboard and could not tell what
            it meant: what comes back first is information, and the match is the
            person you end up talking to. A sentence here is cheaper than a glossary
            later, and this replaces a "Start a message" link that meant nothing to
            anyone who had not already had the process explained to them. */}
        <p className="mt-5 max-w-lg text-xs text-ink/60">
          What comes back first is information, not a match. A match is the person you end up
          talking to — the Hub makes the introduction and then stays out of it.
        </p>
      </div>
    </section>
  );
}
