import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { normalizeSkill } from "../data/skill-match";
import { FOCUS_RING } from "./focus-ring";
import { OsModeTile } from "./os-mode-tile";
import { ProjectRow, ProjectSheet } from "./project-card";
import SectionHeading from "./section-heading";

// Selected work: a sheet for each project with the most behind them, then the
// OS-mode sheet, then a plain list for research and smaller work. Which group
// a project lands in is its `tier` in profile.ts. A skill filter applies to
// both groups, and a group with nothing left disappears, heading and all.
//
// On the classic page the sheets stack: each pins under the navbar and the
// next slides over it ("THE SHEET STACK" in index.css, which also says when).

/**
 * A sheet's place in the stack: its index, the view timeline it names, and
 * the one it steps back on (the next sheet's). index.css scopes six names.
 */
function sheetVars(i: number) {
  return {
    "--i": i,
    "--name": `--sheet-${i}`,
    "--next": `--sheet-${i + 1}`,
  } as CSSProperties;
}

/** When the sheets stack. Mirrors the media query in index.css. */
const STACK_QUERY =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";
export default function Projects({
  activeTag = null,
  onClearTag,
  onOpenOs,
}: {
  activeTag?: string | null;
  onClearTag?: () => void;
  /** Present only on the classic page, so the OS's own Projects app has no tile. */
  onOpenOs?: (preview?: HTMLElement | null) => void;
}) {
  const filtered = activeTag
    ? profile.projects.filter((p) =>
        p.tags.some((t) => normalizeSkill(t) === normalizeSkill(activeTag)),
      )
    : profile.projects;

  const tiled = filtered.filter((p) => p.tier !== "list");
  const listed = filtered.filter((p) => p.tier === "list");
  const showOsTile = Boolean(onOpenOs) && !activeTag;
  const sheetCount = tiled.length + (showOsTile ? 1 : 0);
  const stack = Boolean(onOpenOs);
  const stackRef = useRef<HTMLOListElement>(null);

  // A sheet with its case study open stops pinning (index.css), so it falls
  // back to its place in the page, which may be above the screen. Follow it
  // there at once: it lands just under the navbar, about where it was pinned,
  // so it reads as the sheet opening in place. `toggle` does not bubble,
  // hence the capturing listener.
  useEffect(() => {
    const list = stackRef.current;
    if (!stack || !list) return;
    const onToggle = (e: Event) => {
      const details = e.target as HTMLDetailsElement;
      if (!details.open || !window.matchMedia(STACK_QUERY).matches) return;
      const sheet = details.closest<HTMLElement>(".sheet");
      if (sheet && sheet.getBoundingClientRect().top < 64) {
        sheet.scrollIntoView({ block: "start", behavior: "instant" });
      }
    };
    list.addEventListener("toggle", onToggle, true);
    return () => list.removeEventListener("toggle", onToggle, true);
  }, [stack]);

  return (
    <section id="projects" className="py-16 sm:py-24 border-t border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Selected work" />

        {activeTag && (
          <div className="flex mb-8">
            <button
              type="button"
              onClick={() => onClearTag?.()}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-xs text-sm text-ink bg-surface border border-accent/60 hover:border-accent transition-colors duration-150",
                FOCUS_RING,
              )}
            >
              Showing projects using
              <span className="font-mono font-semibold text-accent">
                {activeTag}
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span className="sr-only">Clear skill filter</span>
            </button>
          </div>
        )}

        {sheetCount > 0 && (
          <ol
            ref={stackRef}
            className={cn("@container grid gap-6 sm:gap-8", stack && "sheet-stack")}
          >
            {tiled.map((project, i) => (
              <li
                key={project.title}
                className="sheet"
                style={sheetVars(i)}
              >
                <ProjectSheet
                  project={project}
                  sheet={i + 1}
                  of={sheetCount}
                  priority={i === 0}
                />
              </li>
            ))}
            {showOsTile && onOpenOs && (
              <li className="sheet" style={sheetVars(tiled.length)}>
                <OsModeTile onOpen={onOpenOs} sheet={sheetCount} of={sheetCount} />
              </li>
            )}
          </ol>
        )}

        {listed.length > 0 && (
          <div className={sheetCount > 0 ? "mt-14" : undefined}>
            <h3 className="text-lg font-semibold tracking-tight text-ink mb-3">
              Research and smaller projects
            </h3>
            <div className="border-t border-line">
              {listed.map((project) => (
                <ProjectRow key={project.title} project={project} />
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-12">
            <p className="text-muted">
              No projects tagged &ldquo;{activeTag}&rdquo; yet.
            </p>
            <button
              type="button"
              onClick={() => onClearTag?.()}
              className={cn(
                "mt-4 inline-flex items-center rounded-xs border border-draft px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent transition-colors duration-150",
                FOCUS_RING,
              )}
            >
              Show all projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
