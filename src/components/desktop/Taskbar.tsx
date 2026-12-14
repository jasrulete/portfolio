import { useEffect, useState } from "react";
import { LayoutGrid, Search } from "lucide-react";
import { cn } from "../../../lib/utils";
import { FlapRow } from "../flap-row";
import { BOARD_FOCUS_RING } from "../focus-ring";
import { JrMark } from "../wordmark";
import { useWindowManager } from "./window-manager";

/**
 * The taskbar as a departures strip: the mark, the way back to the classic
 * site, one cell per open window (the window in front on a yellow strip, a
 * minimized one dimmed), and a flap clock with the visitor's local time.
 */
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

  const clock = time
    .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    .toUpperCase();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-12 z-9999 flex items-center justify-between gap-2 border-t border-board-line bg-board px-2 text-board-ink">
      <div className="flex h-full items-center gap-1 overflow-x-auto">
        <JrMark size={24} className="mx-1" />
        <button
          onClick={onModeToggle}
          className={cn(
            "flex h-10 shrink-0 items-center gap-1.5 px-3 font-display text-xs font-bold uppercase tracking-[0.06em] text-board-ink transition-colors duration-150 hover:bg-board-line",
            BOARD_FOCUS_RING,
          )}
          title="Switch to classic site view"
        >
          <LayoutGrid size={14} aria-hidden />
          Classic view
        </button>
        <div className="mx-1 h-6 w-px shrink-0 bg-board-line" />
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
              aria-pressed={active}
              className={cn(
                "flex h-10 shrink-0 items-center gap-1.5 border px-3 font-display text-xs font-bold uppercase tracking-[0.06em] transition-colors duration-150",
                BOARD_FOCUS_RING,
                active
                  ? "border-sign bg-sign text-on-accent"
                  : w.minimized
                    ? "border-transparent text-board-muted hover:bg-board-line"
                    : "border-board-line text-board-ink hover:bg-board-line",
              )}
            >
              <span className="[&_svg]:size-4" aria-hidden>{w.icon}</span>
              <span className="max-w-[100px] truncate">{w.title}</span>
            </button>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={onOpenPalette}
          aria-label="Open command palette"
          title="Command palette (Ctrl K)"
          className={cn(
            "flex size-10 items-center justify-center text-board-muted transition-colors duration-150 hover:bg-board-line hover:text-board-ink",
            BOARD_FOCUS_RING,
          )}
        >
          <Search size={14} aria-hidden />
        </button>
        <FlapRow text={clock} className="flex-nowrap pr-2 text-sm" />
      </div>
    </div>
  );
}
