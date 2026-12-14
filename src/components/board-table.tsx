import { cn } from "../../lib/utils";
import { OS_ROW, type BoardRow } from "../data/board";
import { INTRO_BEATS, useIntroBeat } from "../hooks/use-intro";
import { FlapRow } from "./flap-row";
import { BOARD_FOCUS_RING } from "./focus-ring";

/** A board row plus where its LINK cell goes (the demo or the source). */
export type BoardTableRow = BoardRow & { href?: string };

// Below `sm` only DESTINATION and STATUS show, so a phone never scrolls
// sideways.
const WIDE = "hidden sm:table-cell";
const HEAD = "pb-2 pr-3 font-display text-xs font-bold tracking-[0.12em] text-sign";
const CELL = "py-1.5 pr-3 align-top";
// Short values never break; only a destination wraps, at its spaces.
const ONE_LINE = "flex-nowrap";

// Intro beats (src/hooks/use-intro.ts): the rows fill in, the TESTS cells
// read TESTING until the tests beat, then the statuses, then the OS row.
const ROWS_AT = INTRO_BEATS.rows;
const OS_AT = INTRO_BEATS.osRow;

/**
 * The departures table: a real table with a caption and column headers, so
 * a screen reader can move by row and column. Each destination opens its
 * boarding pass in Departures; the LINK cell opens the demo or the source.
 * During the intro it assembles beat by beat; afterwards it holds still.
 */
export function BoardTable({
  rows,
  caption,
  osRow = false,
}: {
  rows: readonly BoardTableRow[];
  caption: string;
  osRow?: boolean;
}) {
  const testing = useIntroBeat(INTRO_BEATS.tests) === "waiting";
  return (
    <table className="w-full border-collapse text-left text-base">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col" className={cn(HEAD, WIDE)}>DATE</th>
          <th scope="col" className={cn(HEAD, WIDE)}>FLIGHT</th>
          <th scope="col" className={HEAD}>DESTINATION</th>
          <th scope="col" className={cn(HEAD, WIDE)}>TESTS</th>
          <th scope="col" className={cn(HEAD, WIDE)}>LINK</th>
          <th scope="col" className={HEAD}>STATUS</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.flight} className="border-t border-board-line">
            <td className={cn(CELL, WIDE)}>
              <FlapRow text={row.date} introDelayMs={ROWS_AT} className={ONE_LINE} />
            </td>
            <td className={cn(CELL, WIDE)}>
              <FlapRow text={row.flight} introDelayMs={ROWS_AT} className={ONE_LINE} />
            </td>
            <td className={CELL}>
              <a href={`#pass-${row.flight}`} className={cn("inline-block", BOARD_FOCUS_RING)}>
                <FlapRow text={row.destination} introDelayMs={ROWS_AT} />
              </a>
            </td>
            <td className={cn(CELL, WIDE)}>
              {row.tests && (
                <>
                  <FlapRow
                    text={testing ? "TESTING" : row.tests}
                    decorative
                    introDelayMs={ROWS_AT}
                    className={ONE_LINE}
                  />
                  <span className="sr-only">{row.testsSpoken}</span>
                </>
              )}
            </td>
            <td className={cn(CELL, WIDE)}>
              {row.href && row.link ? (
                <a
                  href={row.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn("inline-block", BOARD_FOCUS_RING)}
                >
                  <FlapRow text={row.link} decorative introDelayMs={ROWS_AT} className={ONE_LINE} />
                  <span className="sr-only">
                    {row.link === "DEMO" ? "Live demo" : "Source"} for {row.destination}
                  </span>
                </a>
              ) : (
                <FlapRow text={row.link} introDelayMs={ROWS_AT} className={ONE_LINE} />
              )}
            </td>
            <td className={CELL}>
              <FlapRow text={row.status} introDelayMs={INTRO_BEATS.status} className={ONE_LINE} />
            </td>
          </tr>
        ))}
        {osRow && (
          <tr className="border-t border-board-line">
            <td className={cn(CELL, WIDE)} />
            <td className={cn(CELL, WIDE)}>
              <FlapRow text={OS_ROW.flight} introDelayMs={OS_AT} className={ONE_LINE} />
            </td>
            <td className={CELL}>
              <a href={`#pass-${OS_ROW.flight}`} className={cn("inline-block", BOARD_FOCUS_RING)}>
                <FlapRow text={OS_ROW.destination} introDelayMs={OS_AT} />
              </a>
            </td>
            <td className={cn(CELL, WIDE)} />
            <td className={cn(CELL, WIDE)}>
              <FlapRow text={OS_ROW.gate} introDelayMs={OS_AT} className={ONE_LINE} />
            </td>
            <td className={CELL}>
              <FlapRow text={OS_ROW.status} introDelayMs={OS_AT} className={ONE_LINE} />
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
