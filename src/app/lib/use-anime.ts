"use client";

import { useEffect, useRef, type DependencyList, type RefObject } from "react";
import { createScope, onScroll, type Scope } from "animejs";

/**
 * Play an animation once when `target` scrolls into view.
 * sync: "play" matters: the default ("play pause") freezes the animation
 * half-way if you scroll past it before it finishes.
 */
export const onReveal = (
  target: string | Element,
  enter: string = "85% start"
) => onScroll({ target, enter, sync: "play", repeat: false });

type Setup = (scope: Scope) => void | (() => void);

/**
 * Runs anime.js code inside a scope bound to `root`:
 * - string selectors in `setup` only match elements inside `root`
 * - every animation / observer / split created in it is reverted on unmount
 * - skipped entirely when the visitor prefers reduced motion (content stays
 *   visible because the CSS only hides [data-reveal] under no-preference)
 */
export function useAnime(
  root: RefObject<HTMLElement | null>,
  setup: Setup,
  deps: DependencyList = []
) {
  const setupRef = useRef(setup);
  setupRef.current = setup;

  useEffect(() => {
    const scope = createScope({
      root,
      mediaQueries: { reduce: "(prefers-reduced-motion: reduce)" },
    }).add((self) => {
      if (!self || self.matches.reduce) return;
      return setupRef.current(self);
    });
    return () => {
      scope.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
