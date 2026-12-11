"use client";

import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { onPrefsChanged, readAvatar, readProfile } from "@/lib/dashboard-prefs";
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
  business: ["Your matches", "Saved providers", "Recommended", "Your profile", "Hub Blog"],
  provider: ["Your enquiries", "Businesses you kept", "Recommended", "Your profile", "Hub Blog"],
  education: [
    "Placements and projects",
    "Providers you kept",
    "Recommended",
    "Your profile",
    "Hub Blog",
  ],
  curious: ["Simple guides", "Saved", "Recommended", "Your profile", "Hub Blog"],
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
    setLoaded(true);
  }, []);

  /*
   * The name and the picture are read again whenever they are written, not only when
   * the page loads. Both are shown in the rail while they are edited on the profile
   * page, and without this the rail kept the old name until the next navigation —
   * which reads as the save having failed.
   */
  useEffect(() => {
    const refresh = () => {
      setAvatar(readAvatar());
      setProfileName(readProfile().displayName);
    };
    refresh();
    return onPrefsChanged(refresh);
  }, []);

  const id: AudienceId = audience?.id ?? "business";
  const name = profileName || (email ? email.split("@")[0] : "Your account");

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-page md:flex-row">
      <AppSidebar
        open={open}
        setOpen={setOpen}
        sections={SECTIONS[id]}
        audienceId={id}
        name={name}
        detail={audience?.label ?? "Account"}
        avatar={avatar}
        activeHref={activeHref}
      />

      <main className="flex h-full flex-1 flex-col overflow-y-auto">
        {/* No bar along the top: the sidebar carries the sign-out, and the account's
            path and its own controls sit inside the box on the page itself. */}
        <div className="flex-1 p-6">{children}</div>
      </main>
    </div>
  );
}
