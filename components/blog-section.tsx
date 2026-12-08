"use client";

import { ArrowUpRight, CalendarDays, Info } from "lucide-react";

/**
 * The blog and the other information, directly under the main feature.
 *
 * The main feature is the thing you came to do; this is what brings you back when
 * you are not mid-match — what the Hub has published, what is coming up, and the
 * short explanations of how the platform works. It sits below rather than beside,
 * because it is secondary: it should never compete with the match for attention.
 *
 * The posts are sample content. The panels are built; the writing is the Hub's.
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
  return (
    <section
      aria-labelledby="blog-heading"
      className={className ?? "mt-6"}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="blog-heading"
          className={`font-semibold tracking-tight text-plum ${compact ? "text-sm" : "text-lg"}`}
        >
          From the Hub
        </h2>
        <span className="text-xs font-medium text-ink/60">Sample content</span>
      </div>

      <ul className={`mt-4 grid gap-4 ${compact ? "grid-cols-1" : "sm:grid-cols-2"}`}>
        {posts.map((p) => (
          <li key={p.title} className="rounded-xl border border-plum/20 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-ink/60">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{p.date}</span>
              <span className="rounded-full bg-teal/10 px-2 py-0.5 font-medium text-teal">
                {p.tag}
              </span>
            </div>
            <h3 className="mt-2 text-base font-semibold text-ink">{p.title}</h3>
            <p className="mt-1.5 text-sm text-ink/75">{p.blurb}</p>
            <a
              href="#blog-heading"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-plum underline underline-offset-4"
            >
              Read it
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>

      <div className={`mt-4 grid gap-3 ${compact ? "grid-cols-1" : "sm:grid-cols-3"}`}>
        {notes.map((n) => (
          <div
            key={n.title}
            className="flex items-start gap-3 rounded-xl border border-plum/15 bg-pink/40 p-3"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-plum">
                {n.label}
              </span>
              <span className="mt-0.5 block text-sm text-ink">{n.title}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
