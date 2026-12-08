"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, ChevronRight, Sparkles } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { BlogSection } from "@/components/blog-section";
import { MainFeature } from "@/components/main-feature";
import Notice from "@/components/Notice";
import { audienceById, type Audience, type AudienceId } from "@/lib/palette";
import { readDraft } from "@/lib/signup-flow";

/**
 * The dashboard a person lands on after signing up.
 *
 * The shape is: the main feature at the centre — saying what you need and being
 * shown who can help, over the dot pattern — then what has happened so far, then
 * the Hub's writing and the other information underneath. To the side sits what you
 * have kept, the one recommendation with its reason, and how complete your profile
 * is. The sidebar carries the same names as the page, so the menu and the page
 * cannot disagree.
 *
 * The wording in the panels is the client's own, taken from the wireframes, and it
 * is sample content: the panels are built and the data arrives with the back end.
 * The page says so rather than passing it off as live.
 */

type Match = { title: string; when: string; summary: string; action?: string };

type Feature = {
  eyebrow: string;
  title: string;
  hint: string;
  placeholder: string;
  cta: string;
  secondary: string;
};

type Rail = {
  savedTitle: string;
  saved: { name: string; place: string }[];
  recommendation: { label: string; title: string; because: string };
  profilePrompt: string;
};

const CONTENT: Record<
  AudienceId,
  { lead: string; empty: string; feature: Feature; matches: Match[]; rail: Rail }
> = {
  business: {
    lead: "Your matches",
    empty:
      "A match is one request you made, with what it turned up. Everything you start above appears here, with what has happened since.",
    feature: {
      eyebrow: "Start a match",
      title: "Describe the problem in your own words",
      hint: "Plain English is fine. The more you tell us — what you have tried, what the deadline is, who it is for — the better the shortlist.",
      placeholder:
        "e.g. We need someone to get our product data in order before the busy season, and nobody here has done it before.",
      cta: "Find someone",
      secondary: "Browse the directory instead",
    },
    matches: [
      {
        title: "Quotes and follow-up",
        when: "2 weeks ago",
        summary:
          "3 providers, 2 contacted. Dan Rowe replied on 12 Nov; Priscilla Nwosu has not replied yet.",
        action: "Ask for the enquiry to be resent",
      },
      {
        title: "Training the team on AI",
        when: "last week",
        summary: "5 providers, nobody contacted yet.",
      },
    ],
    rail: {
      savedTitle: "Saved providers",
      saved: [
        { name: "Dan Rowe", place: "Exeter" },
        { name: "Tom Bellamy", place: "remote" },
      ],
      recommendation: {
        label: "Worth a look",
        title: "“Quotes without the evenings” workshop · 4 Dec",
        because: "you asked about quoting and two firms like yours are going",
      },
      profilePrompt:
        "Business name, sector and location are not filled in yet. Adding your problem history improves the matches.",
    },
  },
  provider: {
    lead: "Your enquiries",
    empty:
      "An enquiry is a business the Hub matched with you. It reaches you through the Hub, so your address is never handed out, and you see what they asked before you reply.",
    feature: {
      eyebrow: "Your listing",
      title: "Tell us what you are good at",
      hint: "The clearer your listing, the better the matches you are shown. Describe the work you want, not every job you have ever done.",
      placeholder:
        "e.g. I help small manufacturers get their data into shape, usually two to six weeks of work.",
      cta: "Update your listing",
      secondary: "See who is looking",
    },
    matches: [
      {
        title: "Quotes and follow-up",
        when: "2 weeks ago",
        summary:
          "You were shortlisted for a manufacturing business in Exeter, and shown to two others.",
        action: "See who else was shortlisted",
      },
      {
        title: "Training the team on AI",
        when: "last week",
        summary: "Listed but not sent this one — the brief asked for classroom experience.",
      },
    ],
    rail: {
      savedTitle: "Businesses you kept",
      saved: [
        { name: "Harbour Print", place: "Plymouth" },
        { name: "Tamar Joinery", place: "Tavistock" },
      ],
      recommendation: {
        label: "Worth a look",
        title: "“Getting started with AI” · 11 Dec",
        because: "three of your enquiries this month were about getting started",
      },
      profilePrompt:
        "Adding two references and the sectors you work in now means your listing can go live as soon as the Hub's review clears.",
    },
  },
  education: {
    lead: "Placements and projects",
    empty:
      "Everything you start above appears here, each one with who has replied and what happens next.",
    feature: {
      eyebrow: "Start a project",
      title: "Say what your students need",
      hint: "A speaker, a placement, a live brief — describe it the way you would say it to a colleague, and we will find people who have done it before.",
      placeholder:
        "e.g. We want someone to talk to Year 12 about what AI does in a real workplace, in March.",
      cta: "Find a partner",
      secondary: "Browse providers",
    },
    matches: [
      {
        title: "Industry speaker for March",
        when: "10 days ago",
        summary: "4 providers, 1 confirmed. Two asked for the date first.",
      },
      {
        title: "Work experience placements",
        when: "3 weeks ago",
        summary: "6 providers, 3 replied. Nobody has agreed a start date yet.",
        action: "Chase the three who replied",
      },
    ],
    rail: {
      savedTitle: "Providers you kept",
      saved: [
        { name: "Priya Raman", place: "Bristol" },
        { name: "Tom Bellamy", place: "remote" },
      ],
      recommendation: {
        label: "Worth a look",
        title: "“AI in the classroom, honestly” · 8 Dec",
        because: "you asked for speakers who can talk to students without the hype",
      },
      profilePrompt:
        "Add your institution, the age groups you teach and the subjects you want covered. Better briefs make better matches.",
    },
  },
  curious: {
    lead: "Explainers for you",
    empty:
      "A few short, plain-English pieces on what AI is good at, where it goes wrong, and how to tell the difference. No jargon, and nothing being sold.",
    feature: {
      eyebrow: "Start here",
      title: "Ask the question you have been meaning to ask",
      hint: "There is no such thing as a silly one. If you are not sure whether AI is the right answer to your problem, say so — that is a useful thing to know.",
      placeholder: "e.g. Is AI actually going to help me write quotes, or am I wasting my time?",
      cta: "Ask the Hub",
      secondary: "Read the explainers",
    },
    matches: [
      {
        title: "What a language model actually does",
        when: "Start here",
        summary:
          "Six minutes, no maths, and the one thing it cannot do that people assume it can.",
      },
      {
        title: "When to ask a person instead",
        when: "Then this",
        summary: "Four questions worth asking before you trust an answer from a machine.",
      },
    ],
    rail: {
      savedTitle: "Saved",
      saved: [
        { name: "What a match is", place: "2 min" },
        { name: "How the Hub checks people", place: "3 min" },
      ],
      recommendation: {
        label: "Worth a look",
        title: "“Quotes without the evenings” workshop · 4 Dec",
        because: "you read the explainer on getting a quote",
      },
      profilePrompt:
        "You have a light profile — just an email address. Adding what you are curious about tunes what you are shown.",
    },
  },
};

/** Section names for the sidebar, in the order the panels appear on the page. */
const SECTIONS: Record<AudienceId, string[]> = {
  business: ["Your matches", "Saved providers", "Recommended", "Your profile", "From the Hub"],
  provider: [
    "Your enquiries",
    "Businesses you kept",
    "Recommended",
    "Your profile",
    "From the Hub",
  ],
  education: [
    "Placements and projects",
    "Providers you kept",
    "Recommended",
    "Your profile",
    "From the Hub",
  ],
  curious: ["Explainers for you", "Saved", "Recommended", "Your profile", "From the Hub"],
};

/** The Hub's writing. Sample content: the panels are built, the words are theirs. */
const POSTS = [
  {
    title: "What the Hub means by “verified”",
    date: "24 Nov",
    tag: "How we work",
    blurb: "The three checks behind the badge, and what to do if a profile looks wrong.",
  },
  {
    title: "Does a match need to be local?",
    date: "18 Nov",
    tag: "Explainers",
    blurb: "Why distance matters less than people expect for most AI work — and when it really does.",
  },
  {
    title: "Harbour Print found a data person, then a workshop",
    date: "11 Nov",
    tag: "Case study",
    blurb: "One member's two matches, and what they would do differently next time.",
  },
  {
    title: "The plain-English AI glossary",
    date: "4 Nov",
    tag: "Explainers",
    blurb: "Fourteen words you will keep hearing, in the order you will hear them.",
  },
];

const NOTES = [
  { label: "Coming up", title: "“Quotes without the evenings” workshop · 4 Dec" },
  { label: "How it works", title: "What a match is, in two minutes" },
  { label: "Your account", title: "How the Hub checks providers before they appear" },
];

export default function DashboardPage() {
  const [audience, setAudience] = useState<Audience | undefined>(undefined);
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Read the journey details once the page is running in the browser.
  useEffect(() => {
    const draft = readDraft();
    setAudience(audienceById(draft.audience));
    setEmail(draft.email ?? null);
    setLoaded(true);
  }, []);

  const id: AudienceId = audience?.id ?? "business";
  const content = CONTENT[id];
  const name = email ? email.split("@")[0] : "Your account";
  const awaitingReview = Boolean(audience?.needsReview);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#f7eef4] md:flex-row">
      <AppSidebar
        open={open}
        setOpen={setOpen}
        sections={SECTIONS[id]}
        name={name}
        detail={audience?.label ?? "Account"}
      />

      <main className="flex h-full flex-1 flex-col overflow-y-auto">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-plum/15 px-6 py-4">
          <p className="text-sm text-ink/70">
            {loaded && email ? `Signed in as ${email}` : "Your Hub account"}
          </p>
          <div className="flex items-center gap-2">
            {awaitingReview ? (
              <span className="rounded-full bg-yellow/70 px-3 py-1 text-xs font-semibold text-ink">
                With the Hub for review
              </span>
            ) : null}
            <span className="rounded-full border border-plum/25 px-3 py-1 text-xs font-medium text-plum">
              {audience?.label ?? "Account"}
            </span>
            <Link
              href="/login"
              className="rounded-full border border-plum/25 px-3 py-1 text-xs font-medium text-plum transition-colors hover:bg-plum hover:text-white"
            >
              Sign out
            </Link>
          </div>
        </header>

        <div className="grid flex-1 gap-6 p-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            {/* the main feature, centred, over the dot pattern */}
            <MainFeature {...content.feature} />

            {/* what has happened so far */}
            <section id="matches" aria-labelledby="matches-heading" className="mt-6">
              <div className="flex items-baseline justify-between gap-3">
                <h1
                  id="matches-heading"
                  className="text-lg font-semibold tracking-tight text-plum"
                >
                  {content.lead}
                </h1>
                <span className="text-xs font-medium text-ink/60">Sample content</span>
              </div>

              {loaded && !audience ? (
                <div className="mt-4">
                  <Notice tone="info">
                    No path has been chosen yet.{" "}
                    <Link href="/choose" className="font-semibold text-plum underline">
                      Choose one
                    </Link>{" "}
                    to see the dashboard that fits you.
                  </Notice>
                </div>
              ) : null}

              <ul className="mt-4 flex flex-col gap-4">
                {content.matches.map((m) => (
                  <li
                    key={m.title}
                    className="rounded-xl border border-plum/20 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-base font-semibold text-ink">{m.title}</h2>
                      <span className="shrink-0 rounded-full bg-periwinkle/60 px-2.5 py-1 text-xs font-medium text-ink">
                        {m.when}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-ink/80">{m.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-plum/30 px-3 py-1.5 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
                      >
                        Open
                      </button>
                      {m.action ? (
                        <button
                          type="button"
                          className="rounded-lg border border-plum/30 px-3 py-1.5 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
                        >
                          {m.action}
                        </button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>

              {/* the empty state a brand-new account needs */}
              {loaded ? (
                <p className="mt-4 rounded-xl border border-dashed border-plum/30 p-4 text-sm text-ink/70">
                  {content.empty}
                </p>
              ) : null}
            </section>

            {/* the blog and the other information, underneath */}
            <BlogSection posts={POSTS} notes={NOTES} />
          </div>

          <aside className="flex min-w-0 flex-col gap-4">
            <section
              id="saved"
              aria-labelledby="saved-heading"
              className="rounded-xl border border-plum/20 bg-white p-4"
            >
              <h2 id="saved-heading" className="text-sm font-semibold text-ink">
                {content.rail.savedTitle}
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {content.rail.saved.map((s) => (
                  <li key={s.name} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="h-9 w-9 shrink-0 rounded-lg bg-periwinkle/50"
                    />
                    <span className="truncate text-sm text-ink">
                      {s.name} <span className="text-ink/60">— {s.place}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              id="recommended"
              aria-labelledby="rec-heading"
              className="rounded-xl border border-dashed border-plum bg-white p-4"
            >
              <h2
                id="rec-heading"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-plum"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                AI recommended
              </h2>
              <p className="mt-3 text-sm font-semibold text-ink">
                {content.rail.recommendation.label}
              </p>
              <p className="mt-1 flex items-start gap-2 text-sm text-ink/80">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                {content.rail.recommendation.title}
              </p>
              <p className="mt-2 text-sm text-ink/70">
                <span className="font-semibold text-ink">Because</span>{" "}
                {content.rail.recommendation.because}.
              </p>
            </section>

            <section
              id="profile"
              aria-labelledby="profile-heading"
              className="rounded-xl border border-plum/20 bg-white p-4"
            >
              <h2 id="profile-heading" className="text-sm font-semibold text-ink">
                Your profile
              </h2>
              <p className="mt-2 text-sm text-ink/80">{content.rail.profilePrompt}</p>
              {awaitingReview ? (
                <p className="mt-2 text-sm text-ink/70">
                  Your listing is with the Hub for review. You will be able to edit it and see the
                  outcome here.
                </p>
              ) : null}
              <button
                type="button"
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border border-plum/30 px-3 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
              >
                Add details
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </section>

            <p className="text-center text-sm text-ink/70">
              <Link href="/" className="font-semibold text-plum underline">
                Back to the site
              </Link>
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
