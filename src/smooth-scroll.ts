import Lenis from "lenis";

// Smooth wheel scrolling on the classic page (docs/brand.md, motion). One
// Lenis instance at a time, started by App.tsx only on the classic page,
// never under reduced motion and never during the intro. Touch scrolling
// stays native. Same-page hash links go through Lenis's `anchors` option,
// which lets the browser update the URL (so back and forward work) and
// honours each target's `scroll-margin-top`; the navbar clearance lives in
// index.css only, so nothing here adds an offset.

let lenis: Lenis | null = null;
let firstStart = true;
// A scroll asked for while paused. Lenis's start() resets the instance and
// so cancels a scroll in flight; resuming replays this one instead.
let pending: [target: string | HTMLElement | number, opts: { immediate?: boolean }] | null = null;

/** Starts the one Lenis instance; returns the function that destroys it. */
export function startSmoothScroll(): () => void {
  lenis?.destroy();
  const instance = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
  lenis = instance;

  // A page opened at a #section lands there, whatever the browser's own jump
  // did before Lenis took over. Only on the first start: a later one (after
  // the intro, or back from OS mode) keeps the visitor where they are.
  if (firstStart) {
    firstStart = false;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) instance.scrollTo(target, { immediate: true, force: true });
  }

  return () => {
    instance.destroy();
    if (lenis === instance) {
      lenis = null;
      pending = null;
    }
  };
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
