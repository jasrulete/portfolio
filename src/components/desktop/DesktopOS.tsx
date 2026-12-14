import { Suspense, type CSSProperties } from "react";
import { cn } from "../../../lib/utils";
import { boardRows, type BoardProject } from "../../data/board";
import { profile } from "../../data/profile";
import { OS_APPS, type OSAppDef } from "../../data/os-apps";
import { FlapRow } from "../flap-row";
import { BOARD_FOCUS_RING } from "../focus-ring";
import { WindowManagerProvider, useWindowManager } from "./window-manager";
import Window from "./Window";
import Taskbar from "./Taskbar";
import AppLoadingFallback from "./apps/app-loading-fallback";

const PROJECTS: readonly BoardProject[] = profile.projects;
const WALL_ROWS = boardRows(PROJECTS);
// In em, so the header and the flap rows share one scale: a flap cell is
// 0.72em wide (index.css).
const WALL_COLS = "grid-cols-[4.6em_4.2em_minmax(0,1fr)_6.8em_5em_6.6em]";
const WALL_TEXT = "text-sm lg:text-base";

function DesktopIcons() {
  const { openWindow } = useWindowManager();

  const handleOpen = (app: OSAppDef) => {
    if (app.isExternalLink) {
      window.open(profile.resumeUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const Component = app.Component!;
    openWindow({
      id: app.id,
      title: app.desktopLabel,
      icon: app.icon,
      content: (
        <Suspense fallback={<AppLoadingFallback />}>
          <Component />
        </Suspense>
      ),
      width: app.windowSize?.width,
      height: app.windowSize?.height,
    });
  };

  return (
    // Four columns below sm: a single column of 13 icons inside an
    // overflow-hidden desktop left the last five unreachable on a phone.
    <div className="absolute top-4 left-4 grid grid-cols-4 gap-2 sm:grid-cols-none sm:gap-3 sm:grid-flow-col sm:grid-rows-4 z-10">
      {OS_APPS.map((app, i) => (
        <button
          key={app.id}
          // Windows open out of, and close back into, this icon (Window.tsx).
          data-os-icon={app.id}
          onClick={() => handleOpen(app)}
          onTouchEnd={(e) => {
            e.preventDefault();
            handleOpen(app);
          }}
          style={{ "--d": i } as CSSProperties}
          className={cn(
            "sign-enter group flex w-16 flex-col items-center gap-1.5 p-1.5 text-board-ink sm:w-20",
            BOARD_FOCUS_RING,
          )}
        >
          {/* A wayfinding sign: a black square with a white pictogram,
              yellow on hover and keyboard focus. */}
          <span className="flex size-12 items-center justify-center border border-board-edge bg-[#0d0e10] transition-colors duration-150 group-hover:border-sign group-hover:bg-sign group-hover:text-on-accent group-focus-visible:border-sign group-focus-visible:bg-sign group-focus-visible:text-on-accent">
            {app.icon}
          </span>
          <span className="text-center font-display text-xs font-bold uppercase leading-tight tracking-[0.04em]">
            {app.desktopLabel}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * The wallpaper: a wall-sized departures board of every project, static and
 * silent (the same rows are on the Projects app, with real text). Phones skip
 * it; their icon grid needs the room.
 */
function DeparturesWall() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-4 right-4 bottom-16 left-[22rem] hidden overflow-hidden border border-board-line md:block lg:left-[24rem]"
    >
      <div
        className={cn(
          "grid gap-x-4 border-b border-board-line px-5 py-3",
          WALL_COLS,
          WALL_TEXT,
        )}
      >
        {["Date", "Flight", "Destination", "Tests", "Link", "Status"].map((label) => (
          <span
            key={label}
            className="font-display text-xs font-bold uppercase tracking-[0.12em] text-sign"
          >
            {label}
          </span>
        ))}
      </div>
      {WALL_ROWS.map((row) => (
        <div
          key={row.flight}
          className={cn(
            "grid items-start gap-x-4 border-b border-board-line px-5 py-3",
            WALL_COLS,
            WALL_TEXT,
          )}
        >
          <FlapRow text={row.date} decorative className="flex-nowrap" />
          <FlapRow text={row.flight} decorative className="flex-nowrap" />
          <FlapRow text={row.destination} decorative />
          <FlapRow text={row.tests} decorative className="flex-nowrap" />
          <FlapRow text={row.link} decorative className="flex-nowrap" />
          <FlapRow text={row.status} decorative className="flex-nowrap" />
        </div>
      ))}
    </div>
  );
}

function WindowLayer() {
  const { windows } = useWindowManager();
  return (
    <>
      {windows.map((w) => (
        <Window key={w.id} win={w} />
      ))}
    </>
  );
}

export default function DesktopOS({
  onModeToggle,
  onOpenPalette,
}: {
  onModeToggle: () => void;
  onOpenPalette: () => void;
}) {
  return (
    <WindowManagerProvider>
      {/* data-os-root: App.tsx waits for it before a view transition
          captures the new view. */}
      <div
        data-os-root
        className="fixed inset-0 overflow-hidden bg-board text-board-ink"
      >
        <DeparturesWall />
        <DesktopIcons />
        <WindowLayer />
        <Taskbar onModeToggle={onModeToggle} onOpenPalette={onOpenPalette} />
      </div>
    </WindowManagerProvider>
  );
}
