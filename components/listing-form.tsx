"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, ClipboardList, Info, Paperclip, Send } from "lucide-react";
import { DATA_NOTE, INTAKE, outcomeFor, type IntakeField } from "@/lib/intake";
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
  const [saved, setSaved] = useState(false);
  const [attempted, setAttempted] = useState(false);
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
    setSaved(false);
  };

  const field =
    "mt-1.5 w-full rounded-lg border border-plum/25 bg-card px-3 py-2 text-sm text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";
  const hint = "mt-1 block text-xs text-ink/60";

  const render = (f: IntakeField) => {
    const value = answers[f.id];
    const attached = Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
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
        ) : f.type === "file" ? (
          <>
            <input
              id={f.id}
              type="file"
              accept={f.accept}
              multiple={f.multiple}
              onChange={(e) => {
                const names = Array.from(e.target.files ?? []).map((file) => file.name);
                set(f, f.multiple ? names : (names[0] ?? ""));
              }}
              className="mt-1.5 w-full cursor-pointer rounded-lg border border-plum/25 bg-card px-3 py-2 text-sm text-ink file:mr-3 file:rounded-md file:border-0 file:bg-plum/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-plum"
            />
            {/* Named back, so it is clear what is attached. The names are held in the
                browser until the listing is submitted; the files themselves upload
                then, which is where the storage bucket comes in. */}
            {attached.length > 0 ? (
              <span className="mt-1.5 flex flex-col gap-1">
                {attached.map((name) => (
                  <span key={name} className="flex items-center gap-1.5 text-xs text-ink/70">
                    <Paperclip className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {name}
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

        {/*
         * What is wrong, said under the answer it is wrong about, and only once the
         * form has been sent. There used to be a panel beside the form explaining the
         * outcomes and listing what was missing: nobody reads a panel about errors
         * while the error is three fields up the page. The mark goes where the problem
         * is, and it stays quiet until it is asked for.
         */}
        {attempted && missing ? (
          <span className="mt-1 flex items-center gap-1.5 text-xs font-medium text-coral">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {f.rule ?? "Needs an answer."}
          </span>
        ) : null}
      </div>
    );
  };

  return (
    <section id="listing" aria-labelledby="listing-heading">
      <h2
        id="listing-heading"
        className="text-sm flex items-center gap-2 font-sans font-semibold text-ink"
      >
        <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
        {form.title}
      </h2>

      <form
        className="mt-4 rounded-xl border border-plum/20 bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setAttempted(true);
          setSaved(true);
          window.setTimeout(() => setSaved(false), 3000);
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

        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-ink/55">{DATA_NOTE}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-plum/15 pt-4">
          <button
            type="submit"
            className="flex min-h-10 items-center gap-2 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 active:scale-[0.96] motion-reduce:transition-none"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Save my answers
          </button>

          {/* One short line on the row the action was taken, saying what is left. It
              reads as a status until the form is sent and as a problem afterwards, so
              it is not a telling-off before anybody has typed anything. */}
          <span role="status" aria-live="polite" className="flex items-center gap-1.5 text-sm text-ink/70">
            {saved ? (
              <>
                <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                Saved
              </>
            ) : outcome.level === "green" ? (
              <>
                <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                Everything answered
              </>
            ) : attempted ? (
              <>
                <AlertCircle className="h-4 w-4 text-coral" aria-hidden="true" />
                {outcome.missing.length} still to answer
              </>
            ) : (
              <>
                <Info className="h-4 w-4 text-ink/50" aria-hidden="true" />
                {outcome.missing.length} still to answer
              </>
            )}
          </span>

          <p className="text-xs text-ink/60">
            Not the right set of questions?{" "}
            <Link href="/choose" className="font-medium text-plum underline">
              Change your path
            </Link>{" "}
            and this form changes with it.
          </p>
        </div>
      </form>
    </section>
  );
}
