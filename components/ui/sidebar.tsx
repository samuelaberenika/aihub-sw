"use client";

import { cn } from "@/lib/utils";
import Link, { type LinkProps } from "next/link";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

/**
 * The dashboard sidebar.
 *
 * Wide on desktop, a narrow rail otherwise, and a full-screen panel on a phone.
 *
 * The rail is a fixed 68px column and the panel inside it is absolutely positioned
 * and grows on top of the page. That is the whole trick, and it is what changed
 * here: while the panel itself was the flex child, opening it pushed the page
 * sideways, so every paragraph re-wrapped and every card re-measured on each frame.
 * No width animation looks smooth when the page is being reflowed underneath it.
 * Floating the panel over the page means the only thing that moves is the thing
 * being looked at.
 *
 * The width, the shadow and the labels all run the same curve, and the curve
 * spends its effort at the end: the panel sets off briskly and settles, rather
 * than shooting out and stopping dead. A CSS transition is used rather than a
 * scripted animation because it can be interrupted halfway and retargeted, which
 * is exactly what happens when somebody changes their mind about hovering.
 *
 * The rest is deliberate:
 *
 * 1. Theme tokens preserve the original collapsed rail.
 *    The expanded sidebar uses the client's pink palette
 *    in both light and dark modes, with accessible
 *    foreground colours.
 * 2. Every link carries its own `aria-label` and the visible label is
 *    `aria-hidden`. Without that, a narrow rail is a column of unlabelled icons to
 *    a screen reader.
 * 3. Hover is not the only way in: there is a keyboard toggle, Escape closes the
 *    phone panel, and focus moves into it.
 * 4. `prefers-reduced-motion` changes how it moves, never whether it works: the
 *    rail still opens and closes, it just arrives instantly.
 */

interface Links {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

/**
 * How long the pointer must rest on the rail before it opens, and how long it may
 * wander off before it closes. Short enough to feel immediate, long enough that a
 * pointer crossing the rail on its way across the page is ignored.
 */
const OPEN_DELAY_MS = 130;
const CLOSE_DELAY_MS = 260;

/** One curve and one duration for everything the rail moves, so they cannot drift. */
const EASE = "cubic-bezier(0.32,0.72,0,1)";
const SLIDE = `transition-[width,box-shadow] duration-[340ms] ease-[${EASE}] motion-reduce:duration-0`;

const RAIL_WIDTH = 68;
const PANEL_WIDTH = 276;

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<"div">) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen, animate } = useSidebar();
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(openTimer.current);
      window.clearTimeout(closeTimer.current);
    },
    [],
  );

  const enter = () => {
    window.clearTimeout(closeTimer.current);
    if (open) return;
    openTimer.current = window.setTimeout(() => setOpen(true), OPEN_DELAY_MS);
  };

  const leave = () => {
    window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  return (
    // the reserved column: it never changes width, so nothing beside it moves
    <div className="relative hidden shrink-0 md:block" style={{ width: RAIL_WIDTH }}>
      <div
        className={cn(
          "absolute inset-y-0 left-0 z-30 flex flex-col overflow-hidden border-r border-plum/15 bg-rail px-3 py-5",
          animate ? SLIDE : "transition-none",
          open && "sidebar-open-theme",
          open ? "shadow-[0_20px_60px_-15px_rgba(0,0,0,0.35)]" : "shadow-none",
          className,
        )}
        style={{ width: open ? PANEL_WIDTH : RAIL_WIDTH }}
        onMouseEnter={enter}
        onMouseLeave={leave}
        onFocus={enter}
        onBlur={leave}
        {...props}
      >
        {children}
      </div>
    </div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
  const reduceMotion = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);

  // Escape closes it, and focus moves into the panel so a keyboard user is not
  // left behind the overlay.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <div
      className={cn("flex w-full items-center justify-between bg-rail px-4 py-3 md:hidden")}
      {...props}
    >
      <span className="text-sm font-semibold tracking-tight text-plum">AI Hub South West</span>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-plum/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-nav"
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard menu"
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.34, ease: [0.32, 0.72, 0, 1] }}
            className={cn(
              "fixed inset-0 z-[100] flex h-full w-full flex-col justify-between bg-rail p-8",
              "sidebar-open-theme",
              className,
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-plum/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
            >
              <span className="sr-only">Close menu</span>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SidebarLink = ({
  link,
  className,
  active = false,
  ...props
}: {
  link: Links;
  className?: string;
  active?: boolean;
  // href comes from `link`, so it must not also be a required prop here
} & Omit<LinkProps, "href">) => {
  const { open } = useSidebar();

  return (
    <Link
      href={link.href}
      // the visible label is decorative and hidden from assistive tech: this is the
      // link's only accessible name, and it stays correct when the rail is narrow
      aria-label={link.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/link flex min-h-10 items-center justify-start gap-3 rounded-lg py-2.5 transition-colors duration-200",
        active ? "bg-action text-white" : "text-ink hover:bg-plum/10",
        className,
      )}
      {...props}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
        {link.icon}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          // opacity and a small slide, both interruptible. Held back very slightly
          // when opening so the words arrive once the panel has begun to widen, and
          // released at once when closing so they are never seen clipped on the rail
          "pointer-events-none whitespace-pre text-sm font-medium",
          `transition-[opacity,translate] ease-[${EASE}] motion-reduce:duration-0`,
          open
            ? "translate-x-0 opacity-100 duration-[300ms] delay-[90ms]"
            : "-translate-x-1 opacity-0 duration-[140ms] delay-0",
          active && "text-white",
        )}
      >
        {link.label}
      </span>
    </Link>
  );
};
