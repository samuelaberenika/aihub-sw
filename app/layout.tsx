import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import "./globals.css";

/**
 * The Hub's text typeface, downloaded at build time and exposed as a CSS variable
 * that tailwind.config.ts reads. Loading it here means every page uses one font
 * file instead of each screen fetching its own.
 */
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

/**
 * The serif, used for display headings only.
 *
 * The client's brand sheet puts a serif in this role and names it — Late Serif
 * Variable, from the Character Type foundry. That is a retail face we cannot load,
 * so Newsreader stands in for it: a contemporary text serif that carries the same
 * warmth, which is the point of the change they asked for. Headings in a serif are
 * the difference between a platform and a product page.
 *
 * Swapping in the real face is a one-line change here, once the client supplies the
 * webfont files and their licence. Nothing else needs to move, because every display
 * heading reads the same variable.
 */
const displaySerif = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Hub South West",
  description:
    "Connecting people, ideas and opportunities in ethical AI across the South West.",
  /*
   * The browser tab and bookmark icon. Browsers ask for this separately from the
   * page, so it is declared here and served straight from public/ — one file,
   * the same brand mark the header uses.
   */
  icons: { icon: "/aihub-sw-icon.svg" },
};

/**
 * The saved theme, applied before the first paint.
 *
 * Reading the preference inside a component would mean painting light and then
 * switching to dark — a white flash on every navigation for anyone who chose dark.
 * A few lines of blocking script in the head is the standard way to avoid it, and
 * this is the one place in the app where a script tag is the right answer.
 */
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem('aihub.theme');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark')}}catch(e){}})();`;

/**
 * The frame around every page: the language for screen readers and search engines,
 * the font, the page background colour, and the theme.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the class list on <html> is set before React
    // hydrates, deliberately, so a difference there is expected rather than a bug
    <html
      lang="en-GB"
      className={`${dmSans.variable} ${displaySerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
