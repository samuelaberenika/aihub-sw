import type { Audience } from "@/lib/palette";

/**
 * One of the four cards a new account chooses between.
 *
 * Each card carries a background colour from the brand palette and the same ink
 * text, which keeps the contrast high on every colour. The selected card is marked
 * with a border and the word "selected" rather than colour alone, so the state is
 * clear without relying on being able to tell the colours apart.
 *
 * The foreground colours are written out rather than taken from the theme, and that
 * is deliberate. These fills are fixed brand colours that do not change between the
 * light and dark themes, so their text must not change either — the page's ink
 * token turns near-white in dark mode, which on coral or yellow leaves white on
 * white. A fill that does not follow the theme cannot have text that does.
 */
export default function AudienceCard({
  audience,
  selected,
  onSelect,
}: {
  audience: Audience;
  selected: boolean;
  onSelect: () => void;
}) {
  const backgrounds: Record<Audience["tone"], string> = {
    // brand ink on the light fills, white on the plum: both fixed, both readable
    coral: "bg-coral text-[#212120]",
    plum: "bg-action text-white",
    periwinkle: "bg-periwinkle text-[#212120]",
    yellow: "bg-yellow text-[#212120]",
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`rounded-xl border-4 p-4 text-left transition ${backgrounds[audience.tone]} ${
        selected ? "border-teal" : "border-transparent"
      }`}
    >
      <span className="block text-base font-bold">
        {audience.label}
        {selected ? " - selected" : ""}
      </span>
      <span className="mt-0.5 block text-sm font-semibold opacity-90">{audience.summary}</span>
      <span className="mt-1.5 block text-sm leading-snug opacity-90">{audience.detail}</span>
      {audience.needsReview ? (
        <span className="mt-2 block text-xs font-semibold uppercase tracking-wide opacity-90">
          Checked by the Hub before it goes live
        </span>
      ) : null}
    </button>
  );
}
