// project-card.tsx
//
// The two ways a project renders in Selected work, picked by its `tier` in
// profile.ts: a drawing sheet (the feature, with its facts and callouts, and
// the tiles), and a plain list row. Every form keeps the full case study
// behind a native <details>, so the detail stays in the DOM for crawlers and
// screen readers while the page stays scannable. See docs/brand.md §6.

import { useState } from "react";
import kitchen_line from "../assets/kitchen-line.jpg";
import nexus_crm from "../assets/nexus-crm.jpg";
import pulse from "../assets/pulse.jpg";
import shelfstock from "../assets/shelfstock.jpg";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { FOCUS_RING } from "./focus-ring";
import { SHEET } from "./sheet";

export type Project = (typeof profile.projects)[number];

const projectImages: Record<string, string> = {
  ShelfStock: shelfstock,
  "Nexus CRM": nexus_crm,
  Pulse: pulse,
  "Kitchen Line Supply (Shopify Theme)": kitchen_line,
};

/** "Sheet 2 of 4", as in a drawing's title block. */
export function SheetNumber({ sheet, of }: { sheet: number; of: number }) {
  return (
    <p className="font-mono text-xs text-muted">
      Sheet {sheet} of {of}
    </p>
  );
}

/**
 * Where a feature fact's leader line lands on its screenshot, in percent of
 * the image (every screenshot is 1280×769). Only a fact whose subject is
 * visible in the screenshot gets one; the rest sit in the row unannotated.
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
 * A project as a drawing sheet: the screenshot on one side, the words on the
 * other. The feature's facts sit under its screenshot like a drawing's
 * annotations, each joined by a leader line to the thing it measures (from
 * md up; on a phone they are a plain row). Only the feature has facts.
 */
export function ProjectSheet({
  project,
  sheet,
  of,
  priority = false,
}: {
  project: Project;
  sheet: number;
  of: number;
  priority?: boolean;
}) {
  const image = projectImages[project.title];
  const facts =
    project.tier === "feature" && "facts" in project ? project.facts : [];
  const callouts = CALLOUTS[project.title] ?? {};

  return (
    <article data-draw className={SHEET}>
      {image && (
        <div className="border-b border-line @3xl:border-b-0 @3xl:border-r">
          <div className="relative aspect-1280/769 overflow-hidden">
            <ProjectImage src={image} priority={priority} className="develop" />
            {facts.map((fact) => {
              const at = callouts[fact.label];
              if (!at) return null;
              return (
                <span key={fact.label} aria-hidden className="hidden md:block">
                  <span
                    className="leader absolute bottom-0 w-px bg-accent-fill shadow-[0_0_0_1px_rgb(13_36_56/0.55)]"
                    style={{ left: `${at.x}%`, top: `calc(${at.y}% + 7px)` }}
                  />
                  <span
                    className="leader-dot absolute size-3.5 rounded-full border-2 border-accent-fill shadow-[0_0_0_1.5px_rgb(13_36_56/0.85)]"
                    style={{ left: `calc(${at.x}% + 0.5px)`, top: `${at.y}%` }}
                  />
                </span>
              );
            })}
          </div>
          {facts.length > 0 && (
            // Value above label, no separator glyphs: three facts, not a
            // "A · B · C" meta string. Annotated facts hang from their
            // leader's x; on a phone `left` does nothing and they flow as a
            // row.
            <dl className="relative flex flex-wrap gap-x-8 gap-y-3 px-5 py-5 sm:px-6 md:h-18 md:p-0">
              {facts.map((fact) => {
                const at = callouts[fact.label];
                return (
                  <div
                    key={fact.label}
                    style={at ? { left: `${at.x}%` } : undefined}
                    className={cn(
                      "flex flex-col-reverse md:absolute md:top-0 md:pt-3",
                      at ? "md:border-l md:border-accent md:pl-3" : "md:right-6",
                    )}
                  >
                    <dt className="text-xs text-muted">{fact.label}</dt>
                    <dd className="font-mono text-lg text-ink">{fact.value}</dd>
                  </div>
                );
              })}
            </dl>
          )}
        </div>
      )}
      <div className="p-5 sm:p-6 flex flex-col">
        <SheetNumber sheet={sheet} of={of} />
        <h3 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-ink">
          {project.title}
        </h3>
        <p className="mt-2 max-w-prose text-muted leading-relaxed">
          {project.summary}
        </p>
        <ProjectLinks project={project} className="mt-5" />
        <CaseStudyDisclosure project={project} />
      </div>
    </article>
  );
}

/**
 * A plain row for research and smaller projects. No scroll motion: a surface
 * band wipes in under the row on hover or keyboard focus (`row-band`).
 */
export function ProjectRow({ project }: { project: Project }) {
  return (
    <article className="row-band py-4 border-b border-line">
      <div className="grid gap-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] md:gap-6">
        <h4 className="font-semibold text-ink">{project.title}</h4>
        <p className="text-sm text-muted leading-relaxed">{project.summary}</p>
        <p className="font-mono text-sm text-muted md:text-right">
          {yearOf(project.period)}
        </p>
      </div>
      <CaseStudyDisclosure project={project} withLinks compact />
    </article>
  );
}

/** The last four-digit year in a period string ("July – August 2026" → 2026). */
function yearOf(period: string): string {
  const years = period.match(/\d{4}/g);
  return years ? years[years.length - 1] : "";
}

function CaseStudyDisclosure({
  project,
  withLinks = false,
  compact = false,
}: {
  project: Project;
  withLinks?: boolean;
  compact?: boolean;
}) {
  return (
    <details className={cn("disclosure-grow group", compact ? "mt-2" : "mt-4")}>
      <summary
        className={cn(
          "cursor-pointer list-none inline-flex items-center gap-2 rounded-md min-h-11 text-sm font-semibold text-accent",
          FOCUS_RING,
        )}
      >
        <ChevronIcon />
        How it was built
        <span className="sr-only">, {project.title}</span>
      </summary>
      <CaseStudy project={project} />
      {withLinks && <ProjectLinks project={project} className="mt-5" />}
      <TagList tags={project.tags} className="mt-5" />
    </details>
  );
}

function CaseStudy({ project }: { project: Project }) {
  return (
    <div className="mt-3 space-y-5 max-w-prose">
      <p className="text-ink leading-relaxed">{project.description}</p>
      <dl className="space-y-5">
        <div>
          <dt className="text-sm font-semibold text-ink mb-1">The challenge</dt>
          <dd className="text-muted leading-relaxed">{project.challenge}</dd>
        </div>
        {"architecture" in project && (
          <div>
            <dt className="text-sm font-semibold text-ink mb-1">
              How it&apos;s built
            </dt>
            <dd className="text-muted leading-relaxed">
              {project.architecture as string}
            </dd>
          </div>
        )}
        {"outcome" in project && (
          <div>
            <dt className="text-sm font-semibold text-ink mb-1">Outcome</dt>
            <dd className="text-muted leading-relaxed">
              {project.outcome as string}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function TagList({
  tags,
  className,
}: {
  tags: readonly string[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label="Stack">
      {tags.map((tag) => (
        <li
          key={tag}
          className="font-mono text-xs text-muted border border-line rounded-xs px-2 py-1"
        >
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

function ProjectImage({
  src,
  priority,
  className,
}: {
  src: string;
  priority: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      {!loaded && <div className="absolute inset-0 bg-line animate-pulse" />}
      {/* alt="" — the title is announced by the heading right below. */}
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
          "absolute inset-0 w-full h-full object-cover transition-opacity duration-200",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    </>
  );
}

/**
 * Demo first, source second, and nothing when a project has neither. Text
 * links rather than buttons: the page has one filled button (the hero's), and
 * a tile full of them would compete with it. Each link carries the project
 * name for screen readers.
 */
function ProjectLinks({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const hasGithub = "github" in project && Boolean(project.github);
  const hasDemo = "demo" in project && Boolean(project.demo);

  if (!hasGithub && !hasDemo) return null;

  const base = cn(
    "inline-flex items-center gap-1.5 rounded-md min-h-11 text-sm font-semibold transition-colors duration-150",
    FOCUS_RING,
  );

  return (
    <div className={cn("flex gap-5 flex-wrap", className)}>
      {hasDemo && (
        <a
          href={project.demo as string}
          className={cn(base, "text-accent hover:underline underline-offset-4")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalIcon />
          Live demo
          <span className="sr-only"> for {project.title}</span>
        </a>
      )}
      {hasGithub && (
        <a
          href={project.github as string}
          className={cn(base, "text-muted hover:text-ink")}
          target="_blank"
          rel="noopener noreferrer"
        >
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
export function ChevronIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-90"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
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
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );
}
