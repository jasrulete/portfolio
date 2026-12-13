import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";
import { FOCUS_RING } from "./focus-ring";
import Hero from "./hero-section";
import Navbar from "./navbar";

/**
 * Ends the intro at once. Esc, any other key, a click or a scroll do the
 * same (src/hooks/use-intro.ts); this is the visible way out. It sits above
 * every layer, including the OS taskbar.
 */
export function IntroSkip({ onSkip }: { onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className={cn(
        "fixed bottom-5 right-5 z-10001 inline-flex items-center gap-2 min-h-11 px-4 rounded-xs border border-draft bg-canvas text-sm font-medium text-ink hover:border-accent transition-colors duration-150",
        FOCUS_RING,
      )}
    >
      Skip intro
      <kbd className="font-mono text-xs text-muted">Esc</kbd>
    </button>
  );
}

/** When each log line lands, in ms: with the box it names (index.css). */
const LOG_LINES: [string, number][] = [
  ["navigation", 120],
  ["heading", 260],
  ["lede, actions", 440],
  ["photo", 620],
  ["type: IBM Plex Sans, IBM Plex Mono", 1000],
];
const LOG_LOADED_AT = 1750;

/** The page's real load time, from the browser's navigation timing. */
function loadTime() {
  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  const ms = nav?.loadEventEnd ?? 0;
  return ms > 0 ? Math.round(ms) : null;
}

/**
 * The build log of the page being watched, in the corner while the boxes
 * assemble: one line per box as its frame is traced, then the real load
 * time as the wireframe dissolves ("ready" until the load event has
 * finished). Whole lines, never typed out; decorative, because the page
 * itself is underneath. From `md` up only.
 */
export function IntroLog({ leaving }: { leaving: boolean }) {
  const [loaded, setLoaded] = useState(loadTime);

  useEffect(() => {
    if (loaded !== null) return;
    // loadEventEnd is filled in once the load handlers have run.
    const onLoad = () => window.setTimeout(() => setLoaded(loadTime()));
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, [loaded]);

  return (
    <div
      aria-hidden
      className={cn(
        "intro-log fixed bottom-5 left-5 z-10001 hidden md:block border border-draft bg-canvas px-4 py-3 font-mono text-xs leading-relaxed text-ink",
        leaving && "intro-layer-leave",
      )}
    >
      <p className="text-muted">
        jeric@cebu:~/portfolio<span className="text-accent">$</span> npm run build
      </p>
      {LOG_LINES.map(([name, at]) => (
        <p key={name} style={{ animationDelay: `${at}ms` }}>
          <span className="text-draft">[ ok ]</span> {name}
        </p>
      ))}
      <p style={{ animationDelay: `${LOG_LOADED_AT}ms` }}>
        <span className="text-draft">[ ok ]</span>{" "}
        {loaded === null ? "ready" : `page loaded in ${loaded} ms`}
      </p>
    </div>
  );
}

/**
 * The intro over an OS view (`?view=desktop` or `?view=mobile` on a first
 * visit): the same navbar and hero the classic page uses, assembling on a
 * layer of their own, which then fades to hand over to the OS underneath.
 * Inert, because its links point at classic-page sections the OS lacks.
 */
export function IntroLayer({
  leaving,
  darkMode,
}: {
  leaving: boolean;
  darkMode: boolean;
}) {
  return (
    <div
      inert
      aria-hidden
      className={cn(
        "intro fixed inset-0 z-10000 overflow-hidden bg-canvas text-ink",
        leaving && "intro-layer-leave",
      )}
    >
      <Navbar darkMode={darkMode} toggleDarkMode={() => {}} />
      <Hero />
    </div>
  );
}
