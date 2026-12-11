"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  ClipboardList,
  FileText,
  Info,
  ListChecks,
  LockOpen,
  Send,
} from "lucide-react";
import { INTAKE, outcomeFor, type IntakeField } from "@/lib/intake";
import { audienceById, type AudienceId } from "@/lib/palette";
import { readDraft } from "@/lib/signup-flow";
import { cn } from "@/lib/utils";

/**
 * The form each kind of member fills in.
 *
 * The questions here are the Hub's own, taken from the questionnaire they returned on
 * 9 December, where they set out a different intake for each member type and said
 * what each question was for. Both the reasoning and the pass rule are shown — the
 * reasoning as the hint under the question, the rule as the small print — so that a
 * member can see why they are being asked rather than just being asked.
 *
 * Two parts of their answer are visible in how this behaves:
 *
 *  - The outcome is green or amber, never red. Red, in their scheme, comes from a
 *    registry check, a sanctions match or a prohibited category: things a form cannot
 *    decide. The panel says so rather than pretending to a judgement it cannot make.
 *  - What a member cannot do until the form is done is spelled out against the
 *    outcome, because their Q9 answer is explicit that free members are not held up
 *    for company checks — only the parts that need a verified business are.
 *
 * Answers are kept in this browser. Nothing is submitted, and the panel says that
 * too: the Hub's review of a real application is not built yet.
 */

const KEY = "aihub.intake";

type Answers = Record<string, string | boolean | string[]>;

function readAnswers(): Answers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Answers) : {};
  } catch {
    return {};
  }
}

export function ListingForm() {
  const [id, setId] = useState<AudienceId>("provider");
  const [answers, setAnswers] = useState<Answers>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const draft = readDraft();
    // the draft may hold a path we no longer know about, so fall back rather than crash
    setId(audienceById(draft.audience)?.id ?? "provider");
    setAnswers(readAnswers());
    setLoaded(true);
  }, []);

  const form = INTAKE[id];
  const outcome = useMemo(() => outcomeFor(id, answers), [id, answers]);
  const done = Object.values(answers).filter((v) => String(v).trim()).length;
  const total = form.sections.flatMap((s) => s.fields).length;

  const set = (field: IntakeField, value: string | boolean | string[]) => {
    setAnswers((current) => {
      const next = { ...current, [field.id]: value };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // private browsing can refuse to write; the form still works for this visit
      }
      return next;
    });
    setSaved(null);
  };

  const field =
    "mt-1.5 w-full rounded-lg border border-plum/25 bg-card px-3 py-2 text-sm text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";
  const hint = "mt-1 block text-xs text-ink/60";

  const render = (f: IntakeField) => {
    const value = answers[f.id];
    const missing = f.required && !String(value ?? "").trim();

    return (
      <div key={f.id} className="border-t border-plum/10 pt-4 first:border-0 first:pt-0">
        <label id={`${f.id}-label`} htmlFor={f.id} className="block text-sm font-medium text-ink">
          {f.label}
          {f.required ? (
            <span className="ml-1 text-coral" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="ml-1 text-xs font-normal text-ink/50">optional</span>
          )}
        </label>
        <span className={hint}>{f.why}</span>

        {f.type === "longtext" ? (
          <textarea
            id={f.id}
            rows={3}
            value={String(value ?? "")}
            onChange={(e) => set(f, e.target.value)}
            className={`${field} resize-y`}
          />
        ) : f.type === "select" ? (
          <select
            id={f.id}
            value={String(value ?? "")}
            onChange={(e) => set(f, e.target.value)}
            className={field}
          >
            <option value="">Choose one…</option>
            {(f.options ?? []).map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        ) : f.type === "checkboxes" ? (
          <>
            <span
              id={f.id}
              role="group"
              aria-labelledby={`${f.id}-label`}
              className="mt-2 grid gap-2 sm:grid-cols-2"
            >
              {(f.options ?? []).map((option) => {
                const chosen = Array.isArray(value) && value.includes(option);
                return (
                  <label
                    key={option}
                    className={cn(
                      "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                      chosen
                        ? "border-plum/60 bg-plum/10 text-ink"
                        : "border-plum/20 bg-card text-ink/80 hover:border-plum/40",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={chosen}
                      onChange={(e) => {
                        const current = Array.isArray(value) ? value : [];
                        set(
                          f,
                          e.target.checked
                            ? [...current, option]
                            : current.filter((v) => v !== option),
                        );
                      }}
                      className="h-4 w-4 shrink-0 accent-plum"
                    />
                    {option}
                  </label>
                );
              })}
            </span>
            {/* The tags the ticks have made, shown back to the member. The client's
                point was that these are not just questions — they are how somebody
                says what they want to see, so the result is visible immediately. */}
            {Array.isArray(value) && value.length > 0 ? (
              <span className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-ink/50">Tags:</span>
                {value.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-teal/40 bg-teal/10 px-2 py-0.5 text-xs font-medium text-ink/80"
                  >
                    {tag}
                  </span>
                ))}
              </span>
            ) : null}
          </>
        ) : f.type === "checkbox" ? (
          <span className="mt-2 flex items-start gap-2">
            <input
              id={f.id}
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => set(f, e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-plum"
            />
            <span className="text-xs text-ink/60">
              Ticking this is one of the things the Hub checks before publishing.
            </span>
          </span>
        ) : (
          <input
            id={f.id}
            type={f.type}
            value={String(value ?? "")}
            onChange={(e) => set(f, e.target.value)}
            className={field}
          />
        )}

        {f.rule ? (
          <span className="mt-1 flex items-start gap-1.5 text-xs text-teal">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            What the Hub checks: {f.rule}
          </span>
        ) : null}

        {missing ? (
          <span className="mt-1 block text-xs text-ink/50">
            The Hub asks for this before publishing.
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <section id="listing" aria-labelledby="listing-heading">
      {/*
       * The Hub's questions live on the profile rather than on a page of their own.
       * They are part of what somebody tells the Hub about themselves, and a
       * separate screen made it look like an errand — particularly for a provider,
       * where the same form is the listing.
       */}
      <h2
        id="listing-heading"
        className="text-sm flex items-center gap-2 font-sans font-semibold text-ink"
      >
        <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
        {form.title}
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-ink/70">{form.intro}</p>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* the form itself */}
        <form
          className="rounded-xl border border-plum/20 bg-card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            setSaved(
              outcome.level === "green"
                ? "Saved. Everything the Hub asks for is here — sending it for review is not wired up yet."
                : `Saved. ${outcome.missing.length} question${outcome.missing.length === 1 ? "" : "s"} still to answer before the Hub can publish this.`,
            );
          }}
        >
          {form.sections.map((section) => (
            <fieldset key={section.title} className="mb-6 last:mb-0">
              <legend className="text-xs font-semibold uppercase tracking-wide text-plum/80">
                {section.title}
              </legend>
              <div className="mt-3 flex flex-col gap-5">{section.fields.map(render)}</div>
            </fieldset>
          ))}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-plum/15 pt-4">
            <button
              type="submit"
              className="flex min-h-10 items-center gap-2 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 active:scale-[0.96] motion-reduce:transition-none"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Save my answers
            </button>
            {saved ? (
              <span
                role="status"
                aria-live="polite"
                className="flex items-center gap-1.5 text-sm font-medium text-ink/70"
              >
                {outcome.level === "green" ? (
                  <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-coral" aria-hidden="true" />
                )}
                {saved}
              </span>
            ) : (
              <span className="text-xs text-ink/60">
                {loaded ? `${done} of ${total} answered` : null}
              </span>
            )}
          </div>
        </form>

        {/* the outcome, and what it decides */}
        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-6">
          <section
            aria-live="polite"
            className={cn(
              "rounded-xl border p-5",
              outcome.level === "green"
                ? "border-teal/40 bg-teal/10"
                : "border-coral/40 bg-coral/10",
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/60">
              Where this stands
            </p>
            <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-ink">
              {outcome.level === "green" ? (
                <>
                  <Check className="h-5 w-5 text-teal" aria-hidden="true" />
                  Ready to publish
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-coral" aria-hidden="true" />
                  Held in draft
                </>
              )}
            </p>
            <p className="mt-2 text-sm text-ink/75">
              {outcome.level === "green"
                ? form.published
                : `${outcome.missing.length} question${outcome.missing.length === 1 ? "" : "s"} still to answer. The Hub would come back to you within three working days.`}
            </p>

            {outcome.level === "green" ? (
              <p className="mt-3 flex items-start gap-2 text-xs text-ink/70">
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                The registry, sanctions and category checks are the Hub&apos;s to run, not the
                form&apos;s — this says the answers are complete, not that they are verified.
              </p>
            ) : null}
          </section>

          {/*
           * Plain prose, not cards.
           *
           * Both of these read the same way every time, so neither needs the raised
           * surface that marks the parts which change: the outcome above, and the form
           * beside them. A hairline separates them and does the whole job. Reserve the
           * card for things somebody can act on or that will differ on the next visit.
           */}
          <div className="border-t border-plum/15 pt-5">
            <h2 className="text-sm flex items-center gap-2 font-normal text-ink"><LockOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
What this unlocks</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {form.limited.map((line) => (
                <li key={line} className="flex items-start gap-2 text-sm text-ink/75">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral"
                  />
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink/60">
              A business that signs up free is never held up for company checks — reading is
              open from the start. Only the parts that need a verified business wait.
            </p>
          </div>

          <div className="border-t border-plum/15 pt-5">
            <h2 className="text-sm flex items-center gap-2 font-normal text-ink"><ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
Three outcomes, not two</h2>
            <ul className="mt-2 flex flex-col gap-2 text-sm text-ink/75">
              <li>
                <span className="font-medium text-teal">Green</span> — everything complete, the
                Hub&apos;s checks pass: published automatically, and the team is told.
              </li>
              <li>
                <span className="font-medium text-coral">Amber</span> — one non-critical thing
                missing or inconsistent: a limited profile, a request to fix it, and a person
                within three working days.
              </li>
              <li>
                <span className="font-medium text-ink">Red</span> — a failed check or a
                prohibited offer: refused with a reason and a route to appeal.
              </li>
            </ul>
            <p className="mt-2 text-xs text-ink/60">
              Only green and amber can come out of a form. Red comes from a check the Hub runs,
              which is why this page never shows it.
            </p>
          </div>

          <p className="text-xs text-ink/60">
            Not the right set of questions?{" "}
            <Link href="/choose" className="font-medium text-plum underline">
              Change your path
            </Link>{" "}
            and this form changes with it.
          </p>
        </aside>
      </div>
    </section>
  );
}
