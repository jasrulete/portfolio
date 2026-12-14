// lucide-react was already a dependency; these two glyphs were the only reason
// the site carried a second icon package, so that package is gone.
import { Github, Linkedin } from "lucide-react";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { FlapRow } from "./flap-row";
import { BOARD_FOCUS_RING, FOCUS_RING } from "./focus-ring";
import { JrMark } from "./wordmark";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// __BUILD_DATE__ is the build day as "YYYY-MM-DD" (vite.config.ts). Read from
// its parts, so no time zone can move it a day.
const [year, month, day] = __BUILD_DATE__.split("-").map(Number);
const UPDATED = `UPDATED ${day} ${MONTHS[month - 1]} ${year}`;
const UPDATED_SPOKEN = `Last updated ${day} ${MONTH_NAMES[month - 1]} ${year}`;

/**
 * The page ends on a board strip: the mark, the day the site was last built,
 * and the profile links. Under it, the OS mode link and the copyright.
 */
export default function Footer({ onOpenOs }: { onOpenOs?: () => void }) {
  const { social } = profile;
  const iconLink = cn(
    "p-2.5 text-board-muted transition-colors duration-150 hover:text-sign",
    BOARD_FOCUS_RING,
  );

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="bg-board">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <JrMark size={28} />
              <span className="sr-only">Jeric Rulete</span>
            </span>
            <span className="sr-only">{UPDATED_SPOKEN}</span>
            <FlapRow text={UPDATED} decorative className="text-sm sm:text-base" />
          </div>
          <div className="flex gap-1">
            <a
              href={social.github}
              target="_blank"
              rel="noopener noreferrer"
              className={iconLink}
              aria-label="GitHub"
            >
              <Github size={20} aria-hidden />
            </a>
            <a
              href={social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={iconLink}
              aria-label="LinkedIn"
            >
              <Linkedin size={20} aria-hidden />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:px-6 lg:px-8">
        {/* One of the OS-mode entry points, with the navbar button, the
            OS MODE row in Selected work and the command palette. */}
        {onOpenOs && (
          <button
            type="button"
            onClick={onOpenOs}
            className={cn(
              "self-start text-ink underline decoration-sign decoration-2 underline-offset-4",
              FOCUS_RING,
            )}
          >
            This site also runs as an operating system
          </button>
        )}
        <p>&copy; {new Date().getFullYear()} Jeric Rulete</p>
      </div>
    </footer>
  );
}
