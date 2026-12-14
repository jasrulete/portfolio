import { cn } from "../../lib/utils";

/**
 * The JR gate sign (docs/brand.md): black Barlow Condensed letters in a
 * yellow square, the same in both themes. It is decoration, so callers give
 * the link or region its accessible name. Same artwork as public/favicon.svg
 * and docs/brand/logo-icon.svg; change all three together.
 */
export function JrMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center bg-sign font-display font-bold leading-none text-on-accent",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.56) }}
    >
      JR
    </span>
  );
}
