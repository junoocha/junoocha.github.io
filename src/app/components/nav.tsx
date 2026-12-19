"use client";

import { useEffect, useRef, useState } from "react";
import { animate, spring, utils } from "animejs";
import { profile } from "../data";

const sections = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
];

export default function Nav() {
  const [active, setActive] = useState<string | null>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Track which section is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const { id } of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // Slide the highlight pill under the active link.
  useEffect(() => {
    const pill = pillRef.current;
    const links = linksRef.current;
    if (!pill || !links) return;

    const link = active
      ? links.querySelector<HTMLElement>(`[data-id="${active}"]`)
      : null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!link) {
      animate(pill, { opacity: 0, duration: 200 });
      return;
    }
    const to = { x: link.offsetLeft, width: link.offsetWidth, opacity: 1 };
    if (reduce) utils.set(pill, to);
    else animate(pill, { ...to, ease: spring({ bounce: 0.25, duration: 450 }) });
  }, [active]);

  // Drop the nav in on load.
  useEffect(() => {
    if (!navRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(navRef.current, {
      y: ["-120%", "0%"],
      opacity: [0, 1],
      delay: 900,
      duration: 900,
      ease: "outExpo",
    });
  }, []);

  return (
    <header
      ref={navRef}
      data-reveal
      className="fixed inset-x-0 top-0 z-50 select-none flex justify-center px-3 pt-3"
    >
      <nav className="flex items-center gap-1 rounded-full border border-line bg-bg/95 p-1.5 shadow-lg shadow-black/30">
        <a
          href="#top"
          className="grid h-8 w-8 place-items-center rounded-full bg-accent font-mono text-xs font-bold text-bg"
          aria-label="Back to top"
        >
          CC
        </a>
        <div ref={linksRef} className="relative flex items-center">
          <span
            ref={pillRef}
            aria-hidden
            className="absolute left-0 top-0 h-full rounded-full bg-surface-2 opacity-0"
          />
          {sections.map((s) => (
            <a
              key={s.id}
              data-id={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className={`relative rounded-full px-3 py-1.5 text-sm transition-colors sm:px-4 ${
                active === s.id ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {s.label}
            </a>
          ))}
        </div>
        <a
          href={profile.links.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-accent/40 px-3 py-1.5 text-sm text-accent transition-colors hover:bg-accent hover:text-bg sm:px-4"
        >
          Resume
        </a>
      </nav>
    </header>
  );
}
