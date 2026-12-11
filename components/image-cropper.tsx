"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Contrast,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Sun,
  X,
  ZoomIn,
} from "lucide-react";
import {
  cropToDataUrl,
  DEFAULT_OPS,
  FILTERS,
  isUntouched,
  renderPicture,
  type CropRect,
  type FilterId,
  type PictureOps,
} from "@/lib/dashboard-prefs";
import { cn } from "@/lib/utils";

export type { CropRect };

/**
 * Editing the picture that becomes the avatar.
 *
 * This is a modal, not a panel beside the picture. The first version sat in the
 * column next to the avatar, at avatar size, which made it impossible to judge a
 * crop: you were choosing what a 220px circle would show by squinting at a 220px
 * circle. It now covers the page, blurs what is behind it so there is no second
 * thing to read, and gives the picture the whole width.
 *
 * The circle is the crop. It is drawn with a ring and a dimmed surround because a
 * circle of picture on a white panel has no edge to line anything up against.
 *
 * Every change — turn it, flip it, filter it, brighten it — is drawn onto a working
 * copy of the picture rather than applied to what is on screen. That keeps one
 * source of truth: the thing being looked at is the thing being cropped. It is also
 * what lets the crop stay an upright rectangle of real pixels.
 */
const VIEW = 300; // the crop circle, in pixels
const MAX_ZOOM = 3;

export function ImageCropper({
  src,
  fileName,
  onCancel,
  onConfirm,
}: {
  src: string;
  fileName: string;
  onCancel: () => void;
  onConfirm: (rect: CropRect, source: string) => void;
}) {
  const [ops, setOps] = useState<PictureOps>(DEFAULT_OPS);
  const [workingSrc, setWorkingSrc] = useState(src);
  const [rendering, setRendering] = useState(false);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const set = <K extends keyof PictureOps>(key: K, value: PictureOps[K]) =>
    setOps((current) => ({ ...current, [key]: value }));

  /**
   * Any change to the effects makes a new working copy. Debounced, because a slider
   * fires continuously and re-drawing a photograph on every step would be felt.
   */
  useEffect(() => {
    let cancelled = false;
    if (isUntouched(ops)) {
      setWorkingSrc(src);
      setRendering(false);
      return;
    }
    setRendering(true);
    const timer = window.setTimeout(() => {
      renderPicture(src, ops)
        .then((url) => {
          if (!cancelled) setWorkingSrc(url);
        })
        .catch(() => {
          if (!cancelled) setWorkingSrc(src);
        })
        .finally(() => {
          if (!cancelled) setRendering(false);
        });
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [src, ops]);

  /*
   * Turning the picture changes its shape, so the old position means nothing and the
   * crop goes back to the middle.
   *
   * Nothing else moves the frame. The flip, the colour, the brightness and the
   * contrast all redraw the picture, but the shape and the zoom are the same
   * afterwards — and somebody who has zoomed into a face and lined it up in the
   * circle should not have to find it again because they tried a filter. Keyed on
   * the angle rather than on the working copy, which changes for every one of them.
   */
  const turnAngle = ops.rotation;
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
  }, [turnAngle]);

  /*
   * The wheel zooms, and so does a trackpad pinch — the browser reports a pinch as a
   * wheel event with ctrlKey set, so one handler covers both. It only applies while
   * the pointer is over the picture, so the dialog still scrolls normally everywhere
   * else, and it stops the default scroll while it is zooming.
   *
   * The listener is attached by hand rather than with React's onWheel because React
   * registers wheel handlers as passive: a passive handler is not allowed to prevent
   * the page scrolling, which is the one thing this needs to do.
   */
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const step = event.deltaY < 0 ? 1.08 : 1 / 1.08;
      setZoom((current) => Math.min(MAX_ZOOM, Math.max(1, current * step)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Escape closes, and focus moves into the card so a keyboard user is not left
  // behind the overlay.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    card.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const base = natural.w && natural.h ? Math.max(VIEW / natural.w, VIEW / natural.h) : 1;
  const scale = base * zoom;
  const halfW = Math.max(0, (natural.w * scale - VIEW) / 2);
  const halfH = Math.max(0, (natural.h * scale - VIEW) / 2);

  const clamp = useCallback(
    (o: { x: number; y: number }) => ({
      x: Math.min(halfW, Math.max(-halfW, o.x)),
      y: Math.min(halfH, Math.max(-halfH, o.y)),
    }),
    [halfW, halfH],
  );

  // zooming out can leave the picture past the edge, so pull it back in
  useEffect(() => {
    setOffset((o) => clamp(o));
  }, [clamp]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    setOffset(clamp({ x: d.ox + (e.clientX - d.px), y: d.oy + (e.clientY - d.py) }));
  };

  const onPointerUp = () => {
    drag.current = null;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 12 : 4;
    const moves: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    setOffset((o) => clamp({ x: o.x + move.x, y: o.y + move.y }));
  };

  /** Turn by a quarter, kept inside -180..180 so the number and the picture agree. */
  const turn = (by: number) => {
    setOps((current) => {
      let next = current.rotation + by;
      while (next > 180) next -= 360;
      while (next < -180) next += 360;
      return { ...current, rotation: next };
    });
  };

  /**
   * Confirming is async: the rectangle refers to the working copy, so the copy has
   * to exist before the cut is made. Otherwise a nudge of the zoom followed by a
   * swift confirm would crop the picture as it was a moment ago.
   */
  const confirm = async () => {
    if (!natural.w || !natural.h || busy) return;
    setBusy(true);
    // the viewport's top-left corner, in the picture's own pixels
    const sx = natural.w / 2 - VIEW / (2 * scale) - offset.x / scale;
    const sy = natural.h / 2 - VIEW / (2 * scale) - offset.y / scale;
    const rect: CropRect = { sx, sy, sw: VIEW / scale };
    let source = workingSrc;
    try {
      // redraw at the current settings so what is stored is exactly what is shown
      source = await renderPicture(src, ops);
    } catch {
      // fall back to the copy already on screen
    }
    onConfirm(rect, source);
  };

  const touched = !isUntouched(ops);
  const moved = touched || zoom !== 1 || offset.x !== 0 || offset.y !== 0;

  const slider =
    "h-1.5 w-full accent-plum";
  const chip = (active: boolean) =>
    cn(
      "min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
      active
        ? "border-action bg-action text-white"
        : "border-plum/25 text-ink hover:bg-plum/10",
    );
  const round =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-plum/25 text-plum transition-colors hover:bg-plum/10";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-md sm:items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      >
        <motion.div
          ref={card}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Edit your picture"
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97, y: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.32, 0.72, 0, 1] }}
          className="my-auto w-full max-w-3xl rounded-2xl border border-plum/20 bg-card p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-sans text-base font-semibold text-ink">Edit your picture</h2>
              <p className="mt-0.5 text-xs text-ink/70">
                Drag to move it, scroll over the picture to zoom, or use the sliders to turn
                and light it. Then click on it and nudge it with the arrow keys.
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink/70 transition-colors hover:bg-plum/10"
            >
              <span className="sr-only">Close without saving</span>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-8">
            {/* the picture, centred, at a size you can actually judge a crop at */}
            <div className="flex flex-col items-center gap-2">
              <div className="overflow-hidden rounded-[36px]">
                <div
                  ref={stage}
                  tabIndex={0}
                  role="application"
                  aria-label="Picture position. Drag with a pointer, scroll to zoom, or use the arrow keys to nudge."
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onKeyDown={onKeyDown}
                  className={cn(
                    "relative touch-none cursor-grab active:cursor-grabbing",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum",
                  )}
                  style={{ width: VIEW, height: VIEW }}
                >
                  <div className="absolute inset-0 overflow-hidden rounded-full bg-rail">
                    {workingSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element -- object or data URL, nothing to optimise
                      <img
                        src={workingSrc}
                        alt=""
                        draggable={false}
                        onLoad={(e) =>
                          setNatural({
                            w: e.currentTarget.naturalWidth,
                            h: e.currentTarget.naturalHeight,
                          })
                        }
                        // max-w-none is load-bearing: Tailwind's preflight caps images
                        // at max-width 100%, which would pin the picture to the width
                        // of the circle and make the zoom do nothing
                        className="pointer-events-none absolute max-w-none select-none"
                        style={{
                          width: natural.w ? natural.w * scale : "100%",
                          height: natural.h ? natural.h * scale : "100%",
                          left: "50%",
                          top: "50%",
                          transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                        }}
                      />
                    ) : null}
                  </div>

                  {/* the dimmed surround, made by casting a huge shadow off the circle */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgba(33,33,32,0.45)]"
                  />
                  {/* and the edge itself, so there is a line to align against */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/95"
                  />
                </div>
              </div>
              <span role="status" aria-live="polite" className="text-xs text-ink/60">
                {rendering ? "Applying your changes…" : "This circle is exactly what your avatar shows."}
              </span>
            </div>

            {/* the controls */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <ZoomIn className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                  <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
                    Zoom
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={MAX_ZOOM}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className={slider}
                    aria-label="Zoom"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
                  Turn
                </span>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => turn(-90)} className={round}>
                    <span className="sr-only">Turn 90 degrees to the left</span>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={ops.rotation}
                    onChange={(e) => set("rotation", Number(e.target.value))}
                    className={slider}
                    aria-label="Turn the picture"
                  />
                  <button type="button" onClick={() => turn(90)} className={round}>
                    <span className="sr-only">Turn 90 degrees to the right</span>
                    <RotateCw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                {/* an exact angle, for when "about ninety" is not good enough */}
                <label className="flex items-center gap-2 text-xs text-ink/70">
                  <span className="sr-only">Exact angle in degrees</span>
                  <input
                    type="number"
                    min={-180}
                    max={180}
                    step={1}
                    value={ops.rotation}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isNaN(n)) return;
                      set("rotation", Math.min(180, Math.max(-180, n)));
                    }}
                    className="w-20 rounded-lg border border-plum/25 bg-card px-2 py-1 text-sm tabular-nums text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
                    aria-label="Exact angle in degrees"
                  />
                  <span aria-hidden="true">degrees</span>
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
                  Flip
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => set("flipH", !ops.flipH)}
                    aria-pressed={ops.flipH}
                    className={chip(ops.flipH)}
                  >
                    <span className="flex items-center gap-1.5">
                      <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Left to right
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => set("flipV", !ops.flipV)}
                    aria-pressed={ops.flipV}
                    className={chip(ops.flipV)}
                  >
                    <span className="flex items-center gap-1.5">
                      <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Top to bottom
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
                  Colour
                </span>
                <div className="flex flex-wrap gap-2">
                  {FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => set("filter", f.id as FilterId)}
                      aria-pressed={ops.filter === f.id}
                      className={chip(ops.filter === f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink/60">
                  <Sun className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                  Brightness
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    step={1}
                    value={ops.brightness}
                    onChange={(e) => set("brightness", Number(e.target.value))}
                    className={slider}
                    aria-label="Brightness"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink/60">
                  <Contrast className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
                  Contrast
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    step={1}
                    value={ops.contrast}
                    onChange={(e) => set("contrast", Number(e.target.value))}
                    className={slider}
                    aria-label="Contrast"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-plum/15 pt-4">
            <button
              type="button"
              onClick={confirm}
              disabled={rendering || busy}
              className="flex min-h-10 items-center gap-2 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 active:scale-[0.96] disabled:opacity-60 motion-reduce:transition-none"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Use this picture
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="min-h-10 rounded-lg border border-plum/30 px-4 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
            >
              Cancel
            </button>
            {moved ? (
              <button
                type="button"
                onClick={() => {
                  setOps(DEFAULT_OPS);
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                className="min-h-10 rounded-lg px-3 py-2 text-sm font-medium text-plum underline underline-offset-4"
              >
                Reset everything
              </button>
            ) : (
              <span className="text-xs text-ink/60">
                {fileName ? `${fileName} — nothing changed yet` : null}
              </span>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
