import { useCallback, useEffect, useState } from "react";

// The first-visit intro: the hero assembles from wireframe boxes into the
// finished page (the CSS lives under "THE INTRO" in src/index.css).
//
// - Once per browser: a localStorage flag, written as soon as the intro
//   starts, so a reload never replays it. A storage error counts as seen.
// - Never for reduced-motion visitors, and never when the first view is the
//   classic page opened at a #hash, where the hero is not on screen.
// - Skip, Esc, any key, a click, a tap or a scroll ends it at once.

const INTRO_KEY = "portfolio-intro-seen";

/** The whole assembly. Matches the last delays in index.css. */
const INTRO_MS = 2200;
/** The fade that hands an OS view over from the intro layer. */
const LEAVE_MS = 360;

export type IntroPhase = "off" | "playing" | "leaving";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isFirstVisit() {
  try {
    return localStorage.getItem(INTRO_KEY) === null;
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    localStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Storage is off; the intro simply plays again next time.
  }
}

/**
 * `blocked` is read on the first render only: pass whether the intro would
 * play somewhere the visitor cannot see it.
 */
export function useIntro(blocked: boolean) {
  const [phase, setPhase] = useState<IntroPhase>(() => {
    if (typeof window === "undefined" || blocked) return "off";
    return isFirstVisit() && !prefersReducedMotion() ? "playing" : "off";
  });

  const skip = useCallback(() => setPhase("off"), []);
  const replay = useCallback(() => setPhase("playing"), []);

  useEffect(() => {
    if (phase === "playing") {
      markSeen();
      const timer = window.setTimeout(() => setPhase("leaving"), INTRO_MS);
      // Any deliberate input ends it. React runs this effect inside the
      // keydown that picked "Replay intro" in the command palette, while
      // that event is still bubbling to window, so events older than the
      // start are ignored.
      const startedAt = performance.now();
      const onInput = (e: Event) => {
        if (e.timeStamp > startedAt) skip();
      };
      const events = ["keydown", "pointerdown", "wheel", "touchmove"] as const;
      events.forEach((e) => window.addEventListener(e, onInput, { passive: true }));
      return () => {
        window.clearTimeout(timer);
        events.forEach((e) => window.removeEventListener(e, onInput));
      };
    }
    if (phase === "leaving") {
      const timer = window.setTimeout(() => setPhase("off"), LEAVE_MS);
      return () => window.clearTimeout(timer);
    }
  }, [phase, skip]);

  return { phase, skip, replay };
}
