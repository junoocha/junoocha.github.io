"use client";

import { useRef } from "react";
import {
  createTimeline,
  scrambleText,
  splitText,
  stagger,
  utils,
} from "animejs";
import { onReveal, useAnime } from "../lib/use-anime";

interface Props {
  index: string;
  label: string;
  title: string;
}

/** "01 / about" label + big title; the label scrambles in and the title words rise as it scrolls into view. */
export default function SectionHeading({ index, label, title }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useAnime(ref, () => {
    const split = splitText(".sh-title", { words: { wrap: "clip" } });
    utils.set(".sh-title", { opacity: 1 });

    const tl = createTimeline({
      defaults: { ease: "outExpo" },
      autoplay: onReveal(ref.current!, "85% start"),
    })
      .add(".sh-label", {
        opacity: [0, 1],
        innerHTML: scrambleText({ chars: "lowercase" }),
        duration: 600,
      })
      .add(
        split.words,
        { y: ["105%", "0%"], duration: 1000, delay: stagger(70) },
        "-=400"
      );

    return () => {
      tl.revert();
      split.revert();
    };
  });

  return (
    <div ref={ref} className="mb-12 select-none sm:mb-16">
      <p data-reveal className="sh-label mb-3 font-mono text-sm text-accent">
        {index} / {label}
      </p>
      <h2
        data-reveal
        className="sh-title text-4xl font-bold tracking-tight sm:text-6xl"
      >
        {title}
      </h2>
    </div>
  );
}
