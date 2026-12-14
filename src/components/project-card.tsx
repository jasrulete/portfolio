// project-card.tsx
//
// A project as a row on the departures board, whose case study opens as a
// boarding pass under it. The row is a native <details>, so the pass stays
// in the DOM for crawlers and screen readers while the board stays
// scannable. The feature and the tiles start open; the list rows start shut
// (their `tier` in profile.ts). See docs/brand.md.

import { useState } from "react";
import kitchen_line from "../assets/kitchen-line.jpg";
import nexus_crm from "../assets/nexus-crm.jpg";
import pulse from "../assets/pulse.jpg";
import shelfstock from "../assets/shelfstock.jpg";
import { cn } from "../../lib/utils";
import type { BoardRow } from "../data/board";
import { profile } from "../data/profile";
import { FlapRow } from "./flap-row";
import { FOCUS_RING } from "./focus-ring";

export type Project = (typeof profile.projects)[number];

const projectImages: Record<string, string> = {
  ShelfStock: shelfstock,
  "Nexus CRM": nexus_crm,
  Pulse: pulse,
  "Kitchen Line Supply (Shopify Theme)": kitchen_line,
};

/**
 * The board's columns from `md` up: date, flight, destination, tests, link,
 * status. Below `md` a row shows its destination and status only.
 */
export const DEPARTURE_COLS =
  "md:grid-cols-[4.25rem_4rem_minmax(0,1fr)_5.25rem_4.75rem_6.5rem]";
const WIDE = "hidden md:block";
const ONE_LINE = "flex-nowrap";

/**
 * Where a feature fact's marker sits on its screenshot, in percent of the
 * image (every screenshot is 1280×769). Only a fact whose subject is visible
 * in the screenshot gets one; its number repeats beside the fact on the
 * pass's stub.
 */
const CALLOUTS: Record<string, Record<string, { x: number; y: number }>> = {
  ShelfStock: {
    // The search box.
    "search on 40k rows": { x: 14, y: 55.8 },
    // The "3 left" stock count, which the row-locked checkout keeps true.
    "API tests": { x: 59, y: 19 },
  },
};

/**
 * One departure: the row is the <summary> (no links inside it, so a click
 * anywhere on it opens the pass), and the boarding pass is the rest. A row
 * whose tags miss the active skill is `dimmed`: it stays, openable, with its
 * status blank and its text in the board's muted colour.
 */
export function DepartureRow({
  project,
  row,
  dimmed,
}: {
  project: Project;
  row: BoardRow;
  dimmed: boolean;
}) {
  return (
    <details
      id={`pass-${row.flight}`}
      data-dimmed={dimmed ? "" : undefined}
      className="disclosure-grow group border-t border-board-line"
    >
      <summary
        data-cursor="OPEN →"
        className={cn(
          "grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-board-line/50 sm:px-6",
          DEPARTURE_COLS,
          "focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sign",
        )}
      >
        <span className={WIDE}>
          <FlapRow text={row.date} trigger="visible" className={ONE_LINE} />
        </span>
        <span className={WIDE}>
          <FlapRow text={row.flight} trigger="visible" className={ONE_LINE} />
        </span>
        <h3 className="flex items-start gap-2 font-display text-lg font-bold uppercase leading-tight tracking-[0.04em] text-board-ink [[data-dimmed]_&]:text-board-muted">
          <ChevronIcon className="mt-1 text-sign" />
          {row.destination}
        </h3>
        <span className={WIDE}>
          {row.tests && (
            <>
              <FlapRow text={row.tests} trigger="visible" decorative className={ONE_LINE} />
              <span className="sr-only">{row.testsSpoken}</span>
            </>
          )}
        </span>
        <span className={WIDE}>
          <FlapRow text={row.link} trigger="visible" className={ONE_LINE} />
        </span>
        <span>
          <FlapRow text={dimmed ? "" : row.status} trigger="visible" className={ONE_LINE} />
        </span>
        <span className="col-span-full max-w-prose pl-6 text-sm leading-relaxed text-board-muted md:col-start-3 md:pl-6">
          {project.summary}
        </span>
      </summary>
      <BoardingPass project={project} row={row} />
    </details>
  );
}

/**
 * The case study as a boarding pass: paper in both themes, the screenshot
 * and the write-up on the left, and a perforated stub holding the facts.
 */
function BoardingPass({ project, row }: { project: Project; row: BoardRow }) {
  const image = projectImages[project.title];
  const facts = project.tier === "feature" && "facts" in project ? project.facts : [];
  const callouts = CALLOUTS[project.title] ?? {};
  const markers = facts.filter((fact) => callouts[fact.label]);

  const stub: { label: string; value: string; marker?: number }[] = [
    { label: "Flight", value: row.flight },
    { label: "Period", value: project.period },
    { label: "Type", value: project.subtitle },
    ...(facts.length
      ? facts.map((fact) => ({
          label: fact.label,
          value: fact.value,
          marker: markers.indexOf(fact) + 1 || undefined,
        }))
      : row.testsSpoken
        ? [{ label: "Tests", value: row.testsSpoken }]
        : []),
  ];

  return (
    <div className="paper mx-4 mb-4 grid sm:mx-6 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0 p-5 sm:p-6">
        {image && (
          <div className="relative mb-6 aspect-1280/769 overflow-hidden border border-line">
            <ProjectImage src={image} priority={project.tier === "feature"} />
            {markers.map((fact, i) => {
              const at = callouts[fact.label];
              return (
                <span
                  key={fact.label}
                  aria-hidden
                  className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center bg-sign font-display text-sm font-bold text-on-accent outline-2 outline-on-accent"
                  style={{ left: `${at.x}%`, top: `${at.y}%` }}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
        )}
        <CaseStudy project={project} />
        <TagList tags={project.tags} className="mt-6" />
        <ProjectLinks project={project} className="mt-6" />
      </div>
      <dl className="grid content-start gap-4 border-t-2 border-dashed border-edge p-5 sm:p-6 md:border-t-0 md:border-l-2">
        {stub.map((item) => (
          <div key={item.label}>
            <dt className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.12em] text-muted">
              {item.marker && (
                <span aria-hidden className="grid size-5 place-items-center bg-sign text-on-accent">
                  {item.marker}
                </span>
              )}
              {item.label}
            </dt>
            <dd className="mt-1 font-display text-lg font-bold leading-snug text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function CaseStudy({ project }: { project: Project }) {
  return (
    <div className="max-w-prose space-y-5">
      <p className="leading-relaxed text-ink">{project.description}</p>
      <dl className="space-y-5">
        <div>
          <dt className="mb-1 font-display text-base font-bold text-ink">The challenge</dt>
          <dd className="leading-relaxed text-muted">{project.challenge}</dd>
        </div>
        {"architecture" in project && (
          <div>
            <dt className="mb-1 font-display text-base font-bold text-ink">How it&apos;s built</dt>
            <dd className="leading-relaxed text-muted">{project.architecture as string}</dd>
          </div>
        )}
        {"outcome" in project && (
          <div>
            <dt className="mb-1 font-display text-base font-bold text-ink">Outcome</dt>
            <dd className="leading-relaxed text-muted">{project.outcome as string}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function TagList({ tags, className }: { tags: readonly string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Stack">
      {tags.map((tag) => (
        <li key={tag} className="border border-line px-2 py-1 text-xs text-muted">
          {tag}
        </li>
      ))}
    </ul>
  );
}

/**
 * Every screenshot in src/assets is 1280×769. The attributes give a client
 * with no CSS the intrinsic size; the parent box reserves the space, so there
 * is no layout shift either way.
 */
const SHOT_WIDTH = 1280;
const SHOT_HEIGHT = 769;

function ProjectImage({ src, priority }: { src: string; priority: boolean }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!loaded && <div className="absolute inset-0 bg-line" />}
      {/* alt="" — the destination names the project right above. */}
      <img
        src={src}
        alt=""
        width={SHOT_WIDTH}
        height={SHOT_HEIGHT}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        ref={(el) => {
          if (el?.complete) setLoaded(true);
        }}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-200",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </>
  );
}

/**
 * Demo first, source second, and nothing when a project has neither. Each
 * link carries the project name for screen readers; a password-gated demo
 * says its password beside the link.
 */
function ProjectLinks({ project, className }: { project: Project; className?: string }) {
  const github = "github" in project ? project.github : undefined;
  const demo = "demo" in project ? project.demo : undefined;
  const password = "demoPassword" in project ? project.demoPassword : undefined;

  if (!github && !demo) return null;

  const base = cn(
    "inline-flex min-h-11 items-center gap-1.5 font-display text-base font-bold uppercase tracking-[0.06em] text-ink underline decoration-sign decoration-2 underline-offset-4",
    FOCUS_RING,
  );

  return (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-2", className)}>
      {demo && (
        <span className="inline-flex flex-wrap items-center gap-x-3">
          <a href={demo} data-cursor="DEMO ↗" className={base} target="_blank" rel="noopener noreferrer">
            <ExternalIcon />
            Live demo
            <span className="sr-only"> for {project.title}</span>
          </a>
          {password && <span className="text-sm text-muted">Password: {password}</span>}
        </span>
      )}
      {github && (
        <a href={github} data-cursor="SOURCE ↗" className={base} target="_blank" rel="noopener noreferrer">
          <GithubIcon />
          Source
          <span className="sr-only"> for {project.title}</span>
        </a>
      )}
    </div>
  );
}

/**
 * Points right when the disclosure is shut and down when it is open. The
 * rotation rides the global prefers-reduced-motion backstop in index.css.
 */
export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-90", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden
    >
      <path strokeLinecap="square" strokeWidth={2.5} d="M9 5l7 7-7 7" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path strokeLinecap="square" strokeWidth={2.5} d="M14 4h6v6M20 4L10 14M18 14v6H4V6h6" />
    </svg>
  );
}
