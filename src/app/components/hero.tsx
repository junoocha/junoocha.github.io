"use client";

import { useRef } from "react";
import {
  animate,
  createDrawable,
  createTimeline,
  scrambleText,
  splitText,
  stagger,
  utils,
} from "animejs";
import { useAnime } from "../lib/use-anime";
import { profile } from "../data";
import PixelCat from "./pixel-cat";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  // Intro sequence.
  useAnime(rootRef, () => {
    const name = splitText(".hero-name", { chars: { wrap: "clip" } });
    const underline = createDrawable(".hero-underline path");

    utils.set([".hero-name", ".hero-underline"], { opacity: 1 });

    const tl = createTimeline({ defaults: { ease: "outExpo" } })
      .add(".hero-hello", {
        opacity: [0, 1],
        innerHTML: scrambleText({ chars: "lowercase", cursor: "▌" }),
        duration: 700,
      })
      .add(
        name.chars,
        { y: ["110%", "0%"], duration: 1100, delay: stagger(45) },
        "-=350"
      )
      .add(underline, { draw: ["0 0", "0 1"], duration: 900, ease: "inOutQuart" }, "-=600")
      .add(
        [".hero-role", ".hero-intro", ".hero-cta", ".hero-foot"],
        { opacity: [0, 1], y: [24, 0], duration: 900, delay: stagger(110) },
        "-=700"
      );

    // Cycle the role line with scrambled text.
    let i = 0;
    const role = document.querySelector<HTMLElement>(".hero-role-text");
    const interval = window.setInterval(() => {
      if (!role || document.hidden) return;
      i = (i + 1) % profile.roles.length;
      animate(role, {
        innerHTML: scrambleText({
          text: profile.roles[i],
          chars: "lowercase",
          settleDuration: 260,
        }),
      });
    }, 3200);

    return () => {
      tl.revert();
      name.revert();
      window.clearInterval(interval);
      if (role) role.textContent = profile.roles[0];
    };
  });

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative flex min-h-svh items-center overflow-x-clip"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-16 px-6 pt-16 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <p
            data-reveal
            className="hero-hello select-none mb-4 font-mono text-sm text-accent sm:text-base"
          >
            hey hey! i&apos;m
          </p>

          <div className="inline-block">
            <h1
              data-reveal
              className="hero-name select-none text-6xl font-bold leading-[0.95] tracking-tight sm:text-8xl xl:text-9xl"
            >
              {profile.name}
            </h1>
            <svg
              data-reveal
              aria-hidden
              className="hero-underline mt-2 h-4 w-full text-accent sm:h-6"
              viewBox="0 0 400 24"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M3 16 C 60 4, 110 22, 170 12 S 280 4, 330 14 S 380 18, 397 8"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p data-reveal className="hero-role mt-8 text-2xl text-muted sm:text-3xl">
            <span className="sr-only">{profile.roles.join(", ")}</span>
            <span aria-hidden>
              a{" "}
              <span className="hero-role-text font-medium text-fg">
                {profile.roles[0]}
              </span>
            </span>
          </p>

          <p
            data-reveal
            className="hero-intro mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            {profile.intro}
          </p>

          <div data-reveal className="hero-cta select-none mt-10 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="rounded-full bg-accent px-6 py-3 font-semibold text-bg transition-transform hover:-translate-y-0.5"
            >
              See my work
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
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-line px-6 py-3 font-semibold transition-colors hover:border-fg"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <div className="hidden lg:block">
          <PixelCat />
        </div>
      </div>

      <div
        data-reveal
        className="hero-foot pointer-events-none select-none absolute inset-x-0 bottom-6 mx-auto max-w-7xl px-6 font-mono text-xs text-muted/70"
      >
        scroll ↓
      </div>
    </section>
  );
}
