"use client";

import { useRef } from "react";
import { createTimeline, animate, onScroll, stagger, utils } from "animejs";
import { onReveal, useAnime } from "../lib/use-anime";
import { experiences } from "../data";
import SectionHeading from "./section-heading";

export default function Experience() {
  const ref = useRef<HTMLElement>(null);

  useAnime(ref, () => {
    // Rail fills as you scroll through the list.
    utils.set(".exp-progress", { scaleY: 0 });
    utils.set(".exp-dot", { scale: 0 });
    animate(".exp-progress", {
      scaleY: [0, 1],
      ease: "linear",
      autoplay: onScroll({
        target: ".exp-list",
        enter: "75% start",
        leave: "55% end",
        sync: 0.25,
      }),
    });

    // Each entry: dot pops, card slides in, bullets follow.
    utils.$(".exp-item").forEach((item) => {
      const bullets = item.querySelectorAll("li");
      utils.set(bullets, { opacity: 0 });
      createTimeline({
        defaults: { ease: "outExpo" },
        autoplay: onReveal(item, "80% start"),
      })
        .add(item.querySelector(".exp-dot")!, {
          scale: [0, 1],
          duration: 600,
          ease: "outBack(3)",
        })
        .add(
          item.querySelector(".exp-body")!,
          { opacity: [0, 1], x: [-24, 0], duration: 900 },
          "-=450"
        )
        .add(
          bullets,
          { opacity: [0, 1], y: [10, 0], duration: 700, delay: stagger(70) },
          "-=650"
        );
    });
  });

  return (
    <section
      ref={ref}
      id="experience"
      className="mx-auto max-w-7xl px-6 py-20 sm:py-28"
    >
      <SectionHeading index="02" label="experience" title="Where I've worked" />

      <ol className="exp-list relative">
        <div
          aria-hidden
          className="absolute bottom-3 left-[0.4375rem] top-3 w-0.5 overflow-hidden rounded bg-line sm:left-[0.6875rem]"
        >
          <div className="exp-progress h-full w-full origin-top bg-accent" />
        </div>

        {experiences.map((e) => (
          <li
            key={e.company}
            className="exp-item relative pb-16 pl-10 last:pb-0 sm:pl-16"
          >
            <span
              aria-hidden
              className="exp-dot absolute left-0 top-3 h-4 w-4 rounded-full border-[3px] border-accent bg-bg sm:h-6 sm:w-6"
            />
            <div
              data-reveal
              className="exp-body rounded-2xl border border-line bg-surface p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={e.logo}
                  alt=""
                  className="h-12 w-12 rounded-xl bg-white object-contain p-1"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-semibold sm:text-2xl">
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-accent"
                    >
                      {e.company}
                    </a>
                  </h3>
                  <p className="text-muted">
                    {e.role} · {e.location}
                  </p>
                </div>
                <p className="w-full font-mono text-sm text-accent sm:w-auto sm:pt-1.5">
                  {e.period}
                </p>
              </div>
              <ul className="mt-5 space-y-2.5 text-muted">
                {e.points.map((p) => (
                  <li key={p} className="flex gap-3 leading-relaxed">
                    <span aria-hidden className="mt-2.5 h-1 w-3 shrink-0 rounded bg-accent/60" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
