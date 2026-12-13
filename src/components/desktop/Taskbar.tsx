import { useEffect, useState } from "react";
import { LayoutGrid, Search } from "lucide-react";
import { cn } from "../../../lib/utils";
import { FOCUS_RING } from "../focus-ring";
import { JSquaredIcon } from "../wordmark";
import { useWindowManager } from "./window-manager";

export default function Taskbar({
  onModeToggle,
  onOpenPalette,
}: {
  onModeToggle: () => void;
  onOpenPalette: () => void;
}) {
  const { windows, activeId, focusWindow, minimizeWindow } = useWindowManager();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000 * 30);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 z-9999 flex items-center justify-between px-2 bg-surface text-ink border-t border-line">
      <div className="flex items-center gap-1 overflow-x-auto">
        <JSquaredIcon size={24} className="shrink-0 mx-1" />
        <button
          onClick={onModeToggle}
          className={cn(
            "flex items-center gap-1.5 px-3 h-10 rounded-xs text-xs font-medium text-ink hover:bg-canvas shrink-0 transition-colors duration-150",
            FOCUS_RING
          )}
          title="Switch to classic site view"
        >
          <LayoutGrid size={14} />
          Classic view
        </button>
        <div className="w-px h-6 bg-line mx-1 shrink-0" />
        {windows.map((w) => {
          const active = w.id === activeId;
          return (
            <button
              key={w.id}
              // Minimized windows shrink into, and restore out of, this
              // button (Window.tsx).
              data-taskbar-id={w.id}
              // As on a desktop OS: bring a window forward, or minimize the
              // one already in front.
              onClick={() => (active ? minimizeWindow(w.id) : focusWindow(w.id))}
              className={cn(
                "relative flex items-center gap-1.5 px-3 h-10 rounded-xs text-xs font-medium shrink-0 hover:bg-canvas transition-colors duration-150",
                FOCUS_RING,
                active ? "text-ink" : "text-muted"
              )}
            >
              <span className="text-accent [&_svg]:size-4">{w.icon}</span>
              <span className="max-w-[100px] truncate">{w.title}</span>
              {/* Long amber line for the window in front, a short draft line
                  for one open behind it, none for a minimized one. */}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-2 bottom-0.5 h-0.5 transition-[scale,background-color] duration-200",
                  active
                    ? "scale-x-100 bg-accent-fill"
                    : w.minimized
                      ? "scale-x-0 bg-draft"
                      : "scale-x-25 bg-draft"
                )}
              />
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={onOpenPalette}
          aria-label="Open command palette"
          title="Command palette (Ctrl K)"
          className={cn(
            "flex size-10 items-center justify-center rounded-xs text-muted hover:bg-canvas hover:text-ink transition-colors duration-150",
            FOCUS_RING
          )}
        >
          <Search size={14} />
        </button>
        <div className="font-mono text-xs text-muted pr-2">
          {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}
