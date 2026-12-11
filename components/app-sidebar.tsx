"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bookmark,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Newspaper,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { Avatar } from "@/components/avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import type { AudienceId } from "@/lib/palette";
import { cn } from "@/lib/utils";

/**
 * The dashboard's navigation.
 *
 * The section names are the same words the wireframes use for the panels on the
 * page, so the menu and the page agree with each other. Then the two account pages
 * — messages, and customising the profile — and finally the way out of the account.
 *
 * Everything links to something that exists: the dashboard's own sections are
 * anchors on the overview, the account pages are real routes, and sign-out points at
 * a real route too. A prototype with dead menu links teaches a reviewer the wrong
 * thing about the build.
 *
 * The artwork needs a word on the theme. The Hub's lock-up is black ink, which
 * disappears against a graphite rail, so it is inverted in dark mode; the mark is
 * brand plum, which is too dark to read there, so it is lifted. Neither is redrawn —
 * the client's artwork is the client's artwork.
 */
export type NavItem = { label: string; href: string; icon: React.ReactNode };

export function navItems(sections: string[], audienceId: AudienceId): NavItem[] {
  const icons = [LayoutDashboard, Users, Bookmark, Sparkles, UserCog, Newspaper];
  const hrefs = [
    "/dashboard",
    "#matches",
    "#saved",
    "#recommended",
    // the profile is a page of its own now, not a panel to jump to
    "/dashboard/profile",
    "#blog-heading",
  ];

  const sectionLinks: NavItem[] = sections.map((label, i) => ({
    label,
    href: hrefs[i + 1],
    icon: (() => {
      const Icon = icons[i + 1] ?? Users;
      return <Icon className="h-5 w-5" />;
    })(),
  }));

  const overview: NavItem = {
    label: "Overview",
    href: hrefs[0],
    icon: <LayoutDashboard className="h-5 w-5" />,
  };

  const messages: NavItem = {
    label: "Messages",
    href: "/dashboard/messages",
    icon: <MessageSquare className="h-5 w-5" />,
  };

  /*
   * The form the Hub asks each kind of member to fill in.
   *
   * For a provider this is the same form under a plainer name, and it is the whole
   * of what "managing a listing" means. The client was specific about this: a
   * provider wants the same search everyone else has, with one place to keep their
   * listing up to date, rather than an "update listing" button sitting in the
   * middle of the journey competing with the box.
   */
  const details: NavItem = {
    label: audienceId === "provider" ? "Manage listing" : "Your details",
    href: "/dashboard/intake",
    icon: <ClipboardList className="h-5 w-5" />,
  };

  /*
   * It sits directly under the profile, not at the end of the list, because the two
   * are the same thing seen twice: the profile is the account as it stands, this is
   * what the Hub still needs from it. Adjacent, the menu reads as one group, and
   * nobody has to scan past Messages to find the form their listing depends on.
   * The sections are split around it, so the order still comes from the page.
   */
  const profileAt = sectionLinks.findIndex((link) => link.href === "/dashboard/profile");
  const upToProfile = profileAt === -1 ? sectionLinks.length : profileAt + 1;

  return [
    overview,
    ...sectionLinks.slice(0, upToProfile),
    details,
    ...sectionLinks.slice(upToProfile),
    messages,
    // Sign out is the way off the dashboard. There is no "back to the site": the
    // public pages are somewhere you arrive from, not somewhere to navigate to.
    { label: "Sign out", href: "/login", icon: <LogOut className="h-5 w-5" /> },
  ];
}

/** The mark on its own, for the collapsed rail. */
export const LogoIcon = () => (
  <Link
    // the overview, not the public site: the platform is where you are, and the
    // public pages are somewhere you arrived from
    href="/dashboard"
    aria-label="AI Hub South West — your overview"
    className="relative z-20 flex shrink-0 items-center py-1"
  >
    <Image
      src="/aihub-sw-icon.svg"
      alt=""
      width={36}
      height={36}
      unoptimized
      className="dark:brightness-[1.7]"
    />
  </Link>
);

/**
 * The Hub's own lock-up — the mark and the client's wordmark artwork — for the open
 * sidebar. The wordmark is used as artwork rather than re-set in a font, which the
 * brand sheet is explicit about.
 */
export const Logo = () => (
  <Link
    href="/dashboard"
    aria-label="AI Hub South West — your overview"
    className="relative z-20 flex items-center py-1"
  >
    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center">
      <Image
        src="/aihub-sw-logo.svg"
        alt=""
        width={192}
        height={36}
        priority
        unoptimized
        className="h-9 w-auto dark:invert"
      />
    </motion.span>
  </Link>
);

export function AppSidebar({
  open,
  setOpen,
  sections,
  audienceId,
  name,
  detail,
  avatar,
  activeHref = "/dashboard",
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sections: string[];
  audienceId: AudienceId;
  name: string;
  detail: string;
  avatar?: string | null;
  activeHref?: string;
}) {
  const links = navItems(sections, audienceId);

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-8">
        <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <div className="px-1.5">{open ? <Logo /> : <LogoIcon />}</div>
          <nav aria-label="Dashboard sections" className="mt-8">
            <ul className="flex flex-col gap-1">
              {links.map((link) => (
                <li key={link.label}>
                  <SidebarLink
                    link={link}
                    active={link.href === activeHref}
                    className="px-2.5"
                  />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* The theme switch lives at the foot of the rail. The rail is the one thing
            present on every page of the dashboard, so the control is always in the
            same place, and it is the one setting that belongs to the account rather
            than to a page. */}
        <div className="border-t border-plum/15 pt-3">
          <div className={cn(!open && "flex justify-center")}>
            <ThemeToggle compact={!open} />
          </div>
          {/* who is signed in: the account's own name and the thing that makes them
              who they are, so the page can never be mistaken for somebody else's */}
          <div
            className={cn(
              "flex items-center gap-3 px-2.5 py-2",
              !open && "justify-center px-0",
            )}
          >
            <Avatar src={avatar} name={name} size={36} />
            {open && (
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-ink">{name}</span>
                <span className="block truncate text-xs text-ink/60">{detail}</span>
              </span>
            )}
          </div>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}
