import { cn } from "../../lib/utils";
import { INTRO_VARS } from "../hooks/use-intro";
import { SIGN_FOCUS_RING } from "./focus-ring";
import Hero from "./hero-section";
import Navbar from "./navbar";

/**
 * Ends the intro at once: a yellow SKIP sign. Esc, any other key, a click or
 * a scroll do the same (src/hooks/use-intro.ts); this is the visible way
 * out. It sits above every layer, including the OS taskbar.
 */
export function IntroSkip({ onSkip }: { onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className={cn(
        "fixed bottom-5 right-5 z-10001 inline-flex min-h-11 items-center gap-2 bg-sign px-4 font-display text-base font-bold uppercase tracking-[0.06em] text-on-accent transition-colors duration-150 hover:bg-board-ink",
        SIGN_FOCUS_RING,
      )}
    >
      Skip<span className="sr-only"> intro</span>
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="square"
        aria-hidden
      >
        <path d="M3 12h16M13 5l7 7-7 7" />
      </svg>
    </button>
  );
}

/**
 * The intro over an OS view (`?view=desktop` or `?view=mobile` on a first
 * visit): the same navbar and board the classic page uses, assembling on a
 * layer of their own, which then fades to hand over to the OS underneath.
 * Inert, because its links point at classic-page sections the OS lacks, and
 * without the WebGL board, which the OS would only throw away.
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
      style={INTRO_VARS}
      className={cn(
        "intro fixed inset-0 z-10000 overflow-hidden bg-canvas text-ink",
        leaving && "intro-layer-leave",
      )}
    >
      <Navbar darkMode={darkMode} toggleDarkMode={() => {}} />
      <Hero allow3d={false} />
    </div>
  );
}
