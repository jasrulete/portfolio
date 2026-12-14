import { boardRows, cebuTime, type BoardProject } from "../data/board";
import { profile } from "../data/profile";
import { INTRO_BEATS } from "../hooks/use-intro";
import { useMinute } from "../hooks/use-minute";
import { BoardTable, type BoardTableRow } from "./board-table";
import { FlapRow } from "./flap-row";

const PROJECTS: readonly BoardProject[] = profile.projects;

// The first four projects, each LINK cell pointing at its demo or source.
const ROWS: BoardTableRow[] = boardRows(PROJECTS)
  .slice(0, 4)
  .map((row, i) => ({ ...row, href: PROJECTS[i].demo ?? PROJECTS[i].github }));

const NAME = profile.shortName.toUpperCase();

/**
 * The hero board: two big rows and the Cebu clock in the strip the WebGL
 * board draws over (Task 12), then the departures table. The big rows are
 * read once as "Now boarding: Jeric Rulete"; the clock is decoration, since
 * the availability line beside the board already says the time.
 */
export function HeroBoard({ allow3d }: { allow3d: boolean }) {
  const now = useMinute();
  return (
    <div data-intro-board className="bg-board p-4 sm:p-6">
      <div
        data-board-strip={allow3d ? "3d" : "dom"}
        className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="flex flex-col gap-2 text-[32px] sm:text-[40px] xl:text-[44px]">
          <span className="sr-only">Now boarding: {profile.shortName}</span>
          <FlapRow text="NOW BOARDING" decorative introDelayMs={INTRO_BEATS.nav} />
          <FlapRow text={NAME} decorative introDelayMs={INTRO_BEATS.nav} />
        </div>
        <div aria-hidden className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
          <span className="font-display text-xs font-bold tracking-[0.12em] text-sign">CEBU</span>
          <FlapRow text={cebuTime(now)} decorative introDelayMs={INTRO_BEATS.nav} className="text-2xl sm:text-[40px] xl:text-[44px]" />
        </div>
      </div>
      <div className="mt-5 sm:mt-6">
        <BoardTable rows={ROWS} caption="Departures: the first four projects and OS mode" osRow />
      </div>
    </div>
  );
}
