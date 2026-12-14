import Lenis from "lenis";

// Smooth wheel scrolling on the classic page (docs/brand.md, motion). One
// Lenis instance at a time, started by App.tsx only on the classic page,
// never under reduced motion and never during the intro. Touch scrolling
// stays native. Same-page hash links go through Lenis's `anchors` option,
// which lets the browser update the URL (so back and forward work) and
// honours each target's `scroll-margin-top`; the navbar clearance lives in
// index.css only, so nothing here adds an offset.

let lenis: Lenis | null = null;
// A scroll asked for while paused. Lenis's start() resets the instance and
// so cancels a scroll in flight; resuming replays this one instead.
let pending: [target: string | HTMLElement | number, opts: { immediate?: boolean }] | null = null;

/** Starts the one Lenis instance; returns the function that destroys it. */
export function startSmoothScroll(): () => void {
  lenis?.destroy();
  const instance = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
  lenis = instance;

  return () => {
    instance.destroy();
    if (lenis === instance) {
      lenis = null;
      pending = null;
    }
  };
}

/** The id a location hash names; a malformed escape stays as typed. */
export function hashId(hash: string): string {
  const raw = hash.replace(/^#/, "");
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Lands a page opened at a #section on it, with or without Lenis. The
 * browser's own jump finds nothing, because the sections render after it,
 * and the web fonts rewrap rows above the target when they arrive, as late
 * as a frame after `document.fonts.ready`. So it lands now and again on each
 * change of the page's size until then, unless the visitor scrolls.
 */
export function landOnHash(): void {
  const id = hashId(window.location.hash);
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  let landed = -1;
  const observer = new ResizeObserver(() => land());
  const land = () => {
    // A page that shrank may have clamped the scroll itself; that is not the
    // visitor moving.
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (landed >= 0 && Math.abs(window.scrollY - Math.min(landed, max)) >= 2) {
      observer.disconnect();
      return;
    }
    // Lenis clamps to the page height it last measured, refreshed only after
    // a 250 ms debounce, so a page that just grew would stop short.
    lenis?.resize();
    scrollToTarget(target, { immediate: true });
    landed = window.scrollY;
  };
  land();
  observer.observe(document.body);
  // Read after the first landing: its layout is what asks for the fonts.
  void document.fonts.ready.then(() =>
    requestAnimationFrame(() => requestAnimationFrame(() => observer.disconnect())),
  );
}

/**
 * Scrolls to a pixel offset, a CSS selector or an element: through Lenis when
 * it is running (forced, so a paused instance still moves), else natively,
 * where the CSS `scroll-behavior` decides smooth or not.
 */
export function scrollToTarget(
  target: string | HTMLElement | number,
  opts: { immediate?: boolean } = {},
): void {
  if (lenis) {
    lenis.scrollTo(target, { immediate: opts.immediate, force: true });
    pending = lenis.isStopped ? [target, opts] : null;
    return;
  }
  const behavior: ScrollBehavior = opts.immediate ? "instant" : "auto";
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior });
    return;
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior });
}

/** Holds the page still (the command palette is open) or lets it scroll again. */
export function pauseSmoothScroll(paused: boolean): void {
  if (paused) {
    lenis?.stop();
    return;
  }
  lenis?.start();
  if (pending) {
    const [target, opts] = pending;
    pending = null;
    scrollToTarget(target, opts);
  }
}
