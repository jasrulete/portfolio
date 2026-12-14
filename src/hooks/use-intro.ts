import { createContext, useCallback, useContext, useEffect, useState, type CSSProperties } from "react";

// The first-visit intro: the departure board assembles and flips into the
// finished page (src/components/intro.tsx; beats in INTRO_BEATS below).
//
// - Once per browser: a localStorage flag, written as soon as the intro
//   starts, so a reload never replays it. A storage error counts as seen.
// - Never for reduced-motion visitors, and never when the first view is the
//   classic page opened at a #hash, where the hero is not on screen.
// - Skip, Esc, any key, a click, a tap or a scroll ends it at once.

const INTRO_KEY = "portfolio-intro-seen";

/**
 * When each part of the intro starts, in ms from its start. Every beat, in
 * JavaScript and in CSS, reads from here, so the timings live in one place.
 */
export const INTRO_BEATS = {
  modules: 0,
  nav: 600,
  develop: 900,
  rows: 1100,
  tests: 1450,
  status: 1550,
  osRow: 1800,
  end: 2200,
} as const;

/** The whole intro. */
const INTRO_MS = INTRO_BEATS.end;

/** The CSS beats' timings, set inline on each `.intro` wrapper (index.css, "THE INTRO"). */
export const INTRO_VARS = { "--beat-develop": `${INTRO_BEATS.develop}ms` } as CSSProperties;
/** The fade that hands an OS view over from the intro layer. */
const LEAVE_MS = 360;

export type IntroPhase = "off" | "playing" | "leaving";

/**
 * The intro's phase and the `performance.now()` at which it started playing,
 * provided by App.tsx, so a flap row can time its beat against the same
 * clock however late it mounts.
 */
export const IntroContext = createContext<{ phase: IntroPhase; startedAt: number }>({
  phase: "off",
  startedAt: 0,
});

/**
 * Where a beat at `atMs` stands: "done" when no intro is playing (or there
 * is no beat), "waiting" while the intro has not reached it, "play" once it
 * has.
 */
export function useIntroBeat(atMs?: number): "waiting" | "play" | "done" {
  const { phase, startedAt } = useContext(IntroContext);
  const active = phase === "playing" && atMs !== undefined;
  const due = active ? startedAt + atMs : 0;
  // The beat reached, keyed by its due time, so a replay starts over.
  const [reached, setReached] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setReached(due), Math.max(0, due - performance.now()));
    return () => window.clearTimeout(timer);
  }, [active, due]);

  if (!active) return "done";
  return reached === due ? "play" : "waiting";
}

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

  // When the intro started playing, on the performance.now() clock.
  const [startedAt, setStartedAt] = useState(() =>
    typeof performance === "undefined" ? 0 : performance.now(),
  );

  const skip = useCallback(() => setPhase("off"), []);
  const replay = useCallback(() => {
    setStartedAt(performance.now());
    setPhase("playing");
  }, []);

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

  return { phase, startedAt, skip, replay };
}
