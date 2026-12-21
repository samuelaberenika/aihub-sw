"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Light or dark.
 *
 * The choice is written to this browser and applied as a `dark` class on the
 * document element. Nothing is stored on a server, because there is no account
 * store yet, and the theme is a preference rather than part of the profile.
 *
 * The first paint is handled by a small inline script in the root layout, so a
 * dark-mode reader never sees a white flash before this component mounts. This
 * component reads the same value back for its own state.
 */
export const THEME_KEY = "aihub.theme";
export type Theme = "light" | "dark";

export function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // private browsing can refuse to write; the class is still applied
  }
}

export function ThemeToggle({
  compact = false,
  outlined = false,
}: {
  compact?: boolean;
  /** Puts a border and a card background behind the icon, for pages with no rail. */
  outlined?: boolean;
}) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);
  /* how many times this switch has been used on this machine. Motion restraint:
   * the fifth flip onwards simply changes, because by then the person knows. */
  const [uses, setUses] = useState(5);

  useEffect(() => {
    setTheme(currentTheme());
    setReady(true);
    try {
      setUses(Number(window.localStorage.getItem("aihub.theme.uses") ?? "0"));
    } catch {
      // private browsing can refuse to read; the switch just keeps its animation
    }
  }, []);

  const flip = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem("aihub.theme.uses", String(uses + 1));
    } catch {
      // nothing to do if the browser refuses to write; the theme still applied
    }
    setUses((n) => n + 1);
  };

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  if (compact) {
    return (
      <button
        type="button"
        onClick={flip}
        aria-label={label}
        title={label}
        // hidden until the real value is known, so it never renders the wrong icon
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-lg text-[#212120] transition-colors hover:bg-[#631549]/10",
          outlined && "border border-[#631549]/25 bg-white/60 shadow-sm hover:border-[#631549]/45",
          !ready && "invisible",
        )}
      >
        <span className={cn("icon-swap h-5 w-5", uses >= 5 && "motion-off")}>
          <Sun className="h-5 w-5" data-shown={isDark} aria-hidden="true" />
          <Moon className="h-5 w-5" data-shown={!isDark} aria-hidden="true" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={flip}
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      className={cn(
        "flex min-h-10 w-full items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-[#212120] transition-colors hover:bg-[#631549]/10",
        !ready && "invisible",
      )}
    >
      <span className={cn("icon-swap h-5 w-5 shrink-0", uses >= 5 && "motion-off")} aria-hidden="true">
        <Moon className="h-5 w-5" data-shown={isDark} />
        <Sun className="h-5 w-5" data-shown={!isDark} />
      </span>
      <span className="whitespace-pre">Dark mode</span>
      <span
        aria-hidden="true"
        className={cn(
          "ml-auto flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200",
          isDark ? "bg-[#631549]" : "bg-[#631549]/20",
        )}
      >
        <span
          className={cn(
            "h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0",
            isDark ? "translate-x-4" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}
