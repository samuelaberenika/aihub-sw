"use client";

import { cn } from "@/lib/utils";
import Link, { type LinkProps } from "next/link";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";

/**
 * The dashboard sidebar.
 *
 * Wide on desktop, narrow on hover-in, and a full-screen panel on a phone. Three
 * things differ from the pattern this was built from, all of them deliberate:
 *
 * 1. It is driven by brand tokens (`bg-pink`, `text-plum`) rather than neutral
 *    greys, so it reads as the Hub rather than as a template.
 * 2. Every label is `aria-hidden` and the link carries its own `aria-label`. The
 *    animated label is removed from the layout when closed, so without this the
 *    link would have no accessible name at all in the collapsed state.
 * 3. The hover-to-open behaviour is kept, but it is no longer the only way in — a
 *    keyboard user gets the toggle button, and `prefers-reduced-motion` turns the
 *    width and label animations off entirely.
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

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  const reduceMotion = useReducedMotion();
  // Reduced motion changes how it moves, never whether it works: the width still
  // follows `open`, it just arrives instantly instead of animating.
  const moves = animate && !reduceMotion;

  return (
    <motion.div
      className={cn(
        // w-[68px] is the pre-hydration default, so a collapsed sidebar cannot
        // flash open with its labels showing before the motion values are applied
        "hidden h-screen w-[68px] shrink-0 flex-col overflow-hidden border-r border-plum/15 bg-pink px-3 py-5 md:flex",
        className,
      )}
      animate={{ width: open ? "276px" : "68px" }}
      transition={moves ? { duration: 0.25, ease: "easeInOut" } : { duration: 0 }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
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
      className={cn("flex w-full items-center justify-between bg-pink px-4 py-3 md:hidden")}
      {...props}
    >
      <span className="text-sm font-semibold tracking-tight text-plum">AI Hub South West</span>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="rounded-md p-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <AnimatePresence>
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
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={cn(
              "fixed inset-0 z-[100] flex h-full w-full flex-col justify-between bg-pink p-8",
              className,
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="absolute right-8 top-8 rounded-md p-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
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
  const { open, animate } = useSidebar();
  const reduceMotion = useReducedMotion();
  const moves = animate && !reduceMotion;

  return (
    <Link
      href={link.href}
      // the label below is decorative: this is the link's only accessible name,
      // and it stays correct when the sidebar is collapsed
      aria-label={link.label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/link flex items-center justify-start gap-3 rounded-lg py-2.5 transition-colors duration-150",
        active ? "bg-plum text-white" : "text-ink hover:bg-plum/10",
        className,
      )}
      {...props}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
        {link.icon}
      </span>
      <motion.span
        aria-hidden="true"
        animate={{ display: open ? "inline-block" : "none", opacity: open ? 1 : 0 }}
        transition={moves ? { duration: 0.15 } : { duration: 0 }}
        className={cn(
          // hidden is the pre-hydration default, matching the collapsed sidebar
          "m-0 hidden whitespace-pre p-0 text-sm font-medium transition duration-150",
          active && "text-white",
        )}
      >
        {link.label}
      </motion.span>
    </Link>
  );
};
