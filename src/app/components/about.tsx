"use client";

import { useRef } from "react";
import { animate, createDraggable, stagger, utils } from "animejs";
import { onReveal, useAnime } from "../lib/use-anime";
import { profile, toolkit } from "../data";
import SectionHeading from "./section-heading";

export default function About() {
  const ref = useRef<HTMLElement>(null);

  useAnime(ref, () => {
    animate(".about-bio p", {
      opacity: [0, 1],
      y: [30, 0],
      duration: 1000,
      delay: stagger(120),
      ease: "outExpo",
      autoplay: onReveal(".about-bio", "85% start"),
    });

    utils.set(".toolkit", { opacity: 1 });
    utils.set(".toolkit li", { opacity: 0 });
    animate(".toolkit li", {
      opacity: [0, 1],
      scale: [0.4, 1],
      duration: 700,
      delay: stagger(45, { from: "random" }),
      ease: "outBack(2)",
      autoplay: onReveal(".toolkit", "85% start"),
    });

    // Chips can be flung around inside the box, then spring home.
    const box = ref.current!.querySelector<HTMLElement>(".toolkit")!;
    const chips = utils.$(".chip").map((chip) =>
      createDraggable(chip, {
        container: box,
        snap: [0],
        releaseStiffness: 120,
        releaseDamping: 12,
        cursor: { onHover: "grab", onGrab: "grabbing" },
      })
    );

    return () => chips.forEach((c) => c.revert());
  });

  return (
    <section ref={ref} id="about" className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
      <SectionHeading index="01" label="about" title="A bit about me" />

      <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="about-bio space-y-6 text-lg leading-relaxed text-muted">
          {profile.bio.map((p, i) => (
            <p key={i} data-reveal>
              {p}
            </p>
          ))}
        </div>

        <div>
          <ul
            data-reveal
            className="toolkit relative select-none flex flex-wrap gap-2.5 rounded-2xl border border-line bg-surface p-5"
            aria-label="Languages and tools I use"
          >
            {toolkit.map((t) => (
              <li key={t.name}>
                <span className="chip flex touch-none select-none items-center gap-2 rounded-full border border-line bg-surface-2 py-2 pl-2.5 pr-4 text-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.icon}
                    alt=""
                    className="h-6 w-6 rounded-full bg-fg p-1"
                    draggable={false}
                  />
                  {t.name}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 select-none font-mono text-xs text-muted/70">
            my toolkit (go on, fling one)
          </p>
        </div>
      </div>
    </section>
  );
}
