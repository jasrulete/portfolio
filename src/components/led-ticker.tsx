import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { cn } from "../../lib/utils";
import { announcements, cebuTime, type BoardProject } from "../data/board";
import { profile } from "../data/profile";
import { usePrefersReducedMotion } from "../hooks/use-prefers-reduced-motion";
import { FlapRow } from "./flap-row";
import { BOARD_FOCUS_RING } from "./focus-ring";

const PROJECTS: readonly BoardProject[] = profile.projects;

/** How long each announcement stays up, counted from when it starts flapping in. */
const HOLD_MS = 4000;

/** The page's load time in ms, once the load event has finished; null before. */
function useLoadMs() {
  const [loadMs, setLoadMs] = useState<number | null>(null);
  useEffect(() => {
    // loadEventEnd is written after the load handlers run, so read it a tick later.
    let timer = 0;
    const read = () => {
      timer = window.setTimeout(() => {
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
        if (nav && nav.loadEventEnd > 0) setLoadMs(Math.round(nav.loadEventEnd));
      }, 0);
    };
    if (document.readyState === "complete") read();
    else window.addEventListener("load", read, { once: true });
    return () => {
      window.removeEventListener("load", read);
      window.clearTimeout(timer);
    };
  }, []);
  return loadMs;
}

/**
 * The LED announcement line at the foot of the departures board: one fact at a time, each
 * flapping in and holding for HOLD_MS. Each advance recomputes the list, so
 * the Cebu time is current. It pauses from its button, or while hovered or
 * focused, and rests while it is off screen. Assistive tech gets the whole list instead of the moving line,
 * with no live region, and reduced motion gets the list on screen, still.
 */
export function LedTicker() {
  const reduced = usePrefersReducedMotion();
  const loadMs = useLoadMs();
  const [step, setStep] = useState(() => ({ index: 0, at: new Date() }));
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const lines = announcements(PROJECTS, { cebuTime: cebuTime(step.at), loadMs });
  const line = lines[step.index % lines.length];
  // Sizes the line's box to the longest announcement, so a wrapping line
  // never moves the page below it.
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(root);
    return () => observer.disconnect();
  }, [reduced]);

  const still = reduced || paused || hovered || focused || !onScreen;
  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(
      () => setStep((s) => ({ index: s.index + 1, at: new Date() })),
      HOLD_MS,
    );
    return () => window.clearInterval(timer);
  }, [still]);

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  if (reduced) {
    return (
      <div className="bg-board border-t border-board-line px-4 py-2.5 text-sm sm:px-6">
        <ul className="flex flex-col gap-1.5">
          {lines.map((l) => (
            <li key={l}>
              <FlapRow text={l} className="flap-row--led" />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      className="flex items-center gap-3 bg-board border-t border-board-line py-1.5 pr-1.5 pl-4 text-sm sm:pl-6"
    >
      <div aria-hidden className="grid min-w-0 flex-1 grid-cols-1 py-1">
        <FlapRow text={longest} decorative className="flap-row--led invisible [grid-area:1/1]" />
        <FlapRow text={line} decorative className="flap-row--led [grid-area:1/1]" />
      </div>
      <ul className="sr-only">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <button
        type="button"
        aria-pressed={paused}
        aria-label="Pause announcements"
        onClick={() => setPaused((p) => !p)}
        className={cn(
          "grid size-10 shrink-0 place-items-center text-board-muted transition-colors duration-150 hover:text-led aria-pressed:text-led",
          BOARD_FOCUS_RING,
        )}
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </div>
  );
}
