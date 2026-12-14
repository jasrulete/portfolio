import { Suspense, lazy, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { readBoardEnv, wantsWebglBoard } from "../board-capability";
import { chunk } from "../chunk";
import { boardRows, cebuTime, type BoardProject } from "../data/board";
import { profile } from "../data/profile";
import { INTRO_BEATS, IntroContext } from "../hooks/use-intro";
import { useMinute } from "../hooks/use-minute";
import { usePrefersReducedMotion } from "../hooks/use-prefers-reduced-motion";
import { BoardErrorBoundary } from "./board-error-boundary";
import { BoardTable, type BoardTableRow } from "./board-table";
import { FlapRow } from "./flap-row";

// The WebGL board (hero-board-3d.tsx) is its own chunk, fetched only for
// visitors who get it (board-capability.ts), once the page has painted.
const sceneChunk = chunk(() => import("./hero-board-3d"));
const HeroBoard3D = lazy(sceneChunk.forLazy);

const PROJECTS: readonly BoardProject[] = profile.projects;

// The first four projects, each LINK cell pointing at its demo or source.
const ROWS: BoardTableRow[] = boardRows(PROJECTS)
  .slice(0, 4)
  .map((row, i) => ({ ...row, href: PROJECTS[i].demo ?? PROJECTS[i].github }));

const NAME = profile.shortName.toUpperCase();
const LINES = ["NOW BOARDING", NAME] as const;

/**
 * Whether this visit gets the WebGL board: decided once, when the browser is
 * first idle after mount, and dropped if the visitor turns on reduced motion,
 * the context is lost or the scene fails.
 */
function useWebglBoard(allow3d: boolean) {
  const reduced = usePrefersReducedMotion();
  const [wanted, setWanted] = useState(false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (!allow3d) return;
    const decide = () => {
      if (!wantsWebglBoard(readBoardEnv())) return;
      void sceneChunk.preload();
      setWanted(true);
    };
    // After a frame has been drawn (so never in a tab nobody has looked at
    // yet), at the browser's next idle moment.
    let idle: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      if (typeof requestIdleCallback === "function") idle = requestIdleCallback(decide, { timeout: 2000 });
      else timer = setTimeout(decide, 200);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (idle !== undefined) cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [allow3d]);

  return { on: allow3d && wanted && !reduced && !failed, fail };
}

/**
 * The hero board: two big rows and the Cebu clock in the strip the WebGL
 * board draws over (Task 12), then the departures table. The big rows are
 * read once as "Now boarding: Jeric Rulete"; the clock is decoration, since
 * the availability line beside the board already says the time.
 */
export function HeroBoard({ allow3d }: { allow3d: boolean }) {
  const now = useMinute();
  const clock = cebuTime(now);
  const board = useWebglBoard(allow3d);
  const { phase } = useContext(IntroContext);
  const [ready, setReady] = useState(false);
  // The DOM cells hide only once the canvas has faded in over them.
  const [covered, setCovered] = useState(false);
  const shown = board.on && ready && phase === "off";
  const layerRef = useRef<HTMLDivElement>(null);

  if (!board.on && ready) setReady(false);
  if (!shown && covered) setCovered(false);

  // The cross-fade lasts 300 ms; a timer, since transitionend never comes
  // when the fade cannot run (a background tab, the layer hidden).
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setCovered(true), 300);
    return () => clearTimeout(id);
  }, [shown]);

  // A lost context stops the canvas for good: it does not bubble, so catch it
  // on the way down.
  const { fail } = board;
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.addEventListener("webglcontextlost", fail, true);
    return () => layer.removeEventListener("webglcontextlost", fail, true);
  }, [board.on, fail]);

  return (
    <div data-intro-board className="bg-board p-4 sm:p-6">
      <div
        data-board-strip={allow3d ? "3d" : "dom"}
        className={cn(
          "relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
          covered && "md:[&_.flap-cell]:invisible",
        )}
      >
        <div className="flex flex-col gap-2 text-[32px] sm:text-[40px] xl:text-[44px]">
          <span className="sr-only">Now boarding: {profile.shortName}</span>
          <FlapRow text={LINES[0]} decorative introDelayMs={INTRO_BEATS.nav} />
          <FlapRow text={LINES[1]} decorative introDelayMs={INTRO_BEATS.nav} />
        </div>
        <div aria-hidden className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
          <span className="font-display text-xs font-bold tracking-[0.12em] text-sign">CEBU</span>
          <FlapRow text={clock} decorative introDelayMs={INTRO_BEATS.nav} className="text-2xl sm:text-[40px] xl:text-[44px]" />
        </div>
        {board.on && (
          <div
            ref={layerRef}
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 hidden transition-opacity duration-300 ease-settle md:block",
              shown ? "opacity-100" : "opacity-0",
            )}
          >
            <BoardErrorBoundary onError={fail}>
              <Suspense fallback={null}>
                <HeroBoard3D lines={LINES} clock={clock} onReady={() => setReady(true)} />
              </Suspense>
            </BoardErrorBoundary>
          </div>
        )}
      </div>
      <div className="mt-5 sm:mt-6">
        <BoardTable rows={ROWS} caption="Departures: the first four projects and OS mode" osRow />
      </div>
    </div>
  );
}
