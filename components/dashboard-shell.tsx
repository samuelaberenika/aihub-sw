"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { readAvatar, readProfile } from "@/lib/dashboard-prefs";
import { audienceById, type Audience, type AudienceId } from "@/lib/palette";
import { readDraft } from "@/lib/signup-flow";

/**
 * The frame every account page sits in: the sidebar, and the strip along the top
 * that says who is signed in and which path they chose.
 *
 * One component so the three pages cannot drift apart. It reads the account from
 * the browser on mount — the signed-up email, the path chosen, the profile name and
 * picture — because none of it exists on the server yet.
 */
const SECTIONS: Record<AudienceId, string[]> = {
  business: ["Your matches", "Saved providers", "Recommended", "Your profile", "From the Hub"],
  provider: ["Your enquiries", "Businesses you kept", "Recommended", "Your profile", "From the Hub"],
  education: [
    "Placements and projects",
    "Providers you kept",
    "Recommended",
    "Your profile",
    "From the Hub",
  ],
  curious: ["Explainers for you", "Saved", "Recommended", "Your profile", "From the Hub"],
};

export function DashboardShell({
  activeHref,
  children,
}: {
  activeHref: string;
  children: React.ReactNode;
}) {
  const [audience, setAudience] = useState<Audience | undefined>(undefined);
  const [email, setEmail] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const draft = readDraft();
    setAudience(audienceById(draft.audience));
    setEmail(draft.email ?? null);
    setAvatar(readAvatar());
    setProfileName(readProfile().displayName);
    setLoaded(true);
  }, []);

  const id: AudienceId = audience?.id ?? "business";
  const name = profileName || (email ? email.split("@")[0] : "Your account");
  const awaitingReview = Boolean(audience?.needsReview);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#f7eef4] md:flex-row">
      <AppSidebar
        open={open}
        setOpen={setOpen}
        sections={SECTIONS[id]}
        name={name}
        detail={audience?.label ?? "Account"}
        avatar={avatar}
        activeHref={activeHref}
      />

      <main className="flex h-full flex-1 flex-col overflow-y-auto">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-plum/15 px-6 py-4">
          {/* the Hub's lock-up, in the client's own artwork, where the plain account
              text used to be; it takes you back to the public site */}
          <Link href="/" aria-label="AI Hub South West home" className="flex items-center">
            <Image
              src="/aihub-sw-logo.svg"
              alt=""
              width={192}
              height={36}
              priority
              unoptimized
              className="h-9 w-auto"
            />
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-1 text-sm text-ink/70">
              {loaded && email ? `Signed in as ${email}` : "Your Hub account"}
            </p>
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

        <div className="flex-1 p-6">{children}</div>
      </main>
    </div>
  );
}
