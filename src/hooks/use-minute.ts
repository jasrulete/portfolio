import { useEffect, useState } from "react";

/**
 * The current time, re-read on each minute boundary. For clocks that show
 * hours and minutes only, so they never re-render between minutes.
 */
export function useMinute() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer = 0;
    const schedule = (from: number) => {
      timer = window.setTimeout(tick, 60_000 - (from % 60_000) + 50);
    };
    const tick = () => {
      const date = new Date();
      setNow(date);
      schedule(date.getTime());
    };
    schedule(Date.now());
    return () => window.clearTimeout(timer);
  }, []);

  return now;
}
