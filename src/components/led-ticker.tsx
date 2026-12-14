import { announcements, cebuTime, type BoardProject } from "../data/board";
import { profile } from "../data/profile";
import { FlapRow } from "./flap-row";

const PROJECTS: readonly BoardProject[] = profile.projects;

/** The LED announcement line under the sign band. Static until Task 9. */
export function LedTicker() {
  const [first] = announcements(PROJECTS, { cebuTime: cebuTime(new Date()), loadMs: null });
  return (
    <div className="bg-board border-t border-board-line px-4 py-2.5 text-sm sm:px-6">
      <FlapRow text={first} className="flap-row--led" />
    </div>
  );
}
