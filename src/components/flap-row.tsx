import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { IntroContext, useIntroBeat } from "../hooks/use-intro";
import { usePrefersReducedMotion } from "../hooks/use-prefers-reduced-motion";
import { FRAME_MS, flapFrames } from "./flap-frames";

/** Each changing cell's top half swings down over 120ms (index.css, "FLAP CELLS"). */
const FLIP: Keyframe[] = [
  { transform: "perspective(2em) rotateX(-90deg)", backgroundColor: "#2a2c31" },
  { transform: "perspective(2em) rotateX(0deg)", backgroundColor: "rgba(42, 44, 49, 0)" },
];
const FLIP_TIMING: KeyframeAnimationOptions = { duration: 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

/**
 * What the row shows: `basis` decides which positions are cells (any
 * non-space) and how they group into words; `display` is the glyph in each.
 * At rest both are the text. While cycling, `basis` covers the old text and
 * the new, so cells neither appear nor vanish mid-cycle. `flip` animates the
 * cells whose glyph just changed.
 */
type Face = { basis: string; display: string; flip: boolean };

const blank = (s: string) => s.replace(/[^ ]/g, " ");

/**
 * A row of split-flap cells (index.css, "FLAP CELLS"). The real text sits
 * beside the cells for assistive tech, which never hears the cells one by
 * one. `decorative` leaves the real text to the caller, for a cell whose
 * spoken form differs (a test count read as "262 API tests").
 *
 * The cells cycle (flap-frames.ts) when:
 * - `introDelayMs` is set: on that intro beat, from blank; before it, blank;
 *   with no intro playing, the text, still.
 * - `trigger="visible"`: once, the first time the row scrolls into view.
 * - the text changes later: from the old text to the new.
 * Under reduced motion the row always shows its text.
 */
export function FlapRow({
  text,
  trigger = "none",
  introDelayMs,
  decorative = false,
  className,
}: {
  /** Final text, set in caps. */
  text: string;
  /** "visible": cycle once on first view. */
  trigger?: "visible" | "none";
  /** The intro beat (INTRO_BEATS) at which this row cycles in. */
  introDelayMs?: number;
  /** True when the caller renders the real text. */
  decorative?: boolean;
  className?: string;
}) {
  const target = text.toUpperCase();
  const reduced = usePrefersReducedMotion();
  const beat = useIntroBeat(introDelayMs);
  const { startedAt } = useContext(IntroContext);
  const intro = introDelayMs !== undefined;

  const [face, setFace] = useState<Face>(() => {
    const hide =
      !reduced &&
      (intro ? beat !== "done" : trigger === "visible" && typeof IntersectionObserver !== "undefined");
    return { basis: target, display: hide ? blank(target) : target, flip: false };
  });

  // The render that ends or skips the intro lands the row too, so the frame
  // that drops `.intro` already shows the text and nothing flips after it.
  const [lastBeat, setLastBeat] = useState(beat);
  if (beat !== lastBeat) {
    setLastBeat(beat);
    if (intro && beat === "done") setFace({ basis: target, display: target, flip: false });
  }

  const rootRef = useRef<HTMLSpanElement>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const displayRef = useRef(face.display);
  const targetRef = useRef(target);
  const seenRef = useRef(false);
  const shownRef = useRef(face.display);

  /** Shows `next`; `flip` animates the cells whose glyph changed. */
  const show = useCallback((next: Omit<Face, "flip">, flip = false) => {
    displayRef.current = next.display;
    setFace((prev) =>
      prev.basis === next.basis && prev.display === next.display && prev.flip === flip
        ? prev
        : { ...next, flip },
    );
  }, []);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
  }, []);

  /** Ends any cycle and shows `to`, still. */
  const land = useCallback(
    (to: string) => {
      stop();
      show({ basis: to, display: to });
    },
    [show, stop],
  );

  /** Cycles from `from` to `to`, frame 0 at `start` on the performance.now() clock. */
  const play = useCallback(
    (from: string, to: string, start: number) => {
      stop();
      const frames = flapFrames(from, to);
      if (frames.length === 1) {
        land(to);
        return;
      }
      const length = frames[0].length;
      const a = from.padEnd(length);
      const b = to.padEnd(length);
      const basis = [...a].map((c, i) => (c !== " " || b[i] !== " " ? "x" : " ")).join("");
      let at = -1;
      let raf = 0;
      const tick = (now: number) => {
        const k = Math.max(0, Math.floor((now - start) / FRAME_MS));
        if (k >= frames.length - 1) {
          stopRef.current = null;
          show({ basis: to, display: to }, true);
          return;
        }
        if (k !== at) {
          show({ basis, display: frames[k] }, at >= 0);
          at = k;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      stopRef.current = () => cancelAnimationFrame(raf);
    },
    [land, show, stop],
  );

  useEffect(() => {
    targetRef.current = target;
  });

  // Stop the loop when the row unmounts mid-cycle.
  useEffect(() => stop, [stop]);

  // Intro rows: blank before the beat, cycle on it, still once the intro is
  // over or skipped. The cycle is timed from the intro's start, so
  // StrictMode's second run and any late mount land on the same frame. A
  // change of text is the effect below.
  useEffect(() => {
    if (introDelayMs === undefined) return;
    const to = targetRef.current;
    if (reduced || beat === "done") {
      land(to);
      return;
    }
    if (beat === "waiting") {
      show({ basis: to, display: blank(to) });
      return;
    }
    play(blank(to), to, startedAt + introDelayMs);
    return stop;
  }, [reduced, beat, startedAt, introDelayMs, land, play, show, stop]);

  // trigger="visible": once, on first sight. A null root also sees rows
  // inside the OS windows' scrolling panes.
  useEffect(() => {
    if (intro || trigger !== "visible" || seenRef.current) return;
    const el = rootRef.current;
    if (reduced || !el || typeof IntersectionObserver === "undefined") {
      seenRef.current = true;
      land(targetRef.current);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        seenRef.current = true;
        play(blank(targetRef.current), targetRef.current, performance.now());
      },
      { root: null },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [intro, trigger, reduced, land, play]);

  // A later change of text cycles from what is showing to the new text: a
  // TESTS cell going from TESTING to its count mid-intro, a status under the
  // skill filter, a clock's minute. A row still waiting to be seen, or for
  // its intro beat, just takes the new text, blank.
  const lastTargetRef = useRef(target);
  useEffect(() => {
    const before = lastTargetRef.current;
    lastTargetRef.current = target;
    if (before === target) return;
    if (reduced) {
      land(target);
      return;
    }
    const hidden = intro ? beat === "waiting" : trigger === "visible" && !seenRef.current;
    if (hidden) {
      show({ basis: target, display: blank(target) });
      return;
    }
    play(displayRef.current, target, performance.now());
  }, [target, intro, beat, trigger, reduced, land, play, show]);

  // Reduced motion switched on mid-cycle: land.
  useEffect(() => {
    if (reduced) land(targetRef.current);
  }, [reduced, land]);

  // Flip the top half of every cell whose glyph just changed in a cycle.
  // A still face (a landing, a skip) cuts any flip still swinging.
  useLayoutEffect(() => {
    const before = [...shownRef.current];
    shownRef.current = face.display;
    const root = rootRef.current;
    if (!root || typeof root.animate !== "function") return;
    if (!face.flip) {
      root.querySelectorAll(".flap-top").forEach((top) => top.getAnimations().forEach((a) => a.cancel()));
      return;
    }
    [...face.display].forEach((c, i) => {
      if (c === before[i]) return;
      root.querySelector<HTMLElement>(`[data-i="${i}"] > .flap-top`)?.animate(FLIP, FLIP_TIMING);
    });
  }, [face]);

  // Group cell positions into words: runs of non-space in the basis.
  const shown = [...face.display];
  const words: number[][] = [];
  let word: number[] = [];
  [...face.basis].forEach((c, i) => {
    if (c !== " ") {
      word.push(i);
    } else if (word.length) {
      words.push(word);
      word = [];
    }
  });
  if (word.length) words.push(word);

  return (
    <span ref={rootRef} className={cn("flap-row", className)}>
      {!decorative && <span className="sr-only">{text}</span>}
      {words.map((positions) => (
        <span key={positions[0]} aria-hidden className="flap-word">
          {positions.map((i) => (
            <span key={i} data-i={i} className="flap-cell">
              {shown[i] === " " ? "" : shown[i]}
              <span className="flap-top" />
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
