"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, spring, utils } from "animejs";

interface Props {
  title: string;
  images: string[];
  startIndex: number;
  onClose: () => void;
}

/**
 * Full-screen image viewer. The current image sits in the middle, its
 * neighbours peek in blurred on either side (click them to jump), and
 * anime.js springs everything into place when the index changes.
 */
export default function Gallery({ title, images, startIndex, onClose }: Props) {
  const [index, setIndex] = useState(startIndex);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const placed = useRef(false);
  const closing = useRef(false);
  const n = images.length;

  const reduce = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduce()) return onClose();
    animate(panelRef.current!, { opacity: 0, scale: 0.96, duration: 220, ease: "inQuad" });
    animate(rootRef.current!, {
      opacity: 0,
      duration: 260,
      ease: "inQuad",
      onComplete: () => onClose(),
    });
  }, [onClose]);

  // Place slides around the current index (like the old carousel).
  const place = useCallback(
    (instant: boolean) => {
      const stage = stageRef.current;
      if (!stage) return;
      const w = stage.clientWidth;
      const narrow = w < 640;
      slideRefs.current.forEach((el, i) => {
        if (!el) return;
        let o = (i - index + n) % n;
        if (o > n / 2) o -= n;
        const center = o === 0;
        const props = {
          x: o * w * (narrow ? 0.92 : 0.56),
          scale: center ? 1 : 0.7,
          opacity: center ? 1 : Math.abs(o) > 1 || narrow ? 0 : 0.3,
        };
        el.style.zIndex = center ? "2" : "1";
        el.dataset.center = String(center);
        if (instant || reduce()) utils.set(el, props);
        else animate(el, { ...props, ease: spring({ bounce: 0.18, duration: 650 }) });
      });
    },
    [index, n]
  );

  useLayoutEffect(() => {
    place(!placed.current);
    placed.current = true;
  }, [place]);

  useEffect(() => {
    const onResize = () => place(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [place]);

  // Open animation, scroll lock, focus handling.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();

    if (!reduce()) {
      animate(rootRef.current!, { opacity: [0, 1], duration: 300, ease: "outQuad" });
      animate(panelRef.current!, {
        opacity: [0, 1],
        scale: [0.94, 1],
        duration: 500,
        ease: "outExpo",
      });
    }

    return () => {
      html.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, []);

  // Keyboard: Esc closes, arrows navigate, Tab stays inside the dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && rootRef.current) {
        const f = rootRef.current.querySelectorAll<HTMLElement>("button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  // Swipe on touch screens.
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    swiped.current = false;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 50) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} gallery`}
      className="fixed inset-0 z-100 flex flex-col bg-black/92"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div ref={panelRef} className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <div>
            <p className="font-semibold">{title}</p>
            <p aria-live="polite" className="font-mono text-xs text-muted">
              {index + 1} / {n}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close gallery"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-xl transition-colors hover:border-accent hover:text-accent"
          >
            ×
          </button>
        </div>

        <div
          ref={stageRef}
          className="relative min-h-0 flex-1 touch-pan-y select-none overflow-hidden"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onClick={(e) =>
            e.target === e.currentTarget && !swiped.current && close()
          }
        >
          {images.map((src, i) => (
            <div
              key={src}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 sm:px-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${title} screenshot ${i + 1} of ${n}`}
                draggable={false}
                onClick={() => i !== index && setIndex(i)}
                className={`pointer-events-auto max-h-full max-w-full rounded-xl border border-line object-contain shadow-2xl sm:max-w-[62vw] ${
                  i === index ? "" : "cursor-pointer"
                }`}
              />
            </div>
          ))}

          {n > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-bg/80 text-lg transition-colors hover:border-accent hover:text-accent sm:left-6"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-bg/80 text-lg transition-colors hover:border-accent hover:text-accent sm:right-6"
              >
                →
              </button>
            </>
          )}
        </div>

        {n > 1 && (
          <div className="flex justify-center gap-2 px-4 py-5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`overflow-hidden rounded-lg border-2 transition-all ${
                  i === index
                    ? "border-accent opacity-100"
                    : "border-transparent opacity-45 hover:opacity-80"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-12 w-20 object-cover sm:h-14 sm:w-24" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
