import { useRef, type Ref } from "react";
import { cn } from "../../lib/utils";
import { OS_ROW } from "../data/board";
import { FlapRow } from "./flap-row";
import { SIGN_FOCUS_RING } from "./focus-ring";
import { DEPARTURE_COLS } from "./project-card";

const WIDE = "hidden md:block";

/**
 * The last departure: OS mode, boarding at gate 0. Unlike the project rows it
 * is not a disclosure, because its pass holds a button; it is always open.
 * The copy changes with the viewport because the mode does: the same button
 * opens the desktop OS on a computer and the phone OS below 768px
 * (src/view-mode.ts).
 *
 * The preview is the desktop concourse in miniature: a departures wall, the
 * pictogram signs and the taskbar strip. "Open OS mode" hands it to App.tsx,
 * which grows it into the real OS with the `os-sheet` view transition.
 */
export function OsModeRow({ onOpen }: { onOpen: (preview?: HTMLElement | null) => void }) {
  const previewRef = useRef<HTMLDivElement>(null);

  return (
    <div id={`pass-${OS_ROW.flight}`} className="border-t border-board-line">
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-3 sm:px-6",
          DEPARTURE_COLS,
        )}
      >
        <span className={WIDE} />
        <span className={WIDE}>
          <FlapRow text={OS_ROW.flight} className="flex-nowrap" />
        </span>
        <h3 className="pl-6 font-display text-lg font-bold uppercase leading-tight tracking-[0.04em] text-board-ink">
          {OS_ROW.destination}
        </h3>
        <span className={WIDE} />
        <span className={WIDE}>
          <FlapRow text={OS_ROW.gate} className="flex-nowrap" />
        </span>
        <span>
          <FlapRow text={OS_ROW.status} className="flap-row--sign flex-nowrap" />
        </span>
      </div>

      <div className="mx-4 mb-4 grid gap-5 border border-board-line p-5 sm:mx-6 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-center">
        <ConcoursePreview ref={previewRef} />
        <div>
          <p className="font-display text-xl font-bold leading-snug text-board-ink sm:text-2xl">
            <span className="md:hidden">This site also runs as a phone OS</span>
            <span className="hidden md:inline">This site also runs as an operating system</span>
          </p>
          <p className="mt-2 max-w-prose leading-relaxed text-board-muted">
            <span className="md:hidden">Home screen, apps, a terminal and games.</span>
            <span className="hidden md:inline">
              Draggable windows, a terminal, Minesweeper and a camera app that takes a photo when
              you give it a thumbs-up. On a phone it opens as a home screen instead.
            </span>
          </p>
          <button
            type="button"
            onClick={() => onOpen(previewRef.current)}
            className={cn(
              "mt-5 inline-flex min-h-11 items-center gap-3 bg-sign px-5 font-display text-base font-bold uppercase tracking-[0.06em] text-on-accent transition-colors duration-150 hover:bg-board-ink",
              SIGN_FOCUS_RING,
            )}
          >
            Open OS mode
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
              <path strokeLinecap="square" d="M4 12h15M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/** The concourse in miniature, static and silent. */
function ConcoursePreview({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative hidden aspect-1280/769 overflow-hidden border border-board-line bg-board md:block"
    >
      {/* The departures wall */}
      <div className="absolute inset-x-[22%] top-[8%] grid gap-[6%]">
        {[0.9, 0.7, 0.8, 0.6, 0.75].map((w, i) => (
          <span key={i} className="flex h-2 gap-[3%]">
            <span className="w-[18%] bg-board-line" />
            <span className="bg-board-edge" style={{ width: `${w * 60}%` }} />
            <span className={cn("w-[14%]", i === 0 ? "bg-sign" : "bg-board-line")} />
          </span>
        ))}
      </div>
      {/* Pictogram signs */}
      <div className="absolute left-[5%] top-[8%] grid gap-[0.6rem]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="block size-6 border border-board-edge" />
        ))}
      </div>
      {/* The taskbar strip, the front window on yellow */}
      <div className="absolute inset-x-0 bottom-0 flex h-[11%] items-stretch gap-1 border-t border-board-line px-[3%] py-[1.2%]">
        <span className="w-[5%] bg-sign" />
        <span className="w-[14%] bg-sign/80" />
        <span className="w-[14%] bg-board-line" />
      </div>
    </div>
  );
}
