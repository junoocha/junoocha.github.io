"use client";

import { useEffect, useRef } from "react";
import { waapi } from "animejs";

// # = fur, o = eye, n = nose, . = empty
const ART = [
  "..#.......#..",
  ".###.....###.",
  ".####...####.",
  ".###########.",
  "#############",
  "###oo###oo###",
  "###oo###oo###",
  "#############",
  "######n######",
  "#####.#.#####",
  ".###########.",
  "..#########..",
];
const COLS = ART[0].length;
const FUR_OPACITY = 0.3;

const pixels = ART.flatMap((line, r) =>
  [...line].map((k, c) => ({ k, r, c })).filter((p) => p.k !== ".")
);

/**
 * A pixel-art cat. Everything runs through anime.js's WAAPI mode, so the
 * browser animates it on the compositor (transform + opacity only) and it
 * stays smooth even while the page is busy.
 */
export default function PixelCat() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = root.querySelectorAll<HTMLElement>("[data-k]");
    const eyes = root.querySelectorAll<HTMLElement>('[data-k="o"]');
    const pos = (el: Element) => {
      const d = (el as HTMLElement).dataset;
      return [Number(d.r), Number(d.c)];
    };

    // Pixels pop in from the middle.
    const [cr, cc] = [ART.length / 2, COLS / 2];
    waapi.animate(all, {
      scale: [0, 1],
      opacity: [0, (el: Element) => ((el as HTMLElement).dataset.k === "#" ? FUR_OPACITY : 1)],
      duration: 500,
      delay: (el: Element) => {
        const [r, c] = pos(el);
        return 1100 + Math.hypot(r - cr, c - cc) * 45;
      },
      ease: "outBack(2)",
    });

    // Blink every few seconds.
    let blinkTimer: number;
    const blink = () => {
      waapi.animate(eyes, { scaleY: [1, 0.1, 1], duration: 260, ease: "inOutQuad" });
      blinkTimer = window.setTimeout(blink, 2800 + Math.random() * 2600);
    };
    blinkTimer = window.setTimeout(blink, 2600);

    // Click a pixel: ripple outwards from it.
    const onClick = (e: MouseEvent) => {
      const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-k]");
      if (!hit) return;
      const [hr, hc] = pos(hit);
      waapi.animate(all, {
        scale: [1, 1.35, 1],
        opacity: (el: Element) =>
          (el as HTMLElement).dataset.k === "#" ? [FUR_OPACITY, 1, FUR_OPACITY] : [1, 1, 1],
        duration: 700,
        delay: (el: Element) => {
          const [r, c] = pos(el);
          return Math.hypot(r - hr, c - hc) * 40;
        },
        ease: "inOutSine",
      });
    };

    // Hover = petting: the pixel under the cursor does a little hop.
    const onOver = (e: PointerEvent) => {
      const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-k]");
      if (hit) waapi.animate(hit, { scale: [1, 1.5, 1], duration: 350, ease: "outQuad" });
    };

    root.addEventListener("click", onClick);
    root.addEventListener("pointerover", onOver);
    return () => {
      window.clearTimeout(blinkTimer);
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerover", onOver);
      all.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    };
  }, []);

  return (
    <div className="flex select-none flex-col items-center gap-4">
      <div
        ref={ref}
        role="img"
        aria-label="Pixel-art cat"
        className="grid w-full max-w-95 cursor-pointer gap-1.5"
        style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
      >
        {pixels.map(({ k, r, c }) => (
          <span
            key={`${r}-${c}`}
            data-k={k}
            data-r={r}
            data-c={c}
            className={`aspect-square rounded-sm will-change-transform ${
              k === "o" ? "bg-fg" : "bg-accent"
            }`}
            style={{
              gridRow: r + 1,
              gridColumn: c + 1,
              opacity: k === "#" ? FUR_OPACITY : 1,
            }}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-muted/70">
        one of the two cats in charge. (click / pet)
      </p>
    </div>
  );
}
