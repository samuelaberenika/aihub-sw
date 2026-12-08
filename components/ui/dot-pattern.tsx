import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * A dotted grid, drawn as an SVG pattern.
 *
 * Used behind the main panel on the dashboard. It is `pointer-events-none` and
 * `aria-hidden`, so it is decoration only: it never swallows a click and never
 * reaches a screen reader.
 *
 * The spacing and radius are props because the dot density has to suit the panel
 * it sits behind — a large panel wants the default 16px grid, a small one wants it
 * looser so the dots do not read as noise.
 */
interface DotPatternProps {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  cr?: number;
  className?: string;
}

function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
  ...props
}: DotPatternProps) {
  // unique per instance, so two patterns on one page cannot capture each other's fill
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full fill-plum/25",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          patternContentUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <circle cx={cx} cy={cy} r={cr} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
    </svg>
  );
}

export { DotPattern };
export type { DotPatternProps };
