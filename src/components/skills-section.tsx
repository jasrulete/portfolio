import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { countProjectsUsingSkill } from "../data/skill-match";
import { FOCUS_RING } from "./focus-ring";
import SectionHeading from "./section-heading";

// The homepage renders StackBlock inside About (`#stack`); this section
// wrapper exists only for the desktop-OS "Skills.txt" app, which opens the
// same content in its own window.
export default function SkillsSection() {
  return (
    <section id="skills" className="py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Skills" />
        <StackBlock />
      </div>
    </section>
  );
}

// Grouped rows of luggage tags: a group title and a row of tags. A tag that
// maps to at least one project is a link back up to the filtered board: an
// inked tag with its project count in a yellow cell; the rest are faint
// paper tags. The
// difference is visible at rest, not only on hover, so it holds on touch
// screens.
export function StackBlock({
  onSkillSelect,
}: {
  onSkillSelect?: (skill: string) => void;
}) {
  return (
    <div className="space-y-6">
      {profile.skillGroups.map((group) => (
        <div key={group.title}>
          <h4 className="mb-3 font-display text-base font-bold text-ink">{group.title}</h4>
          <div className="flex flex-wrap gap-2">
            {group.items.map((item) => {
              const projectCount = onSkillSelect
                ? countProjectsUsingSkill(item)
                : 0;
              // The punched hole of a luggage tag, at its left end.
              const tagClass =
                "relative inline-flex items-center py-1.5 pr-3 pl-6 text-sm border transition-colors duration-150 before:absolute before:left-2 before:top-1/2 before:size-1.5 before:-translate-y-1/2 before:border before:border-current before:content-['']";

              if (projectCount > 0 && onSkillSelect) {
                return (
                  <a
                    key={item}
                    href="#projects"
                    onClick={() => onSkillSelect(item)}
                    title={`View ${projectCount} project${projectCount > 1 ? "s" : ""} using ${item}`}
                    className={cn(
                      tagClass,
                      "border-ink bg-surface font-bold text-ink hover:border-sign hover:bg-sign hover:text-on-accent",
                      FOCUS_RING,
                    )}
                  >
                    {item}
                    <span className="ml-2 bg-sign px-1.5 font-display text-xs text-on-accent" aria-hidden>
                      {projectCount}
                    </span>
                    <span className="sr-only">
                      , {projectCount} project{projectCount > 1 ? "s" : ""}
                    </span>
                  </a>
                );
              }

              return (
                <span
                  key={item}
                  className={cn(tagClass, "border-line bg-surface text-muted")}
                >
                  {item}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
