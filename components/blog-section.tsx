"use client";

import { CalendarClock, CalendarDays, Info, Newspaper, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { BrandArrow } from "@/components/brand-arrow";
import { BASE, DOT, TONE_ORDER, WASH } from "@/lib/washes";
import type { AudienceTone } from "@/lib/palette";

/**
 * The blog and the other information, directly under the main feature.
 *
 * The main feature is the thing you came to do; this is what brings you back when
 * you are not mid-match, what the Hub has published, what is coming up, and the
 * short explanations of how the platform works. It sits below rather than beside,
 * because it is secondary: it should never compete with the match for attention.
 *
 * The posts are examples. The panels are built; the writing is the Hub's.
 */
type Post = { title: string; date: string; tag: string; blurb: string; for?: AudienceTone[] };
type Note = { label: string; title: string };

export function BlogSection({
  posts,
  notes,
  compact = false,
  className,
}: {
  posts: Post[];
  notes: Note[];
  /** One column and smaller type, for when this sits in the side column. */
  compact?: boolean;
  className?: string;
}) {
  /*
   * Each note gets the mark of what it is, a date, a thing to read, a rule the Hub
   * keeps, rather than three information marks in a row, which is what three of the
   * same icon amounts to saying nothing three times.
   */
  const noteIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    "Coming up": CalendarClock,
    "How it works": Info,
    "Your account": ShieldCheck,
  };

  return (
    <section
      aria-labelledby="blog-heading"
      className={className ?? "mt-6"}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="blog-heading"
          className={`flex items-center gap-2 font-normal tracking-tight text-plum ${compact ? "text-sm" : "text-2xl"}`}
        >
          {/* The newspaper reads as "there is a blog here" at a glance, which a
              document icon never did. */}
          <Newspaper className={compact ? "h-4 w-4 shrink-0" : "h-6 w-6 shrink-0"} aria-hidden="true" />
          Hub Blog
        </h2>
        <span className="text-xs font-medium text-ink/60">Example</span>
      </div>

      <ul className={`mt-4 grid gap-4 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
        {posts.map((p) => (
          <li
            key={p.title}
            className="overflow-hidden rounded-2xl border border-plum/20 bg-card shadow-sm"
          >
            {/* The band where a photograph would go. The Hub has no stock imagery and
                a borrowed photo of strangers would be somebody else's picture on
                their page, so the band is the post's own wash with its mark on it:
                the same four colours the rest of the interface is washed from. */}
            <div
              className={`relative flex h-14 items-center justify-between bg-gradient-to-br px-4 ${BASE[(p.for?.[0] ?? TONE_ORDER[posts.indexOf(p) % TONE_ORDER.length])]} ${WASH[(p.for?.[0] ?? TONE_ORDER[posts.indexOf(p) % TONE_ORDER.length])]}`}
            >
              <span
                className="inline-flex items-center gap-2 rounded-full bg-[#212120]/5 px-3 py-1 text-xs font-medium text-[#212120] backdrop-blur-sm"
              >
                <span className="h-2 w-2 rounded-full bg-[#212120]/60" aria-hidden="true" />
                {p.tag}
              </span>
              <span className="text-[#212120] opacity-25" aria-hidden="true">
                <BrandArrow className="h-9 w-9" />
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 text-xs text-ink/60">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{p.date}</span>
              </div>
              <h3 className="mt-1.5 font-sans text-base font-semibold text-ink">{p.title}</h3>
              <p className="mt-1.5 text-sm text-ink/75">{p.blurb}</p>

              {/* Who the post is for, as the audience colours rather than faces: the
                  Hub has no member photographs at this stage, and a row of invented
                  portraits would be a lie dressed as a social proof. */}
              <div className="mt-3 flex items-center">
                {(p.for ?? TONE_ORDER.slice(0, 3)).slice(0, 3).map((tone, i) => (
                  <motion.span
                    key={tone}
                    whileHover={{ scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 250, bounce: 0 }}
                    className={`${i === 0 ? "" : "-ml-2"} h-7 w-7 shrink-0 rounded-full outline outline-2 outline-card ${DOT[tone]}`}
                    title={tone}
                  />
                ))}
                {(p.for?.length ?? 3) > 3 ? (
                  <span className="-ml-2 flex h-7 w-7 items-center justify-center rounded-full bg-plum/10 text-xs font-medium text-plum outline outline-2 outline-card">
                    +{(p.for?.length ?? 3) - 3}
                  </span>
                ) : null}
                <a
                  href="#blog-heading"
                  className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-plum underline underline-offset-4"
                >
                  Read it
                  <BrandArrow />
                </a>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/*
       * Three short notes as plain items on a rule, rather than three tinted boxes.
       * They are fixed words, and a border drawn around fixed words is decoration,
       * the card is kept for the posts above, which each lead somewhere.
       */}
      <div
        className={`mt-5 grid gap-x-6 gap-y-3 border-t border-plum/15 pt-4 ${
          compact ? "grid-cols-1" : "sm:grid-cols-3"
        }`}
      >
        {notes.map((n) => {
          const NoteIcon = noteIcons[n.label] ?? Info;
          return (
          <div key={n.title} className="flex items-start gap-2">
            <NoteIcon className="mt-0.5 h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-plum">
                {n.label}
              </span>
              <span className="mt-0.5 block text-sm text-ink">{n.title}</span>
            </span>
          </div>
          );
        })}
      </div>
    </section>
  );
}
