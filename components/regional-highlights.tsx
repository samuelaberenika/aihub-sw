
"use client";

import Image from "next/image";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react";

import {
  regionalEvents,
  type RegionalEvent,
} from "@/lib/regional-events";


/**
 * Displays an individual regional event.
 * The layout follows the client's dashboard mockup.
 */
function EventCard({ event }: { event: RegionalEvent }) {
  const [imageFailed, setImageFailed] = useState(false);

  const date = new Date(`${event.date}T00:00:00Z`);

  const month = date.toLocaleDateString("en-GB", {
    month: "short",
    timeZone: "UTC",
  });

  const day = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    timeZone: "UTC",
  });

  return (
    <article className="h-full overflow-hidden rounded-[2rem] bg-card">

      {/* Event image */}
      <div className="relative aspect-[2/1] overflow-hidden bg-teal/10">

        {!imageFailed && event.image ? (
          <Image
            src={event.image}
            alt=""
            fill
            sizes="(max-width: 640px) 85vw, 45vw"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <CalendarDays
              className="h-12 w-12 text-teal"
              aria-hidden="true"
            />
          </div>
        )}

        {/* White date badge */}
        <time
          dateTime={event.date}
          className="absolute left-3 top-3 flex h-11 w-11 flex-col items-center justify-center rounded-full bg-white shadow-sm"
        >
          <span className="text-[10px] font-semibold uppercase leading-none text-[#631549]">
            {month}
          </span>

          <span className="mt-0.5 text-base font-bold leading-none text-[#212120]">
            {day}
          </span>
        </time>

      </div>

      {/* Event details */}
      <div className="space-y-2 px-5 py-4">

        {/* City and category */}
        <p className="text-[11px] font-semibold uppercase tracking-wider text-teal">
          {event.city} • {event.category}
        </p>

        {/* Event title */}
        <h3 className="font-sans text-base font-semibold leading-snug text-ink">
          {event.title}
        </h3>

        {/* Venue */}
        <div className="flex items-center gap-1.5 pt-1 text-xs text-ink/80">
          <MapPin
            className="h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />

          <span>{event.venue}</span>
        </div>

      </div>
    </article>
  );
}


/**
 * A responsive rail of regional AI events.
 *
 * Supports native horizontal scrolling, navigation
 * arrows, keyboard access and reduced motion.
 */
export function RegionalHighlights({
  events = regionalEvents,
}: {
  events?: RegionalEvent[];
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const headingId = useId();
  const railId = useId();

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);


  // Determine whether more cards are available
  const updateArrows = useCallback(() => {
    const rail = railRef.current;

    if (!rail) return;

    setCanScrollLeft(rail.scrollLeft > 2);

    setCanScrollRight(
      rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2
    );
  }, []);


  // Recalculate arrow states when the layout changes
  useEffect(() => {
    const rail = railRef.current;

    if (!rail) return;

    updateArrows();

    const observer = new ResizeObserver(updateArrows);

    observer.observe(rail);

    if (listRef.current) {
      observer.observe(listRef.current);
    }

    return () => observer.disconnect();
  }, [events.length, updateArrows]);


  // Scroll through one visible page of event cards
  const scroll = (direction: "left" | "right") => {
    const rail = railRef.current;
    const list = listRef.current;
    const firstCard = list?.firstElementChild;

    if (!rail || !list || !firstCard) return;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const gap =
      parseFloat(window.getComputedStyle(list).columnGap) || 0;

    const cardStep = cardWidth + gap;

    const visibleCards = Math.max(
      1,
      Math.floor((rail.clientWidth + gap) / cardStep)
    );

    const distance = visibleCards * cardStep;

    rail.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "auto",
    });
  };


  // Shared styling for the navigation buttons
  const arrowClass =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/50 text-ink transition-colors hover:bg-plum/10 disabled:cursor-not-allowed disabled:opacity-30";


  if (events.length === 0) return null;


  return (
    <section
      aria-labelledby={headingId}
      className="my-10 w-full min-w-0"
    >

      {/* Section heading and arrow buttons */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <h2
          id={headingId}
          className="flex items-center gap-2 font-display text-2xl font-semibold text-ink"
        >
          <CalendarDays className="h-6 w-6 shrink-0" aria-hidden="true" />
          Regional Highlights
        </h2>

        <div className="flex items-center gap-2">

          {/* Previous events */}
          <button
            type="button"
            aria-label="Previous regional events"
            aria-controls={railId}
            disabled={!canScrollLeft}
            onClick={() => scroll("left")}
            className={arrowClass}
          >
            <ChevronLeft
              className="h-4 w-4"
              aria-hidden="true"
            />
          </button>

          {/* Next events */}
          <button
            type="button"
            aria-label="Next regional events"
            aria-controls={railId}
            disabled={!canScrollRight}
            onClick={() => scroll("right")}
            className={arrowClass}
          >
            <ChevronRight
              className="h-4 w-4"
              aria-hidden="true"
            />
          </button>

        </div>
      </div>


      {/* Horizontal scrolling rail */}
      <div
        ref={railRef}
        id={railId}
        onScroll={updateArrows}
        tabIndex={0}
        role="region"
        aria-label="Regional events carousel"
        className="min-w-0 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-proximity pb-3 motion-reduce:scroll-auto focus-visible:outline-offset-[-3px]"
      >

        <ul
          ref={listRef}
          className="flex gap-4"
        >
          {events.map((event) => (
            <li
              key={event.id}
              className="min-w-0 shrink-0 basis-[59.5%] snap-start sm:basis-[max(168px,31.5%)]"
            >
              <EventCard event={event} />
            </li>
          ))}
        </ul>

      </div>

    </section>
  );
}
