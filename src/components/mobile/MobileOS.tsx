// The phone OS: App.tsx renders it when OS mode is opened below 768px
// (src/view-mode.ts) or from ?view=mobile.
import { Suspense, useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { ChevronLeft, Monitor, Search } from "lucide-react";
import { cn } from "../../../lib/utils";
import { profile } from "../../data/profile";
import { OS_APPS, DOCK_APP_IDS, type OSAppDef } from "../../data/os-apps";
import AppLoadingFallback from "../desktop/apps/app-loading-fallback";
import { FlapRow } from "../flap-row";
import { BOARD_FOCUS_RING, FOCUS_RING } from "../focus-ring";
import { JrMark } from "../wordmark";

// A signage tile: a black square with a white pictogram, yellow on hover and
// keyboard focus. Black in both themes, like every sign.
const TILE =
  "flex items-center justify-center border border-board-line bg-board text-board-ink transition-colors duration-150 group-hover:border-sign group-hover:bg-sign group-hover:text-on-accent group-focus-visible:border-sign group-focus-visible:bg-sign group-focus-visible:text-on-accent";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function MobileOS({
  onExit,
  onOpenPalette,
}: {
  onExit: () => void;
  onOpenPalette: () => void;
}) {
  const [openApp, setOpenApp] = useState<OSAppDef | null>(null);
  // The tiles step in on the first visit to the home screen only, not every
  // time an app is closed.
  const [entered, setEntered] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  // Grows the tapped icon into its app, or shrinks the app back into its
  // icon: a view transition named `os-app` (index.css). The app panel
  // carries the name while open; the icon borrows it for the one transition.
  // Without view transitions, or with reduced motion, the screen just swaps.
  const swap = (next: OSAppDef | null, icon: HTMLElement | null) => {
    setEntered(true);
    if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
      setOpenApp(next);
      return;
    }
    const closing = openApp;
    if (next && icon) icon.style.viewTransitionName = "os-app";
    let target: HTMLElement | null = null;
    const vt = document.startViewTransition(() => {
      if (icon) icon.style.viewTransitionName = "";
      flushSync(() => setOpenApp(next));
      if (!next && closing) {
        target = document.querySelector<HTMLElement>(
          `[data-app-icon="${closing.id}"]`
        );
        if (target) target.style.viewTransitionName = "os-app";
      }
    });
    // A skipped transition (hidden tab, another one starting) rejects
    // `ready`; the swap itself still happens, so there is nothing to handle.
    vt.ready.catch(() => undefined);
    vt.finished.finally(() => {
      if (target) target.style.viewTransitionName = "";
    });
  };

  const handleOpen = (app: OSAppDef, icon: HTMLElement) => {
    if (app.isExternalLink) {
      window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
      return;
    }
    swap(app, icon);
  };

  const time = now
    .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    .toUpperCase();

  const OpenAppComponent = openApp?.Component;

  return (
    // data-os-root: App.tsx waits for it before a view transition captures
    // the new view.
    <div
      data-os-root
      className="fixed inset-0 flex flex-col overflow-hidden bg-canvas text-ink"
    >
      {/* Status bar — h-12 so its controls can reach the 44px touch minimum */}
      <div className="relative z-20 flex shrink-0 items-center justify-between px-4 h-12 border-b border-board-line bg-board text-board-ink">
        <FlapRow text={time} className="flex-nowrap text-xs" />
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPalette}
            aria-label="Open command palette"
            className={cn(
              "flex size-11 items-center justify-center border border-board-edge hover:border-sign hover:text-sign transition-colors duration-150",
              BOARD_FOCUS_RING
            )}
          >
            <Search size={14} aria-hidden />
          </button>
          <button
            onClick={onExit}
            aria-label="Exit mobile view"
            className={cn(
              "flex h-11 items-center gap-1.5 px-4 border border-board-edge font-display text-xs font-bold uppercase tracking-[0.06em] hover:border-sign hover:text-sign transition-colors duration-150",
              BOARD_FOCUS_RING
            )}
          >
            <Monitor size={14} aria-hidden />
            Exit
          </button>
        </div>
      </div>

      {openApp ? (
        <div
          className="absolute inset-x-0 top-12 bottom-0 z-10 flex flex-col bg-canvas text-ink"
          style={{ viewTransitionName: "os-app" }}
        >
          <header className="flex items-center gap-1 px-2 h-12 shrink-0 border-b border-line bg-surface">
            <button
              onClick={() => swap(null, null)}
              aria-label="Back to home screen"
              className={cn(
                "flex size-11 items-center justify-center text-muted hover:text-ink transition-colors duration-150",
                FOCUS_RING
              )}
            >
              <ChevronLeft size={20} aria-hidden />
            </button>
            <h1 className="font-display text-base font-bold uppercase tracking-[0.04em]">{openApp.label}</h1>
          </header>
          <div className="flex-1 overflow-y-auto">
            {OpenAppComponent && (
              <Suspense fallback={<AppLoadingFallback />}>
                <OpenAppComponent />
              </Suspense>
            )}
          </div>
        </div>
      ) : (
        // flex-1, not h-full: h-full measured the whole viewport and pushed
        // the dock 40px past the bottom of the screen, clipping it.
        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
          {/* The home screen's board: the mark and the time in flap cells. */}
          <div className="mx-6 mt-8 mb-8 flex items-center justify-between gap-4 bg-board px-4 py-4 text-board-ink">
            <span>
              <JrMark size={28} />
              <span className="sr-only">Jeric Rulete</span>
            </span>
            <FlapRow text={time} decorative className="flex-nowrap text-[28px]" />
          </div>

          {/* App grid */}
          <div className="grid grid-cols-4 gap-x-2 gap-y-6 px-6 max-w-md w-full mx-auto">
            {OS_APPS.map((app, i) => (
              <button
                key={app.id}
                data-app-icon={app.id}
                onClick={(e) => handleOpen(app, e.currentTarget)}
                style={{ "--d": i } as CSSProperties}
                className={cn("group flex flex-col items-center gap-1.5", !entered && "sign-enter", FOCUS_RING)}
              >
                <span className={cn(TILE, "size-14")}>{app.icon}</span>
                <span className="font-display text-xs font-bold uppercase tracking-[0.04em]">{app.label}</span>
              </button>
            ))}
          </div>

          {/* Dock */}
          <div className="mt-auto mb-6 mx-auto flex gap-4 px-5 py-3 bg-board">
            {OS_APPS
              .filter((a) => DOCK_APP_IDS.includes(a.id))
              .map((app, i) => (
                <button
                  key={app.id}
                  onClick={(e) => handleOpen(app, e.currentTarget)}
                  aria-label={app.label}
                  style={{ "--d": OS_APPS.length + i } as CSSProperties}
                  className={cn("group", !entered && "sign-enter", BOARD_FOCUS_RING)}
                >
                  <span className={cn(TILE, "size-12 border-board-edge")}>{app.icon}</span>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
