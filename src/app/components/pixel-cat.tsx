"use client";

import { useEffect, useRef } from "react";
import { spring, waapi } from "animejs";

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

    // Easter egg: type "meow" anywhere and the cat bursts apart, then springs back.
    let typed = "";
    let lastKey = 0;
    let exploding = false;
    let reassembleTimer: number;
    const bubble = root.parentElement?.querySelector<HTMLElement>(".cat-meow");

    const explode = () => {
      if (exploding || !root.offsetParent) return; // already going, or cat hidden (small screens)
      exploding = true;
      const size = root.clientWidth / COLS; // one pixel cell in px
      const burst = new Map<Element, { x: number; y: number; r: number }>();
      all.forEach((el) => {
        const [r, c] = pos(el);
        const angle = Math.atan2(r - cr, c - cc) + (Math.random() - 0.5) * 1.2;
        const dist = size * (2.5 + Math.random() * 4.5);
        burst.set(el, {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - size * 2, // a bit upwards: it jumped
          r: (Math.random() - 0.5) * 540,
        });
      });
      const get = (el: Element) => burst.get(el)!;

      waapi.animate(all, {
        x: (el: Element) => ["0px", `${get(el).x}px`],
        y: (el: Element) => ["0px", `${get(el).y}px`],
        rotate: (el: Element) => ["0deg", `${get(el).r}deg`],
        duration: 550,
        ease: "outExpo",
      });
      if (bubble) {
        waapi.animate(bubble, {
          opacity: [0, 1, 1, 0],
          y: [10, -6, -10, -18],
          scale: [0.6, 1.1, 1, 1],
          duration: 1400,
          ease: "outQuad",
        });
      }

      reassembleTimer = window.setTimeout(() => {
        const home = waapi.animate(all, {
          x: (el: Element) => [`${get(el).x}px`, "0px"],
          y: (el: Element) => [`${get(el).y}px`, "0px"],
          rotate: (el: Element) => [`${get(el).r}deg`, "0deg"],
          delay: () => Math.random() * 220,
          ease: spring({ bounce: 0.45, duration: 900 }),
        });
        home.then(() => {
          // Tidy up the finished burst so later blinks/ripples start clean.
          all.forEach((el) =>
            el.getAnimations().forEach((a) => {
              const props = Object.keys((a.effect as KeyframeEffect).getKeyframes()[0] ?? {});
              if (props.some((p) => p === "translate" || p === "rotate" || p.startsWith("--"))) a.cancel();
            })
          );
          exploding = false;
        });
      }, 550 + 380);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable='true']")) return;
      const now = performance.now();
      if (now - lastKey > 1500) typed = ""; // letters have to come in a row
      lastKey = now;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "meow") {
        typed = "";
        explode();
      }
    };

    root.addEventListener("click", onClick);
    root.addEventListener("pointerover", onOver);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(reassembleTimer);
      window.removeEventListener("keydown", onKey);
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointerover", onOver);
      all.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    };
  }, []);

  return (
    <div className="relative flex select-none flex-col items-center gap-4">
      <span
        aria-hidden
        className="cat-meow pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-full bg-fg px-3 py-1 font-mono text-sm font-bold text-bg opacity-0"
      >
        meow!
      </span>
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
