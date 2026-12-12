import type { Config } from "tailwindcss";

/**
 * Tailwind configuration.
 *
 * The colour names mirror the AI Hub South West brand sheet, so pages say `plum`
 * or `periwinkle` rather than a hex value. Each one is a token declared in
 * globals.css, which is what lets the whole interface switch between the light
 * palette and the graphite one without a single `dark:` class in a component.
 *
 * Three of them name a surface rather than a brand colour: `page` (the ground),
 * `card` (anything sitting on it) and `rail` (the sidebar). `action` is the plum
 * used for filled buttons, kept separate from `plum` so the two can part company
 * on a dark page.
 */
const config: Config = {
  darkMode: "class",
  // `lib` is scanned because the brand washes live there: a class that only ever
  // appears in a plain .ts file is invisible to Tailwind, and the classes it cannot
  // see are the ones it drops, which is a gradient that quietly renders as nothing.
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        plum: "rgb(var(--plum) / <alpha-value>)",
        action: "rgb(var(--action) / <alpha-value>)",
        page: "rgb(var(--page) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        rail: "rgb(var(--rail) / <alpha-value>)",
        teal: "rgb(var(--teal) / <alpha-value>)",
        yellow: "rgb(var(--yellow) / <alpha-value>)",
        coral: "rgb(var(--coral) / <alpha-value>)",
        pink: "rgb(var(--pink) / <alpha-value>)",
        periwinkle: "rgb(var(--periwinkle) / <alpha-value>)",
        sand: "rgb(var(--sand) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        // display headings only: page titles and the headline on the main feature.
        // The body stays in the sans, which is what the brand sheet specifies.
        display: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
