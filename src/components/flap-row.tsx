import { cn } from "../../lib/utils";

/**
 * A row of split-flap cells (index.css, "FLAP CELLS"). The real text sits
 * beside the cells for assistive tech, which never hears the cells one by
 * one. `decorative` leaves the real text to the caller, for a cell whose
 * spoken form differs (a test count read as "262 API tests").
 */
export function FlapRow({
  text,
  decorative = false,
  className,
}: {
  /** Final text, set in caps. */
  text: string;
  /** How the cells animate (Task 7). */
  trigger?: "visible" | "none";
  /** When the intro flips this row (Task 7). */
  introDelayMs?: number;
  /** True when the caller renders the real text. */
  decorative?: boolean;
  className?: string;
}) {
  const words = text.split(" ").filter(Boolean);
  return (
    <span className={cn("flap-row", className)}>
      {!decorative && <span className="sr-only">{text}</span>}
      {words.map((word, w) => (
        <span key={w} aria-hidden className="flap-word">
          {[...word].map((char, c) => (
            <span key={c} className="flap-cell">
              {char}
              <span className="flap-top" />
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
