"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";

/**
 * The button that answers where it stands.
 *
 * Every save and every send in the Hub uses this one, so the answer is the same
 * wherever it happens: the button takes the press, springs back through a small
 * overshoot, throws a ring, blurs its icon into a tick and says what happened,
 * in place. Nothing appears elsewhere for the eye to go hunting for.
 *
 * The words are supplied at each use, because a message that was written must not
 * claim to have been sent, and an answer saved into this browser is not an answer
 * stored on a server.
 */
export function ConfirmButton({
  idle,
  done,
  icon,
  doneIcon,
  onClick,
  type = "button",
  className = "",
  disabled,
  holdMs = 2600,
}: {
  idle: string;
  done: string;
  icon?: ReactNode;
  doneIcon?: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
  /** how long the confirmation stays before the control returns to its resting words */
  holdMs?: number;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={() => {
        onClick?.();
        setConfirmed(true);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setConfirmed(false), holdMs);
      }}
      className={`press relative flex min-h-10 items-center gap-2 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 disabled:opacity-60 ${confirmed ? "settle" : ""} ${className}`}
    >
      <span className="icon-swap h-4 w-4" aria-hidden="true">
        {doneIcon ?? <Check className="h-4 w-4" data-shown={confirmed} />}
        {/* the resting icon fades as the tick arrives, through a blur, so it reads
            as one shape becoming another rather than two pictures cutting */}
        <span data-shown={!confirmed}>{icon}</span>
      </span>
      <span>{confirmed ? done : idle}</span>
      {confirmed ? (
        <span
          aria-hidden="true"
          className="confirm-ring pointer-events-none absolute inset-0 rounded-lg ring-2 ring-teal"
        />
      ) : null}
    </button>
  );
}
