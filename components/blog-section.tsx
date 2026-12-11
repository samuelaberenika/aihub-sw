"use client";

import { CalendarClock, CalendarDays, Info, Newspaper, ShieldCheck } from "lucide-react";
import { BrandArrow } from "@/components/brand-arrow";

/**
 * The blog and the other information, directly under the main feature.
 *
 * The main feature is the thing you came to do; this is what brings you back when
 * you are not mid-match — what the Hub has published, what is coming up, and the
 * short explanations of how the platform works. It sits below rather than beside,
 * because it is secondary: it should never compete with the match for attention.
 *
 * The posts are examples. The panels are built; the writing is the Hub's.
 */
type Post = { title: string; date: string; tag: string; blurb: string };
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
   * Each note gets the mark of what it is — a date, a thing to read, a rule the Hub
   * keeps — rather than three information marks in a row, which is what three of the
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
          className={`flex items-center gap-2 font-normal tracking-tight text-plum ${compact ? "text-sm" : "text-lg"}`}
        >
          {/* The newspaper reads as "there is a blog here" at a glance, which a
              document icon never did. */}
          <Newspaper className="h-4 w-4 shrink-0" aria-hidden="true" />
          Hub Blog
        </h2>
        <span className="text-xs font-medium text-ink/60">Example</span>
      </div>

      <ul className={`mt-4 grid gap-4 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
        {posts.map((p) => (
          <li key={p.title} className="rounded-xl border border-plum/20 bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-ink/60">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{p.date}</span>
              <span className="rounded-full bg-teal/10 px-2 py-0.5 font-medium text-teal">
                {p.tag}
              </span>
            </div>
            <h3 className="mt-2 font-sans text-base font-semibold text-ink">{p.title}</h3>
            <p className="mt-1.5 text-sm text-ink/75">{p.blurb}</p>
            <a
              href="#blog-heading"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-plum underline underline-offset-4"
            >
              Read it
              <BrandArrow />
            </a>
          </li>
        ))}
      </ul>

      {/*
       * Three short notes as plain items on a rule, rather than three tinted boxes.
       * They are fixed words, and a border drawn around fixed words is decoration —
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
