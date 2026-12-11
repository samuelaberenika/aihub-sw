"use client";

import {
  Bookmark,
  Check,
  Info,
  Newspaper,
  SlidersHorizontal,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { RAIL_OPTIONS, type RailPanel } from "@/lib/dashboard-prefs";
import { cn } from "@/lib/utils";

/**
 * Choosing what sits in the right-hand column.
 *
 * Every panel on the page can be moved into the side column or left in the main
 * one, and turning them all off leaves the page as just the box with everything
 * below it — which is a legitimate way to use it, not an edge case. The choice is
 * remembered per browser.
 *
 * This renders two pieces on purpose: the trigger, which is always on the page so
 * the column can be got back once it is empty, and the chooser itself. An emptied
 * column with no way to refill it would be a trap.
 */
export function RailChooserTrigger({
  open,
  onToggle,
  className,
}: {
  open: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      // the control is an icon because it sits in the corner of the box, so the name
      // a screen reader announces has to come from here rather than from a tooltip
      title={open ? "Done customising" : "Customise this page"}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg border border-plum/25 bg-card/80 text-plum transition-colors hover:bg-plum/10",
        open && "border-plum bg-action text-white hover:bg-action",
        className,
      )}
    >
      <span className="sr-only">{open ? "Done customising" : "Customise this page"}</span>
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function RailChooser({
  value,
  onChange,
}: {
  value: RailPanel[];
  onChange: (next: RailPanel[]) => void;
}) {
  const toggle = (id: RailPanel) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  /*
   * One mark per panel, and the same mark the panel carries in its own heading, so
   * a tick box and the thing it puts on the page read as the same thing. It also
   * lets the labels be a word shorter than they would otherwise have to be.
   */
  const icons: Record<RailPanel, React.ComponentType<{ className?: string }>> = {
    matches: Users,
    saved: Bookmark,
    recommended: Sparkles,
    profile: UserCog,
    blog: Newspaper,
  };

  return (
    <section
      aria-label="Choose what is on the right"
      className="rounded-xl border border-plum/25 bg-card p-4"
    >
      <h2 className="font-sans text-sm font-semibold text-ink">What is on the right</h2>
      <p className="mt-1 text-sm text-ink/70">
        Tick what you want in the side column. Leave them all off and the page is just the box, with
        everything below it. Remembered on this device.
      </p>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {RAIL_OPTIONS.map((option) => {
          const on = value.includes(option.id);
          const Icon = icons[option.id];
          return (
            <li key={option.id}>
              <label
                className={cn(
                  "flex min-h-10 cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors",
                  on
                    ? "border-plum bg-plum/5"
                    : "border-plum/20 hover:bg-plum/5",
                )}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(option.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                    on ? "border-plum bg-action text-white" : "border-ink/30",
                  )}
                >
                  {on ? <Check className="h-3 w-3" /> : null}
                </span>
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">{option.label}</span>
                  <span className="block text-xs text-ink/60">{option.hint}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      {value.length === 0 ? (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-periwinkle/40 px-3 py-2 text-sm text-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Nothing is in the side column. The page runs full width, in one column.
        </p>
      ) : null}
    </section>
  );
}
