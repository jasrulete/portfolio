import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";

// The wayfinding cursor (docs/brand.md, motion). On the classic page, on a
// fine pointer, a yellow arrow follows the mouse; over an action it slides out
// a sign naming it, read from the closest `data-cursor` attribute ("OPEN →").
// The native cursor is hidden only while this one shows (`html.wf-cursor`).
// Over text fields and frames, outside the window, or once a key is pressed
// (so it never sits over a focus ring) it hides and the native cursor returns
// until the next mouse move. If drawing ever throws, it removes itself.

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const NATIVE = "input, textarea, select, [contenteditable], iframe";
const ON = "wf-cursor";
// The arrow's tip sits this far into its box; the box moves by it so the tip
// is the hotspot.
const TIP = 2;

function useFinePointer() {
  const [fine, setFine] = useState(() => window.matchMedia(FINE_POINTER).matches);
  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER);
    setFine(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFine(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return fine;
}

export function WayfindingCursor({ enabled }: { enabled: boolean }) {
  const fine = useFinePointer();
  const [broken, setBroken] = useState(false);
  const [shown, setShown] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  // The sign keeps its last words while it slides away.
  const [words, setWords] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const active = enabled && fine && !broken;

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    let x = 0;
    let y = 0;
    let raf = 0;
    let visible = false;

    const hide = () => {
      visible = false;
      root.classList.remove(ON);
      setShown(false);
    };
    const draw = () => {
      raf = 0;
      try {
        const el = ref.current;
        if (!el) return;
        el.style.transform = `translate3d(${x - TIP}px, ${y - TIP}px, 0)`;
        // Near the right edge the sign slides out to the left instead.
        el.toggleAttribute("data-flip", x > window.innerWidth - 160);
      } catch {
        root.classList.remove(ON);
        setBroken(true);
      }
    };
    const aim = (target: Element | null) => {
      if (!target || target.closest(NATIVE)) {
        hide();
        return;
      }
      const next = target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null;
      setLabel(next);
      if (next) setWords(next);
      if (!visible) {
        visible = true;
        root.classList.add(ON);
        setShown(true);
      }
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        hide();
        return;
      }
      x = e.clientX;
      y = e.clientY;
      aim(e.target instanceof Element ? e.target : null);
    };
    // Scrolling moves the page under a still pointer.
    const onScroll = () => {
      if (visible) aim(document.elementFromPoint(x, y));
    };
    // Out of the window, or into a frame, where pointer events stop.
    const onOut = (e: PointerEvent) => {
      const to = e.relatedTarget;
      if (!(to instanceof Element) || to.closest("iframe")) hide();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerout", onOut);
    window.addEventListener("keydown", hide);
    window.addEventListener("blur", hide);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("keydown", hide);
      window.removeEventListener("blur", hide);
      cancelAnimationFrame(raf);
      root.classList.remove(ON);
      setShown(false);
    };
  }, [active]);

  if (!active) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed left-0 top-0 z-[10002] size-[22px]",
        !shown && "invisible",
      )}
    >
      <svg viewBox="0 0 22 22" className="block size-full overflow-visible">
        <path
          d="M2 2 13.3 3.4 10.2 6.5 19.4 15.7 15.7 19.4 6.5 10.2 3.4 13.3Z"
          className="fill-sign stroke-on-accent"
          strokeWidth="1.5"
          strokeLinejoin="miter"
        />
      </svg>
      <span
        data-open={label ? "" : undefined}
        className="wf-sign absolute left-4 top-5 whitespace-nowrap border border-on-accent bg-sign px-2 py-1 font-display text-sm font-bold uppercase leading-none tracking-[0.08em] text-on-accent"
      >
        {words}
      </span>
    </div>
  );
}
