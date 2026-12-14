import { FlapRow } from "./flap-row";

/**
 * A section's sign: the board word in yellow flap cells beside the real
 * heading, the way a concourse sign pairs a pictogram with its label. The
 * board word is decoration; the `h2` is what assistive tech reads.
 *
 * `className` replaces the bottom margin, for sections that put a sub-line
 * under the heading and own the rhythm themselves.
 */
export default function SectionHeading({
  title,
  board,
  className = "mb-8 sm:mb-10",
}: {
  title: string;
  board?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {board && (
          <FlapRow text={board} trigger="visible" decorative className="flap-row--sign flex-nowrap text-2xl sm:text-[1.75rem]" />
        )}
        <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
      </div>
    </div>
  );
}
