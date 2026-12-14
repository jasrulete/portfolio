import { cebuTime } from "../data/board";
import { useMinute } from "../hooks/use-minute";

/**
 * The time in Cebu now, so a remote client sees the overlap at a glance.
 * It ticks on the minute, with no seconds and no live region: it is a fact
 * to read, not a change to announce.
 */
export function LocalTime({ className }: { className?: string }) {
  const now = useMinute();
  return (
    <time dateTime={now.toISOString()} className={className}>
      {cebuTime(now)}
    </time>
  );
}
