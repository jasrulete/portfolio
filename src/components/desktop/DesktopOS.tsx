import { Suspense, type CSSProperties } from "react";
import { profile } from "../../data/profile";
import { OS_APPS, type OSAppDef } from "../../data/os-apps";
import { Wordmark } from "../wordmark";
import { WindowManagerProvider, useWindowManager } from "./window-manager";
import Window from "./Window";
import Taskbar from "./Taskbar";
import AppLoadingFallback from "./apps/app-loading-fallback";

// Hover and keyboard focus turn an icon's frame and glyph amber. The frame's
// linework is the `--trace-c` its ::before draws with (index.css).
const ICON_ACTIVE =
  "group-hover:text-accent-fill group-hover:[--trace-c:rgb(var(--c-accent-fill))] group-focus-visible:text-accent-fill group-focus-visible:[--trace-c:rgb(var(--c-accent-fill))]";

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
          className="group flex flex-col items-center gap-1.5 w-16 sm:w-20 p-1.5 rounded-xs text-sheet-ink outline-hidden focus-visible:ring-2 focus-visible:ring-accent-fill focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
        >
          <span
            style={{ "--d": i } as CSSProperties}
            className={`on-sheet trace-frame assemble flex size-12 items-center justify-center transition-colors duration-150 ${ICON_ACTIVE}`}
          >
            <span className="assemble-body">{app.icon}</span>
          </span>
          <span className="text-xs text-center leading-tight">
            {app.desktopLabel}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * The drawing-sheet border and its title block, echoing the classic page's
 * footer. Decoration only: hidden from assistive tech and never in the way of
 * a click. Phones skip it; their icon grid needs the room.
 */
function SheetFrame() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-2 top-2 bottom-14 hidden md:block border border-sheet-line/30"
    >
      <div className="absolute right-0 bottom-0 grid grid-cols-2 border-l border-t border-sheet-line/30 text-xs text-sheet-muted">
        <Wordmark className="col-span-2 px-4 py-2 border-b border-sheet-line/30 text-sm text-sheet-ink [--c-accent:255_181_71]" />
        <span className="px-4 py-2 border-r border-sheet-line/30">
          Drawn by {profile.shortName}
        </span>
        <span className="px-4 py-2">Sheet 1 of 1</span>
      </div>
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
        className="fixed inset-0 overflow-hidden bg-sheet text-sheet-ink"
      >
        <SheetFrame />
        <DesktopIcons />
        <WindowLayer />
        <Taskbar onModeToggle={onModeToggle} onOpenPalette={onOpenPalette} />
      </div>
    </WindowManagerProvider>
  );
}
