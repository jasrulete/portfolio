import { useRef } from "react";
import { cn } from "../../lib/utils";
import { FOCUS_RING } from "./focus-ring";
import { SheetNumber } from "./project-card";
import { SHEET } from "./sheet";

/**
 * The Selected work entry point into OS mode, drawn as the last sheet. The
 * copy changes with the viewport because the mode does: the same button
 * opens the desktop OS on a computer and the phone OS below 768px
 * (src/view-mode.ts).
 *
 * The preview is the desktop drawn on its cyanotype sheet: icons, two
 * windows and the taskbar, whose outlines trace themselves as the sheet
 * scrolls in. It takes the place a screenshot has on the other sheets, at
 * the same proportions. "Open OS mode" hands the preview to App.tsx, which
 * grows it into the real desktop with a view transition.
 */
export function OsModeTile({
  onOpen,
  sheet,
  of,
}: {
  onOpen: (preview?: HTMLElement | null) => void;
  sheet: number;
  of: number;
}) {
  const previewRef = useRef<HTMLDivElement>(null);

  return (
    <article data-draw className={SHEET}>
      <div
        ref={previewRef}
        aria-hidden
        className="on-sheet hidden @3xl:block relative aspect-1280/769 bg-sheet border-r border-line overflow-hidden"
      >
        {/* Desktop icons */}
        <div className="absolute left-[4%] top-[6%] grid gap-[1.1rem]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="trace-frame block size-8" />
          ))}
        </div>
        {/* Two windows, the second drawn a beat later */}
        <div className="trace-frame absolute left-[16%] top-[9%] w-[48%] h-[46%]">
          <span className="trace-body absolute inset-0 bg-white/[0.07]" />
          <span className="absolute inset-x-0 top-[8%] h-px bg-[#A9C3DA]/60" />
        </div>
        <div className="trace-frame trace-late absolute left-[38%] top-[30%] w-[52%] h-[48%]">
          <span className="trace-body absolute inset-0 bg-[#F5F8FA]" />
          <span className="absolute inset-x-0 top-[8%] h-px bg-[#5B7895]/50" />
        </div>
        {/* Taskbar */}
        <div className="absolute inset-x-0 bottom-0 h-[9%] border-t border-[#A9C3DA]/50" />
      </div>

      <div className="p-5 sm:p-6 flex flex-col">
        <SheetNumber sheet={sheet} of={of} />
        <h3 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-ink">
          <span className="md:hidden">This site also runs as a phone OS</span>
          <span className="hidden md:inline">
            This site also runs as an operating system
          </span>
        </h3>
        <p className="mt-2 max-w-prose text-muted leading-relaxed">
          <span className="md:hidden">
            Home screen, apps, a terminal and games.
          </span>
          <span className="hidden md:inline">
            Draggable windows, a terminal, Minesweeper and a camera app that
            takes a photo when you give it a thumbs-up. On a phone it opens as
            a home screen instead.
          </span>
        </p>
        <button
          type="button"
          onClick={() => onOpen(previewRef.current)}
          className={cn(
            "mt-4 self-start inline-flex items-center min-h-11 rounded-xs text-sm font-semibold text-accent hover:underline underline-offset-4",
            FOCUS_RING,
          )}
        >
          Open OS mode
        </button>
      </div>
    </article>
  );
}
