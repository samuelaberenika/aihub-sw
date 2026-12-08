"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Move, RotateCcw, RotateCw, X, ZoomIn } from "lucide-react";
import { rotateToDataUrl } from "@/lib/dashboard-prefs";
import { cn } from "@/lib/utils";

/**
 * Choosing which part of a picture becomes the avatar.
 *
 * The avatar is a circle, so the crop is shown through a circle, and the circle is
 * drawn with a ring and a dimmed surround. Without that the boundary is invisible:
 * a circle of picture on a white panel has no edge you can line anything up against.
 *
 * The picture always covers the circle. It opens centred and filling; dragging moves
 * it, the slider magnifies it, the rotation slider turns it, and the arrow keys
 * nudge it for anyone not using a pointer. Doing nothing keeps the middle.
 *
 * Rotation is baked into a new working copy rather than applied as a CSS transform,
 * so the rectangle under the circle stays an upright rectangle of real pixels — see
 * `rotateToDataUrl`. The cropper's arithmetic therefore never has to know about
 * angles, and the source it hands back on confirm is the turned copy.
 *
 * The maths is the usual one for a viewport over an image. The displayed scale `s`
 * is the base scale that makes the picture cover the circle times the zoom; the
 * source rectangle is the part of the picture sitting under the circle.
 */
export type CropRect = { sx: number; sy: number; sw: number };

const VIEW = 220; // the circle, in pixels — sized to fit the picture panel's column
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
  const [workingSrc, setWorkingSrc] = useState(src);
  const [turning, setTurning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [natural, setNatural] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  // Turning the picture makes a new copy to work from. Debounced, because a slider
  // fires continuously and re-drawing a photograph on every step would be felt.
  useEffect(() => {
    let cancelled = false;
    if (rotation === 0) {
      setWorkingSrc(src);
      setTurning(false);
      return;
    }
    setTurning(true);
    const timer = window.setTimeout(() => {
      rotateToDataUrl(src, rotation)
        .then((url) => {
          if (!cancelled) setWorkingSrc(url);
        })
        .catch(() => {
          if (!cancelled) setWorkingSrc(src);
        })
        .finally(() => {
          if (!cancelled) setTurning(false);
        });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [src, rotation]);

  // a turn changes the shape, so the old position no longer means anything
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
  }, [workingSrc]);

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

  const confirm = () => {
    if (!natural.w || !natural.h) return;
    // the viewport's top-left corner, in the picture's own pixels
    const sx = natural.w / 2 - VIEW / (2 * scale) - offset.x / scale;
    const sy = natural.h / 2 - VIEW / (2 * scale) - offset.y / scale;
    onConfirm({ sx, sy, sw: VIEW / scale }, workingSrc);
  };

  const turn = (by: number) => {
    // keep it inside -180..180 so the slider and the number agree with the picture
    setRotation((r) => {
      let next = r + by;
      while (next > 180) next -= 360;
      while (next < -180) next += 360;
      return next;
    });
  };

  const moved = zoom !== 1 || rotation !== 0 || offset.x !== 0 || offset.y !== 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Position your picture"
      className="mt-4 rounded-xl border border-plum/25 bg-white p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Position your picture</h3>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-8 w-8 items-center justify-center rounded-md text-ink/70 transition-colors hover:bg-plum/10"
        >
          <span className="sr-only">Cancel</span>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-1 text-xs text-ink/70">
        Drag to move, use the sliders to make it bigger or turn it. Leave it alone to keep the middle
        of the picture.
      </p>

      <div className="mt-3 flex flex-col items-center gap-3">
        {/* the stage. The circle is the crop: what is inside the ring is what the
            avatar becomes, and everything outside it is dimmed so the edge is
            visible against any picture */}
        <div className="overflow-hidden rounded-3xl">
          <div
            tabIndex={0}
            role="application"
            aria-label="Picture position. Drag with a pointer, or use the arrow keys to nudge."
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
            <div className="absolute inset-0 overflow-hidden rounded-full bg-periwinkle/40">
              {workingSrc ? (
                // eslint-disable-next-line @next/next/no-img-element -- data or object URL, nothing to optimise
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
                  // max-w-none is load-bearing: Tailwind's preflight caps images at
                  // max-width 100%, which would pin the picture to the width of the
                  // circle and make the zoom do nothing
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

        <div className="flex w-full max-w-xs flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-ink">
            <ZoomIn className="h-4 w-4 shrink-0 text-plum" aria-hidden="true" />
            <span className="sr-only">Zoom</span>
            <input
              type="range"
              min={1}
              max={MAX_ZOOM}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="h-1.5 w-full accent-plum"
              aria-label="Zoom"
            />
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => turn(-90)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-plum/25 text-plum transition-colors hover:bg-plum/10"
            >
              <span className="sr-only">Turn 90 degrees to the left</span>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="h-1.5 w-full accent-plum"
              aria-label="Turn the picture"
            />
            <button
              type="button"
              onClick={() => turn(90)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-plum/25 text-plum transition-colors hover:bg-plum/10"
            >
              <span className="sr-only">Turn 90 degrees to the right</span>
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="w-12 shrink-0 text-right text-xs tabular-nums text-ink/70">
              {rotation}°
            </span>
          </div>

          <span role="status" aria-live="polite" className="text-xs text-ink/60">
            {turning ? "Turning the picture…" : null}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={confirm}
          // while a turn is still being drawn the working copy is the old one
          disabled={turning}
          className="flex min-h-10 items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-plum/90 active:scale-[0.96] disabled:opacity-60 motion-reduce:transition-none"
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
              setZoom(1);
              setRotation(0);
              setOffset({ x: 0, y: 0 });
            }}
            className="flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-plum underline underline-offset-4"
          >
            <Move className="h-4 w-4" aria-hidden="true" />
            Back to the middle
          </button>
        ) : (
          <span className="text-xs text-ink/60">
            {fileName ? `${fileName} — nothing moved yet` : null}
          </span>
        )}
      </div>
    </div>
  );
}
