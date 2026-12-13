import { useEffect, useState } from "react";

const ZONE = "Asia/Manila";
const FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * The time in Cebu now, so a remote client sees the overlap at a glance.
 * It ticks on the minute, with no seconds and no live region: it is a fact
 * to read, not a change to announce.
 */
export function LocalTime({ className }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const date = new Date();
      setNow(date);
      timer = window.setTimeout(tick, 60_000 - (date.getTime() % 60_000) + 50);
    };
    timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <time dateTime={now.toISOString()} className={className}>
      {FORMAT.format(now)}
    </time>
  );
}
