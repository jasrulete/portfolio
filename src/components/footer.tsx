// lucide-react was already a dependency; these two glyphs were the only reason
// the site carried a second icon package, so that package is gone.
import { Github, Linkedin } from "lucide-react";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { FOCUS_RING } from "./focus-ring";
import { Wordmark } from "./wordmark";

const revised = new Date(__BUILD_DATE__).toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
});

/**
 * The page ends on the drawing's title block: who drew it, in what role,
 * where, and when it last changed (the build date). Plain sentence-case
 * labels over values, ruled into cells.
 */
export default function Footer({ onOpenOs }: { onOpenOs?: () => void }) {
  const { social, title, location, shortName } = profile;

  const cells = [
    { label: "Drawn by", value: shortName },
    { label: "Role", value: title },
    { label: "Location", value: location },
    { label: "Revised", value: revised, mono: true },
  ];

  return (
    <footer className="bg-canvas border-t border-line py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          data-draw
          className="drafted grid md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b md:border-b-0 md:border-r border-draft/40">
            <Wordmark className="text-xl text-ink" />
            <div className="flex gap-1">
              <a
                href={social.github}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("p-2.5 rounded-xs text-muted hover:text-ink transition-colors duration-150", FOCUS_RING)}
                aria-label="GitHub"
              >
                <Github size={20} aria-hidden />
              </a>
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={cn("p-2.5 rounded-xs text-muted hover:text-ink transition-colors duration-150", FOCUS_RING)}
                aria-label="LinkedIn"
              >
                <Linkedin size={20} aria-hidden />
              </a>
            </div>
          </div>

          {/* Each cell draws its left and top rules; the outer edge of each
              is pulled under the frame and clipped. */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 overflow-hidden">
            {cells.map((cell) => (
              <div
                key={cell.label}
                className="-ml-px -mt-px border-l border-t border-draft/40 px-5 py-4"
              >
                <dt className="text-xs text-muted">{cell.label}</dt>
                <dd
                  className={cn(
                    "mt-1 text-sm text-ink",
                    cell.mono && "font-mono",
                  )}
                >
                  {cell.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-between text-sm text-muted">
          {/* One of the OS-mode entry points, with the navbar button, the
              Selected work tile and the command palette. */}
          {onOpenOs && (
            <button
              type="button"
              onClick={onOpenOs}
              className={cn(
                "self-start rounded-xs underline underline-offset-4 hover:text-ink transition-colors duration-150",
                FOCUS_RING,
              )}
            >
              This site also runs as an operating system
            </button>
          )}
          <p>&copy; {new Date().getFullYear()} Jeric Rulete</p>
        </div>
      </div>
    </footer>
  );
}
