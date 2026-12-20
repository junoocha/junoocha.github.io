"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  animate,
  createAnimatable,
  createLayout,
  stagger,
  utils,
  type AutoLayout,
} from "animejs";
import { onReveal, useAnime } from "../lib/use-anime";
import { projects, type Project } from "../data";
import SectionHeading from "./section-heading";
import Gallery from "./gallery";

// Each GIF is downloaded once, then reused for every hover.
const gifCache = new Map<string, Promise<Blob>>();
const loadGif = (src: string) => {
  if (!gifCache.has(src)) gifCache.set(src, fetch(src).then((r) => r.blob()));
  return gifCache.get(src)!;
};

/**
 * Plays a GIF from its first frame while hovered and drops back to the poster
 * on leave. A fresh blob URL per hover is what makes the browser restart the
 * animation instead of resuming wherever it was.
 */
function useGifOnHover(src?: string) {
  const [playing, setPlaying] = useState<string | null>(null);
  const hovering = useRef(false);

  const stop = useCallback(() => {
    hovering.current = false;
    setPlaying((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  }, []);

  const start = useCallback(() => {
    if (!src) return;
    hovering.current = true;
    loadGif(src).then((blob) => {
      if (!hovering.current) return; // left before it finished loading
      setPlaying(URL.createObjectURL(blob));
    });
  }, [src]);

  useEffect(() => stop, [stop]);
  return { playing, start, stop };
}

/** Every image for a project: the animated preview first, then the rest. */
const allImages = (p: Project) => {
  const main = p.preview ?? p.cover;
  return [main, ...p.gallery.filter((g) => g !== main)];
};

export default function Projects() {
  const ref = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<AutoLayout | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Warm the hover GIFs once the section is about a screen away, so hover
  // plays instantly. Mouse users only (touch can't hover), and never on
  // data-saver. One at a time, so it doesn't compete with anything else.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        for (const p of projects) {
          if (p.preview) await loadGif(p.preview).catch(() => gifCache.delete(p.preview!));
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useAnime(ref, () => {
    animate(".pc-inner", {
      opacity: [0, 1],
      y: [40, 0],
      duration: 1000,
      delay: stagger(120),
      ease: "outExpo",
      autoplay: onReveal(".project-grid", "85% start"),
    });

    layoutRef.current = createLayout(gridRef.current!, {
      children: ".project-card",
      duration: 650,
      ease: "outExpo",
    });

    return () => {
      layoutRef.current?.revert();
      layoutRef.current = null;
    };
  });

  const toggle = (slug: string) => {
    const next = expanded === slug ? null : slug;
    const apply = () => flushSync(() => setExpanded(next));
    if (layoutRef.current) layoutRef.current.update(apply);
    else apply();

    const card = gridRef.current?.querySelector<HTMLElement>(
      `[data-slug="${slug}"]`
    );
    if (!card) return;
    // Bring the card fully on screen after it grows.
    window.setTimeout(
      () => card.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      next ? 350 : 0
    );
  };

  return (
    <section
      ref={ref}
      id="projects"
      className="mx-auto max-w-7xl px-6 py-20 sm:py-28"
    >
      <SectionHeading index="03" label="projects" title="Things I've built" />

      <div
        ref={gridRef}
        className="project-grid grid grid-flow-row-dense gap-6 md:grid-cols-2"
      >
        {projects.map((p) => (
          <ProjectCard
            key={p.slug}
            project={p}
            open={expanded === p.slug}
            onToggle={() => toggle(p.slug)}
          />
        ))}
      </div>
    </section>
  );
}

function ProjectCard({
  project: p,
  open,
  onToggle,
}: {
  project: Project;
  open: boolean;
  onToggle: () => void;
}) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const images = allImages(p);
  const { playing, start, stop } = useGifOnHover(p.preview);

  // Subtle 3D tilt that follows the cursor (mouse devices only).
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canHover.matches || reduce.matches) return;

    const tilt = createAnimatable(el, {
      rotateX: 600,
      rotateY: 600,
      ease: "out(3)",
    });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tilt.rotateY(px * 8);
      tilt.rotateX(py * -8);
    };
    const leave = () => {
      tilt.rotateX(0);
      tilt.rotateY(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      tilt.revert();
    };
  }, []);

  // Stagger the details in when a card opens.
  useEffect(() => {
    if (!open || !detailRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = detailRef.current.querySelectorAll(".pc-reveal");
    utils.set(items, { opacity: 0 });
    animate(items, {
      opacity: [0, 1],
      y: [16, 0],
      duration: 700,
      delay: stagger(70, { start: 250 }),
      ease: "outExpo",
    });
  }, [open]);

  return (
    <article
      data-slug={p.slug}
      className={`project-card ${open ? "md:col-span-2" : ""}`}
    >
      <div
        data-reveal
        className="pc-inner flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-accent/40"
        onPointerEnter={(e) => e.pointerType === "mouse" && start()}
        onPointerLeave={stop}
      >
        <div className="p-3 pb-0 [perspective:900px]">
          <div
            ref={mediaRef}
            className={`relative select-none overflow-hidden rounded-xl bg-surface-2 ${
              open ? "aspect-[16/8]" : "aspect-[16/10]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.cover}
              alt={`${p.title} screenshot`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            {playing && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={playing}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setViewing(0)}
              aria-label={`Open ${p.title} gallery (${images.length} images)`}
              className="group/zoom absolute inset-0 cursor-zoom-in"
            >
              <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-xs text-fg backdrop-blur transition-colors group-hover/zoom:bg-accent group-hover/zoom:text-bg">
                ⤢ {images.length}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-2xl font-semibold">{p.title}</h3>
            <div className="flex shrink-0 gap-2 pt-1 font-mono text-sm">
              {!p.links.live && !p.links.code && (
                <span className="text-muted/70">private project</span>
              )}
              {p.links.live && !p.links.code && (
                <span className="order-last text-muted/70">code private</span>
              )}
              {p.links.live && (
                <a
                  href={p.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline"
                >
                  live ↗
                </a>
              )}
              {p.links.code && (
                <a
                  href={p.links.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-fg hover:underline"
                >
                  code ↗
                </a>
              )}
            </div>
          </div>
          <p className="mt-2 text-muted">{p.tagline}</p>

          <ul className="mt-4 flex select-none flex-wrap gap-2" aria-label="Built with">
            {p.tech.map((t) => (
              <li
                key={t}
                className="rounded-full border border-line px-2.5 py-1 font-mono text-xs text-muted"
              >
                {t}
              </li>
            ))}
          </ul>

          {open && (
            <div
              ref={detailRef}
              id={`${p.slug}-details`}
              className="mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-[1.1fr_1fr]"
            >
              <ul className="space-y-2.5 text-muted">
                {p.points.map((pt) => (
                  <li key={pt} className="pc-reveal flex gap-3 leading-relaxed">
                    <span
                      aria-hidden
                      className="mt-2.5 h-1 w-3 shrink-0 rounded bg-accent/60"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-2 gap-3">
                {images.slice(1).map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setViewing(i + 1)}
                    aria-label={`View ${p.title} screenshot ${i + 2}`}
                    className="pc-reveal cursor-zoom-in overflow-hidden rounded-lg border border-line transition-colors hover:border-accent"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="aspect-4/3 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={`${p.slug}-details`}
            className="mt-6 self-start font-mono text-sm text-muted transition-colors hover:text-accent"
          >
            {open ? "− close" : "+ details"}
          </button>
        </div>
      </div>
      {viewing !== null && (
        <Gallery
          title={p.title}
          images={images}
          startIndex={viewing}
          onClose={() => setViewing(null)}
        />
      )}
    </article>
  );
}
