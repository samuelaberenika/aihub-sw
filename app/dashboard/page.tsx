"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { BrandArrow } from "@/components/brand-arrow";
import { BlogSection } from "@/components/blog-section";
import { DashboardShell } from "@/components/dashboard-shell";
import { MainFeature } from "@/components/main-feature";
import Notice from "@/components/Notice";
import { RailChooser, RailChooserTrigger } from "@/components/rail-chooser";
import { readRail, writeRail, type RailPanel } from "@/lib/dashboard-prefs";
import { audienceById, type Audience, type AudienceId } from "@/lib/palette";
import { readDraft } from "@/lib/signup-flow";

/**
 * The dashboard a person lands on after signing up.
 *
 * The main feature sits at the centre — saying what you need and being shown who can
 * help, over the dot pattern — with what has happened so far and the Hub's writing
 * beneath it. What goes in the side column is the account's own choice: any of the
 * panels can be moved there, and turning them all off leaves the page as just the
 * box with everything below it. The choice is remembered per browser.
 *
 * The wording in the panels is the client's own, taken from the wireframes, and it is
 * sample content: the panels are built and the data arrives with the back end. The
 * page says so rather than passing it off as live.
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

/**
 * The people on the Hub's own side, who the account deals with. These are the two
 * names the client gave us; the rest of the saved list stays placeholder until they
 * send the real ones.
 */
const HUB_CONTACTS = [
  { name: "Matt Fleming", place: "AI Hub South West" },
  { name: "Christina Wilkins", place: "AI Hub South West" },
];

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
      hint: "You can describe it in plain English. Nothing is sent to anyone until you choose who to talk to. The Hub makes the introduction and then stays out of it — whatever you agree is between you and them.",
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
      saved: HUB_CONTACTS,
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
      // A provider gets the same box as everybody else. Their listing is not edited
      // from here: it lives under "Manage listing" in the rail. The client's point
      // was that a provider wants to search like any other member, with the selling
      // side kept separate instead of sitting in the middle of the journey.
      eyebrow: "Find work",
      title: "Say what you would like to work on",
      hint: "You can describe it in plain English. Nothing is sent to anyone until you choose who to talk to. The Hub makes the introduction and then stays out of it — whatever you agree is between you and them.",
      placeholder:
        "e.g. I have a gap in February, and I would rather work with a manufacturer within an hour of Exeter.",
      cta: "Find work",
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
      saved: HUB_CONTACTS,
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
      hint: "You can describe it in plain English. Nothing is sent to anyone until you choose who to contact. The Hub makes the introduction and then stays out of it — whatever you agree is between you and them.",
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
      saved: HUB_CONTACTS,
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
    lead: "Simple guides",
    empty:
      "A few short, simple pieces on what AI is good at, where it goes wrong, and how to tell the difference. No jargon, and nothing being sold.",
    feature: {
      eyebrow: "Start here",
      title: "Ask the question you have been meaning to ask",
      hint: "You can describe it in plain English. Nothing is sent to anyone, and we will say if AI is not the right answer.",
      placeholder: "e.g. Is AI actually going to help me write quotes, or am I wasting my time?",
      cta: "Ask the Hub",
      secondary: "Read the guides",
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
        because: "you read the guide on getting a quote",
      },
      profilePrompt:
        "You have a light profile — just an email address. Adding what you are curious about tunes what you are shown.",
    },
  },
};

/** The Hub's writing. Examples: the panels are built, the words are theirs. */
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
    tag: "Guide",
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
    tag: "Guide",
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
  const [rail, setRail] = useState<RailPanel[]>(["saved", "recommended", "profile"]);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Read the journey details and the saved layout once the page is running.
  useEffect(() => {
    const draft = readDraft();
    setAudience(audienceById(draft.audience));
    setRail(readRail());
    setLoaded(true);
  }, []);

  const updateRail = (next: RailPanel[]) => {
    setRail(next);
    writeRail(next);
  };
  const inRail = (id: RailPanel) => rail.includes(id);
  const hasRail = rail.length > 0;

  const id: AudienceId = audience?.id ?? "business";
  const content = CONTENT[id];
  const awaitingReview = Boolean(audience?.needsReview);

  /* Each panel is built once and placed in one column or the other, so moving it
     cannot change how it looks. */

  const matchesPanel = (
    <section
      id="matches"
      aria-labelledby="matches-heading"
      className={inRail("matches") ? "" : "mt-6"}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h1
          id="matches-heading"
          className="flex items-center gap-2 text-lg font-normal tracking-tight text-plum"
        >
          <Users className="h-5 w-5 shrink-0" aria-hidden="true" />
          {content.lead}
        </h1>
        <span className="text-xs font-medium text-ink/60">Example</span>
      </div>

      <ul className="mt-4 flex flex-col gap-4">
        {content.matches.map((m) => (
          <li key={m.title} className="rounded-xl border border-plum/20 bg-card p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-sans text-base font-semibold text-ink">{m.title}</h2>
              <span className="shrink-0 rounded-full bg-periwinkle/60 px-2.5 py-1 text-xs font-medium text-ink">
                {m.when}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink/80">{m.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-9 rounded-lg border border-plum/30 px-3 py-1.5 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
              >
                Open
              </button>
              {m.action ? (
                <button
                  type="button"
                  className="min-h-9 rounded-lg border border-plum/30 px-3 py-1.5 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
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
  );

  const savedPanel = (
    <section
      id="saved"
      aria-labelledby="saved-heading"
      className="rounded-xl border border-plum/20 bg-card p-4"
    >
      <h2 id="saved-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
        <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
{content.rail.savedTitle}
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {content.rail.saved.map((s) => (
          <li key={s.name} className="flex items-center gap-3">
            <span aria-hidden="true" className="h-9 w-9 shrink-0 rounded-lg bg-periwinkle/50" />
            <span className="truncate text-sm text-ink">
              {s.name} <span className="text-ink/60">— {s.place}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );

  const recommendedPanel = (
    <section
      id="recommended"
      aria-labelledby="rec-heading"
      className="rounded-xl border border-dashed border-plum bg-card p-4"
    >
      <h2
        id="rec-heading"
        className="eyebrow flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-plum"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        AI recommended
      </h2>
      <p className="mt-3 text-sm font-semibold text-ink">{content.rail.recommendation.label}</p>
      <p className="mt-1 flex items-start gap-2 text-sm text-ink/80">
        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
        {content.rail.recommendation.title}
      </p>
      <p className="mt-2 text-sm text-ink/70">
        <span className="font-semibold text-ink">Because</span> {content.rail.recommendation.because}.
      </p>
    </section>
  );

  const profilePanel = (
    <section
      id="profile"
      aria-labelledby="profile-heading"
      className="rounded-xl border border-plum/20 bg-card p-4"
    >
      <h2 id="profile-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
        <UserCog className="h-4 w-4 shrink-0" aria-hidden="true" />
Your profile
      </h2>
      <p className="mt-2 text-sm text-ink/80">{content.rail.profilePrompt}</p>
      {awaitingReview ? (
        <p className="mt-2 text-sm text-ink/70">
          Your listing is with the Hub for review. You will be able to edit it and see the outcome
          here.
        </p>
      ) : null}
      {/* For a provider this panel is where the listing is kept, so the button goes
          to the listing form rather than to the profile: everything about keeping a
          listing current is in one place, at the side, out of the journey. */}
      <Link
        href={id === "provider" ? "/dashboard/intake" : "/dashboard/profile"}
        className="mt-3 flex min-h-10 w-full items-center justify-center gap-1 rounded-lg border border-plum/30 px-3 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
      >
        {id === "provider" ? "Update your listing" : "Add details"}
        <BrandArrow className="h-[13px] w-[13px]" />
      </Link>
    </section>
  );

  return (
    <DashboardShell activeHref="/dashboard">
      {chooserOpen ? (
        <div className="mb-4">
          <RailChooser value={rail} onChange={updateRail} />
        </div>
      ) : null}

      {loaded && !audience ? (
        <div className="mb-4">
          <Notice tone="info">
            No path has been chosen yet.{" "}
            <Link href="/choose" className="font-semibold text-plum underline">
              Choose one
            </Link>{" "}
            to see the dashboard that fits you.
          </Notice>
        </div>
      ) : null}

      <div
        className={`${
          hasRail ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]" : "flex flex-col"
        }`}
      >
        <div className="min-w-0">
          <MainFeature
            {...content.feature}
            label={audience?.label ?? "Account"}
            // the control lives in the corner of the box now that nothing sits above
            // it, so an emptied column can always be got back
            actions={
              <RailChooserTrigger
                open={chooserOpen}
                onToggle={() => setChooserOpen((o) => !o)}
              />
            }
          />
          {!inRail("matches") ? matchesPanel : null}
          {!inRail("blog") ? <BlogSection posts={POSTS} notes={NOTES} /> : null}
        </div>

        {hasRail ? (
          <aside className="flex min-w-0 flex-col gap-4">
            {inRail("matches") ? matchesPanel : null}
            {inRail("saved") ? savedPanel : null}
            {inRail("recommended") ? recommendedPanel : null}
            {inRail("profile") ? profilePanel : null}
            {inRail("blog") ? (
              <BlogSection posts={POSTS} notes={NOTES} compact className="mt-0" />
            ) : null}
          </aside>
        ) : null}
      </div>
    </DashboardShell>
  );
}
