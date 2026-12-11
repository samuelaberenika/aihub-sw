import { cn } from "@/lib/utils";

/**
 * The Hub's mark, in place of an arrow.
 *
 * The client asked for their own icon to carry the "go on and read this" arrows
 * rather than a stock glyph, and it earns its place: a link that points somewhere
 * still looks like the Hub pointing there, instead of like every other site's
 * chevron. It is used wherever a control means "there is more through here" — the
 * secondary link under the box, the read-more links on the articles, and the panel
 * buttons.
 *
 * Inlined rather than loaded from public/, for two reasons. It fills with
 * `currentColor`, so it takes the colour of whatever it sits in — plum inside a
 * link, ink inside a panel, light in dark mode — with no filter and no second file.
 * And at this size the path costs less than the request would.
 *
 * Decorative by definition: the words beside it already say where the link goes, so
 * it is hidden from a screen reader rather than given a name it would only repeat.
 *
 * The size is set in pixels rather than on Tailwind's scale because the mark is a
 * dense shape, not a thin glyph: at the same box as the arrow it replaced it read
 * heavier than the words beside it, so it sits about a fifth smaller, which puts its
 * ink at roughly the weight of the text.
 */
export function BrandArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-[11px] w-[11px] shrink-0", className)}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M9.212 99.889 C7.703 99.47 5.743 98.124 3.772 96.153 C1.195 93.575 0.579 92.529 0.0 89.739 C-0.814 85.818 -0.168 82.531 2.103 79.04 C4.461 75.416 7.598 73.831 13.659 73.204 C20.479 72.499 24.775 70.844 28.513 67.484 C33.538 62.966 36.227 56.887 36.251 49.993 C36.272 43.842 41.727 37.538 47.819 36.625 C53.249 35.81 59.573 39.124 62.169 44.145 C66.468 52.459 59.941 63.656 50.768 63.705 C43.797 63.742 38.064 66.016 33.56 70.53 C29.546 74.552 28.022 78.043 27.051 85.438 C26.611 88.791 25.85 92.303 25.359 93.243 C22.537 98.648 15.367 101.6 9.212 99.889 Z M82.567 99.932 C81.368 99.595 79.284 98.374 77.935 97.219 C70.697 91.024 71.257 81.226 79.195 75.193 C85.263 70.581 85.283 66.388 79.26 61.811 C74.85 58.458 72.84 54.704 72.948 50.018 C73.123 42.396 78.936 36.697 86.53 36.701 C94.322 36.705 100.0 42.495 100.0 50.437 C100.0 54.932 98.159 58.46 94.343 61.279 C90.028 64.467 89.504 65.261 89.504 68.614 C89.504 71.292 89.708 71.719 91.884 73.595 C98.95 79.69 100.0 81.375 100.0 86.622 C100.0 95.788 91.34 102.4 82.567 99.932 Z M10.08 26.906 C2.258 24.352 -1.901 17.223 0.214 9.995 C2.043 3.75 6.944 0.058 13.395 0.068 C17.652 0.075 22.338 2.44 24.261 5.551 C27.147 10.221 31.203 11.878 34.973 9.929 C36.008 9.393 36.855 8.732 36.855 8.46 C36.855 7.296 42.063 2.182 44.268 1.18 C49.425 -1.163 56.201 0.225 59.839 4.368 C66.668 12.145 63.432 23.764 53.646 26.609 C47.734 28.328 41.783 26.08 38.27 20.802 C37.293 19.334 35.552 17.722 34.261 17.089 C30.767 15.378 28.11 16.407 24.811 20.75 C23.389 22.624 21.117 24.769 19.762 25.518 C17.07 27.007 12.429 27.672 10.08 26.906 Z M83.254 26.901 C73.509 23.749 69.769 13.022 75.727 5.315 C81.331 -1.934 92.485 -1.626 97.678 5.921 C101.04 10.808 100.649 18.057 96.785 22.458 C95.787 23.594 93.981 25.029 92.77 25.647 C90.201 26.958 85.389 27.592 83.254 26.901 Z"
      />
    </svg>
  );
}
