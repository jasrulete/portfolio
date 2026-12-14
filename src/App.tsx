import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from "react";
import { flushSync } from "react-dom";
import { cn } from "../lib/utils";
import Hero from "./components/hero-section";
import AboutSection from "./components/about-section";
import ProjectsSection from "./components/projects-section";
import ExperienceSection from "./components/experience-section";
import WorkWithMeSection from "./components/work-with-me-section";
import ContactSection from "./components/contact-section";
import Footer from "./components/footer";
import Navbar from "./components/navbar";
import CommandPalette from "./components/command-palette";
import ModeLoadingFallback from "./components/mode-loading-fallback";
import { IntroLayer, IntroSkip } from "./components/intro";
import { WayfindingCursor } from "./components/wayfinding-cursor";
import { INTRO_VARS, IntroContext, useIntro } from "./hooks/use-intro";
import { usePrefersReducedMotion } from "./hooks/use-prefers-reduced-motion";
import { pauseSmoothScroll, scrollToTarget, startSmoothScroll } from "./smooth-scroll";
import { initialViewMode, osModeForWidth, type ViewMode } from "./view-mode";

// Only the classic view (the default) ships eagerly. Each OS tree, plus every
// app it contains, is fetched only when a visitor actually opens that mode.
//
// `preload` is memoised, so a view transition or the intro can fetch the
// chunk ahead of time. Once it has arrived, `lazy` is handed a thenable that
// resolves synchronously, which React reads as already loaded: the first
// render then shows the OS at once instead of suspending for a tick and
// flashing the fallback (under the intro's hand-off, or in the new state a
// view transition captures).
function chunk<M>(load: () => Promise<M>) {
  let pending: Promise<M> | undefined;
  let loaded: M | undefined;
  const preload = () => (pending ??= load().then((m) => (loaded = m)));
  const forLazy = () =>
    loaded === undefined
      ? preload()
      : ({ then: (resolve: (m: M) => void) => resolve(loaded as M) } as Promise<M>);
  return { preload, forLazy };
}
const desktopChunk = chunk(() => import("./components/desktop/DesktopOS"));
const mobileChunk = chunk(() => import("./components/mobile/MobileOS"));
const DesktopOS = lazy(desktopChunk.forLazy);
const MobileOS = lazy(mobileChunk.forLazy);

const MODE_KEY = "portfolio-view-mode";
const THEME_KEY = "portfolio-theme";

/** Resolves once the OS has rendered past its Suspense fallback (or 400ms). */
function waitForOsRoot() {
  return new Promise<HTMLElement | null>((resolve) => {
    const start = performance.now();
    const tick = () => {
      const root = document.querySelector<HTMLElement>("[data-os-root]");
      if (root || performance.now() - start > 400) {
        resolve(root);
      } else {
        requestAnimationFrame(tick);
      }
    };
    tick();
  });
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    // Dark is the brand default; a saved choice still wins. Mirrors the
    // pre-paint script in index.html.
    const stored = localStorage.getItem(THEME_KEY);
    return stored ? stored === "dark" : true;
  });
  // `?view=` first, so each OS has a real, linkable URL; then sessionStorage,
  // not localStorage, because trying OS mode once should not strand a later
  // visitor (e.g. reopening the link from an email) in the fake OS. The choice
  // survives a reload, not the tab. See src/view-mode.ts.
  const [mode, setMode] = useState<ViewMode>(() => {
    if (typeof window === "undefined") return "classic";
    return initialViewMode(location.search, sessionStorage.getItem(MODE_KEY));
  });
  const [projectTag, setProjectTag] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  // A classic page opened at a #hash scrolls past the hero, so the intro
  // would play off screen; it waits for a later visit instead.
  const intro = useIntro(mode === "classic" && window.location.hash.length > 1);
  // Flap rows time their intro beats against this (src/hooks/use-intro.ts).
  const introValue = useMemo(
    () => ({ phase: intro.phase, startedAt: intro.startedAt }),
    [intro.phase, intro.startedAt],
  );
  // On a first visit straight into an OS, the OS mounts as the intro hands
  // over, so its own entrance plays where the visitor can see it.
  const [osMounted, setOsMounted] = useState(intro.phase !== "playing");

  useEffect(() => {
    if (intro.phase !== "playing") setOsMounted(true);
  }, [intro.phase]);

  // Smooth wheel scrolling: the classic page only, never under reduced motion
  // and never during the intro. Changing to an OS destroys it.
  useEffect(() => {
    if (mode !== "classic" || reducedMotion || intro.phase !== "off") return;
    return startSmoothScroll();
  }, [mode, reducedMotion, intro.phase]);

  // The page holds still while the palette is open; its list scrolls.
  useEffect(() => {
    pauseSmoothScroll(paletteOpen);
  }, [paletteOpen, mode, reducedMotion, intro.phase]);

  useEffect(() => {
    // Fetch the OS while the intro plays over it.
    if (intro.phase !== "playing") return;
    if (mode === "desktop") void desktopChunk.preload();
    if (mode === "mobile") void mobileChunk.preload();
  }, [intro.phase, mode]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    // Hand the pre-paint script's inline <html> background back to React. The
    // script in index.html sets it before the stylesheet loads so a
    // dark-preferring visitor sees no white frame; without this line it would
    // stay dark behind the page after a toggle to light mode.
    const root = document.documentElement;
    root.style.backgroundColor = darkMode ? "#0D0E10" : "";
    root.style.colorScheme = darkMode ? "dark" : "light";
    root.classList.toggle("theme-dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    sessionStorage.setItem(MODE_KEY, mode);
  }, [mode]);

  // `?view=desktop` is a one-shot deep link. Leaving it in the address bar
  // would make it win on every later reload, so a visitor who exits to the
  // classic view and refreshes lands back in the OS. The line above has
  // already persisted the mode to sessionStorage, which survives the reload.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("view")) return;
    url.searchParams.delete("view");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  /**
   * Every switch between views goes through here. The OS chunk is fetched
   * first, so the transition never captures the loading fallback. Given the
   * OS-mode tile's preview, the preview grows into the real desktop
   * (`os-sheet`, index.css); otherwise the views cross-fade.
   */
  const changeMode = useCallback(
    async (next: ViewMode, preview?: HTMLElement | null) => {
      if (next === "desktop") await desktopChunk.preload();
      if (next === "mobile") await mobileChunk.preload();

      if (typeof document.startViewTransition !== "function" || reducedMotion) {
        setMode(next);
        return;
      }
      if (preview) preview.style.viewTransitionName = "os-sheet";
      let root: HTMLElement | null = null;
      const vt = document.startViewTransition(async () => {
        if (preview) preview.style.viewTransitionName = "";
        flushSync(() => setMode(next));
        if (next === "classic") return;
        root = await waitForOsRoot();
        // The OS takes the name over from the preview for this transition
        // only, so later transitions inside the OS leave it alone.
        if (preview && root) root.style.viewTransitionName = "os-sheet";
      });
      // A skipped transition (hidden tab, another one starting) rejects
      // `ready`; the mode still changes, so there is nothing to handle.
      vt.ready.catch(() => undefined);
      vt.finished.finally(() => root?.style.removeProperty("view-transition-name"));
    },
    [reducedMotion],
  );

  // The viewport picks the OS once, on entry; resizing afterwards does not
  // swap it.
  const openOs = (preview?: HTMLElement | null) =>
    changeMode(osModeForWidth(window.innerWidth), preview);

  const replayIntro = () => {
    if (mode === "classic") scrollToTarget(0, { immediate: true });
    intro.replay();
  };

  const palette = (
    <CommandPalette
      open={paletteOpen}
      setOpen={setPaletteOpen}
      darkMode={darkMode}
      toggleDarkMode={toggleDarkMode}
      setViewMode={changeMode}
      mode={mode}
      onReplayIntro={reducedMotion ? undefined : replayIntro}
    />
  );

  const skip = (
    <>
      {intro.phase === "playing" && <IntroSkip onSkip={intro.skip} />}
    </>
  );

  if (mode === "mobile" || mode === "desktop") {
    return (
      <IntroContext.Provider value={introValue}>
      <div className={darkMode ? "dark" : ""}>
        {palette}
        {osMounted && (
          <Suspense fallback={<ModeLoadingFallback />}>
            {mode === "mobile" ? (
              <MobileOS
                onExit={() => changeMode("classic")}
                onOpenPalette={() => setPaletteOpen(true)}
              />
            ) : (
              <DesktopOS
                onModeToggle={() => changeMode("classic")}
                onOpenPalette={() => setPaletteOpen(true)}
              />
            )}
          </Suspense>
        )}
        {intro.phase !== "off" && (
          <IntroLayer leaving={intro.phase === "leaving"} darkMode={darkMode} />
        )}
        {skip}
      </div>
      </IntroContext.Provider>
    );
  }

  return (
    <IntroContext.Provider value={introValue}>
    <div className={darkMode ? "dark" : ""}>
      {palette}
      <WayfindingCursor enabled={intro.phase === "off" && !reducedMotion} />
      <div
        className={cn(
          "min-h-screen bg-canvas text-ink transition-colors duration-150",
          intro.phase !== "off" && "intro",
          intro.phase === "leaving" && "intro-leaving",
        )}
        style={INTRO_VARS}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:bg-accent-fill focus:text-on-accent focus:px-4 focus:py-2.5 focus:rounded-xs"
        >
          Skip to content
        </a>
        <Navbar
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenOs={() => openOs()}
        />
        <main id="main-content">
          <Hero />
          <ProjectsSection
            activeTag={projectTag}
            onClearTag={() => setProjectTag(null)}
            onOpenOs={openOs}
          />
          <ExperienceSection />
          <AboutSection onSkillSelect={setProjectTag} />
          {/* Deliberately not in the four-file nav order: an additive stop on
              the scroll, not a fifth nav destination. See the component. */}
          <WorkWithMeSection />
          <ContactSection />
        </main>
        <Footer onOpenOs={() => openOs()} />
      </div>
      {skip}
    </div>
    </IntroContext.Provider>
  );
}

export default App;
