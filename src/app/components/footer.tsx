"use client";

import { useRef } from "react";
import { animate, splitText, stagger, utils } from "animejs";
import { onReveal, useAnime } from "../lib/use-anime";
import { profile } from "../data";

export default function Footer() {
  const ref = useRef<HTMLElement>(null);

  useAnime(ref, () => {
    const split = splitText(".ft-title", { chars: { wrap: "clip" } });
    utils.set(".ft-title", { opacity: 1 });

    animate(split.chars, {
      y: ["110%", "0%"],
      duration: 1000,
      delay: stagger(30, { from: "center" }),
      ease: "outExpo",
      autoplay: onReveal(".ft-title", "90% start"),
    });

    animate(".ft-rest", {
      opacity: [0, 1],
      y: [20, 0],
      duration: 900,
      delay: stagger(100, { start: 400 }),
      ease: "outExpo",
      autoplay: onReveal(".ft-title", "90% start"),
    });

    // Letters hop when you hover them.
    const hop = (e: Event) =>
      animate(e.currentTarget as HTMLElement, {
        y: [{ to: "-0.18em", duration: 180, ease: "outQuad" }, { to: 0, duration: 500, ease: "outBounce" }],
        color: [{ to: "#ff6b6b", duration: 150 }, { to: "#ededed", duration: 900 }],
      });
    split.chars.forEach((c: HTMLElement) => c.addEventListener("pointerenter", hop));

    return () => {
      split.chars.forEach((c: HTMLElement) => c.removeEventListener("pointerenter", hop));
      split.revert();
    };
  });

  return (
    <footer ref={ref} className="border-t border-line">
      <div className="mx-auto max-w-7xl px-6 pb-10 pt-24 sm:pt-32">
        <p data-reveal className="ft-rest mb-4 select-none font-mono text-sm text-accent">
          04 / contact
        </p>
        <h2
          data-reveal
          className="ft-title select-none text-5xl font-bold tracking-tight sm:text-7xl"
        >
          Say hey!
        </h2>
        <p data-reveal className="ft-rest mt-6 max-w-lg text-lg text-muted">
          Got a role, a project, or just want to swap manga recs? Hit me up,
          my LinkedIn DMs are always open.
        </p>
        <div data-reveal className="ft-rest mt-8 flex select-none flex-wrap gap-3">
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-accent px-6 py-3 font-semibold text-bg transition-transform hover:-translate-y-0.5"
          >
            Message me on LinkedIn
          </a>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-fg"
          >
            GitHub
          </a>
          <a
            href={profile.links.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-fg"
          >
            Resume
          </a>
        </div>

        <div className="mt-24 flex select-none flex-col gap-3 border-t border-line pt-6 font-mono text-xs text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Caleb Cha</span>
          <a
            href="https://animejs.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 transition-colors hover:text-fg"
          >
            built with Next.js +
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/animejslogo.png" alt="anime.js" className="h-4 w-auto" />
            v4
          </a>
        </div>
      </div>
    </footer>
  );
}
