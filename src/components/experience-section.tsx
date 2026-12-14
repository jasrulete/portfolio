import { cn } from "../../lib/utils";
import { arrivalStatus } from "../data/board";
import { profile } from "../data/profile";
import { FlapRow } from "./flap-row";
import { FOCUS_RING } from "./focus-ring";
import { ChevronIcon } from "./project-card";
import SectionHeading from "./section-heading";

type ExperienceItem = (typeof profile.experience)[number];

// The arrivals board: each developer role is a board row (period, role and
// company, and AT GATE for the role still going) that opens onto its
// highlights, so the section starts as a short list. Work marked `compact` in
// profile.ts (volunteering, the family business) gets one line each under
// "Also", with no status, its details a click away too. Education closes the
// section.

/** Period, role and company, status. Below `md` the status moves under the role. */
const ARRIVAL_COLS = "md:grid-cols-[11rem_minmax(0,1fr)_7rem]";

export default function ExperienceSection() {
  const full = profile.experience.filter((item) => !("compact" in item));
  const compact = profile.experience.filter((item) => "compact" in item);

  return (
    <section id="experience" className="py-16 sm:py-24 border-t border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Experience" board="ARRIVALS" />

        <div className="max-w-4xl">
          <div
            aria-hidden
            className={cn(
              "hidden gap-x-4 bg-board px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-sign sm:px-6 md:grid",
              ARRIVAL_COLS,
            )}
          >
            <span>Period</span>
            <span>Role, from</span>
            <span>Status</span>
          </div>
          {full.map((item) => (
            <ArrivalRow key={item.title} item={item} />
          ))}

          {compact.length > 0 && (
            <div data-reveal className="pt-10">
              <h3 className="mb-2 font-display text-lg font-bold text-ink">Also</h3>
              {compact.map((item) => (
                <CompactRow key={item.title} item={item} />
              ))}
            </div>
          )}

          <Education />
        </div>
      </div>
    </section>
  );
}

function ArrivalRow({ item }: { item: ExperienceItem }) {
  const status = arrivalStatus(item.period);
  return (
    <details className="disclosure-grow group">
      <summary
        data-cursor="OPEN →"
        className={cn(
          "grid cursor-pointer list-none gap-x-4 gap-y-1 border-t border-board-line bg-board px-4 py-3 transition-colors duration-150 hover:bg-board-line/50 sm:px-6",
          ARRIVAL_COLS,
          "focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sign",
        )}
      >
        <span className="font-display text-sm font-bold uppercase tracking-[0.06em] text-board-muted md:pt-1">
          {item.period}
        </span>
        <span>
          <h3 className="flex items-start gap-2 font-display text-xl font-bold uppercase leading-tight tracking-[0.03em] text-board-ink">
            <ChevronIcon className="mt-1 text-sign" />
            {item.title}
          </h3>
          <span className="block pl-6 text-board-muted">{item.org}</span>
        </span>
        <span className="mt-1 md:mt-0 md:pt-1">
          {status && <FlapRow text={status} trigger="visible" className="flap-row--sign flex-nowrap text-base" />}
        </span>
      </summary>
      <Highlights items={item.highlights} className="py-5 pr-4 pl-9 sm:pr-6 sm:pl-11 md:pl-[13.5rem]" />
    </details>
  );
}

function Highlights({
  items,
  className,
}: {
  items: readonly string[];
  className?: string;
}) {
  return (
    <ul className={cn("list-disc pl-5 space-y-2 text-muted marker:text-edge", className)}>
      {items.map((highlight) => (
        <li key={highlight} className="max-w-prose leading-relaxed">
          {highlight}
        </li>
      ))}
    </ul>
  );
}

function CompactRow({ item }: { item: ExperienceItem }) {
  return (
    <details className="disclosure-grow group border-t border-line py-3">
      <summary
        className={cn(
          "grid min-h-11 cursor-pointer list-none gap-1 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6",
          FOCUS_RING,
        )}
      >
        <span className="flex items-center gap-2">
          <ChevronIcon className="text-accent" />
          <span className="font-bold text-ink">{item.title}</span>
          <span className="text-muted">, {item.org}</span>
        </span>
        <span className="font-display text-sm font-bold uppercase tracking-[0.06em] text-muted">
          {item.period}
        </span>
      </summary>
      <Highlights items={item.highlights} className="mt-3 pl-6 text-sm" />
    </details>
  );
}

// Education sits with the work history, not with the bio. The coursework
// chips are inert labels.
function Education() {
  const { education, cvUrl } = profile;

  return (
    <div data-reveal className="pt-12">
      <h3 className="mb-4 font-display text-2xl font-bold text-ink">Education</h3>
      <article className="grid gap-1 border-t border-line pt-5 md:grid-cols-[11rem_1fr] md:gap-x-10">
        <p className="font-display text-sm font-bold uppercase tracking-[0.06em] text-muted md:pt-1">
          Graduated {education.graduated}
        </p>
        <div>
          <h4 className="font-display text-xl font-bold leading-tight text-ink">{education.degree}</h4>
          <p className="text-muted">
            {education.school}, {education.campus}
          </p>
          <ul className="mt-2 text-sm text-muted">
            {education.honors.split(" · ").map((honor) => (
              <li key={honor}>{honor}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-bold text-ink">Relevant coursework</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {education.coursework.map((course) => (
              <li key={course} className="border border-line bg-surface px-2.5 py-1 text-xs text-muted">
                {course}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <a
              href={cvUrl}
              download="Jeric-Rulete_CV.pdf"
              className={cn(
                "font-bold text-ink underline decoration-sign decoration-2 underline-offset-4",
                FOCUS_RING,
              )}
            >
              Full CV (PDF), the longer academic version
            </a>
          </p>
        </div>
      </article>
    </div>
  );
}
