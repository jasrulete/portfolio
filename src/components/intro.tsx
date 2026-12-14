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
        "fixed bottom-5 right-5 z-10001 inline-flex items-center gap-2 min-h-11 px-4 rounded-xs border border-edge bg-canvas text-sm font-medium text-ink hover:border-accent transition-colors duration-150",
        FOCUS_RING,
      )}
    >
      Skip intro
      <kbd className="font-display text-xs font-bold text-muted">Esc</kbd>
    </button>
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
