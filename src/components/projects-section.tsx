import { useEffect } from "react";
import { cn } from "../../lib/utils";
import { boardRows, type BoardProject } from "../data/board";
import { profile } from "../data/profile";
import { normalizeSkill } from "../data/skill-match";
import { hashId } from "../smooth-scroll";
import { FOCUS_RING } from "./focus-ring";
import { LedTicker } from "./led-ticker";
import { OsModeRow } from "./os-mode-row";
import { DEPARTURE_COLS, DepartureRow } from "./project-card";
import SectionHeading from "./section-heading";

// Selected work as the departures board: every project in profile.ts order,
// each row closed until it is opened into its boarding pass, then OS mode at
// gate 0 and the LED announcements on the classic page. A skill filter dims
// the rows it misses rather than removing them, so the board keeps its shape
// and nothing jumps.

const PROJECTS: readonly BoardProject[] = profile.projects;
const ROWS = boardRows(PROJECTS);
const HEADER = ["Date", "Flight", "Destination", "Tests", "Link", "Status"];

export default function Projects({
  activeTag = null,
  onClearTag,
  onOpenOs,
}: {
  activeTag?: string | null;
  onClearTag?: () => void;
  /** Present only on the classic page, so the OS's own Projects app has no OS row. */
  onOpenOs?: (preview?: HTMLElement | null) => void;
}) {
  const matches = (tags: readonly string[]) =>
    !activeTag || tags.some((t) => normalizeSkill(t) === normalizeSkill(activeTag));
  const matchCount = profile.projects.filter((p) => matches(p.tags)).length;

  // Every pass starts closed, so a link to one (the hero board's
  // destinations, a #pass-… deep link) opens it on the way there.
  useEffect(() => {
    const open = (hash: string) => {
      const id = hashId(hash);
      if (!id.startsWith("pass-")) return;
      const pass = document.getElementById(id);
      if (pass instanceof HTMLDetailsElement) pass.open = true;
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="#pass-"]');
      if (link) open(link.getAttribute("href") ?? "");
    };
    const onHash = () => open(window.location.hash);
    onHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  return (
    <section id="projects" className="py-16 sm:py-24 border-t border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Selected work" board="DEPARTURES" />

        {activeTag && (
          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={() => onClearTag?.()}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 border border-ink bg-surface px-4 text-sm text-ink transition-colors duration-150 hover:bg-sign hover:text-on-accent hover:border-sign",
                FOCUS_RING,
              )}
            >
              Showing projects using
              <span className="font-bold">{activeTag}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden
              >
                <path strokeLinecap="square" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span className="sr-only">Clear skill filter</span>
            </button>
            <p className="text-sm text-muted" aria-live="polite">
              {matchCount === 0
                ? `No projects tagged “${activeTag}” yet; every row is dimmed.`
                : `${matchCount} of ${profile.projects.length} projects; the rest are dimmed.`}
            </p>
          </div>
        )}

        <div className="bg-board text-board-ink">
          <div
            aria-hidden
            className={cn(
              "hidden gap-x-3 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-sign sm:px-6 md:grid",
              DEPARTURE_COLS,
            )}
          >
            {HEADER.map((label) => (
              <span key={label} className={label === "Destination" ? "pl-6" : undefined}>
                {label}
              </span>
            ))}
          </div>
          <ol>
            {profile.projects.map((project, i) => (
              <li key={project.title}>
                <DepartureRow project={project} row={ROWS[i]} dimmed={!matches(project.tags)} />
              </li>
            ))}
            {onOpenOs && (
              <li>
                <OsModeRow onOpen={onOpenOs} />
              </li>
            )}
          </ol>
          {onOpenOs && <LedTicker />}
        </div>
      </div>
    </section>
  );
}
