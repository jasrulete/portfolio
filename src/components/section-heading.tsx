/**
 * Left-aligned section heading over the drawing's double title rule (a heavy
 * line over a light one), which draws in as the heading scrolls into view
 * (docs/brand.md §6 and §7). No eyebrow, no text effect.
 *
 * `className` replaces the bottom margin, for sections that put a sub-line
 * under the heading and own the rhythm themselves.
 */
export default function SectionHeading({
  title,
  className = "mb-8 sm:mb-10",
}: {
  title: string;
  className?: string;
}) {
  return (
    <div data-draw className={className}>
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
        {title}
      </h2>
      <span aria-hidden className="heading-rule mt-3 w-24" />
    </div>
  );
}
