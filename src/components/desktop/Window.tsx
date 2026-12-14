import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { X, Minus, Square, Copy } from "lucide-react";
import { cn } from "../../../lib/utils";
import { FlapRow } from "../flap-row";
import { useWindowManager, type WindowState } from "./window-manager";

const TASKBAR_HEIGHT = 48;
const MIN_WIDTH = 300;
const MIN_HEIGHT = 220;

const EASE_DRAFT = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_LEAVE = "cubic-bezier(0.7, 0, 0.84, 0)";

// Inset, because the window clips its edges and the close button sits flush
// against the right one.
const TITLE_BUTTON =
  "flex size-11 items-center justify-center text-board-muted hover:text-board-ink transition-colors duration-150 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sign";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The transform that lays `el` (origin top left) over `target`'s box, so a
 * window can grow out of its icon or shrink into its taskbar button. With no
 * target on screen it falls back to a small settle.
 */
function boxOver(el: HTMLElement, target: Element | null) {
  if (!target) return "translateY(8px) scale(0.98)";
  const a = el.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  return `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${
    b.width / a.width
  }, ${b.height / a.height})`;
}

// The window's children fade in after its outline has travelled, and out
// before it starts back: the frame is drawn first, then filled.
function fadeChildren(
  el: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
) {
  for (const child of Array.from(el.children)) child.animate(keyframes, options);
}

export default function Window({ win }: { win: WindowState }) {
  const {
    activeId,
    registerExit,
    closeWindow,
    focusWindow,
    minimizeWindow,
    toggleMaximize,
    updateBounds,
  } = useWindowManager();
  const active = activeId === win.id;
  const rootRef = useRef<HTMLDivElement>(null);
  // null until first shown; then whether the last state was minimized, which
  // decides where the window appears from.
  const wasMinimized = useRef<boolean | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const resizeRef = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const onDragStart = useCallback(
    (e: React.PointerEvent) => {
      if (win.maximized) return;
      focusWindow(win.id);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: win.x,
        origY: win.y,
      };
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    [win, focusWindow]
  );

  const onDragMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const maxY =
        (typeof window !== "undefined" ? window.innerHeight : 800) - TASKBAR_HEIGHT - 32;
      updateBounds(win.id, {
        x: Math.max(0, dragRef.current.origX + dx),
        y: Math.max(0, Math.min(maxY, dragRef.current.origY + dy)),
      });
    },
    [win.id, updateBounds]
  );

  const onDragEnd = useCallback(() => {
    dragRef.current = null;
  }, []);

  const onResizeStart = useCallback(
    (e: React.PointerEvent) => {
      if (win.maximized) return;
      e.stopPropagation();
      focusWindow(win.id);
      resizeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origW: win.width,
        origH: win.height,
      };
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    [win, focusWindow]
  );

  const onResizeMove = useCallback(
    (e: React.PointerEvent) => {
      if (!resizeRef.current) return;
      const dx = e.clientX - resizeRef.current.startX;
      const dy = e.clientY - resizeRef.current.startY;
      updateBounds(win.id, {
        width: Math.max(MIN_WIDTH, resizeRef.current.origW + dx),
        height: Math.max(MIN_HEIGHT, resizeRef.current.origH + dy),
      });
    },
    [win.id, updateBounds]
  );

  const onResizeEnd = useCallback(() => {
    resizeRef.current = null;
  }, []);

  // Move focus into the window when it's first opened, so keyboard/AT users
  // land somewhere meaningful instead of staying wherever they triggered it
  // from (or losing focus entirely).
  useEffect(() => {
    rootRef.current?.focus();
  }, []);

  // Appear: out of the desktop icon on open, out of the taskbar button on
  // restore. A layout effect, so the first painted frame is the start pose.
  useLayoutEffect(() => {
    if (win.minimized) {
      wasMinimized.current = true;
      return;
    }
    const from = wasMinimized.current
      ? `[data-taskbar-id="${win.id}"]`
      : `[data-os-icon="${win.id}"]`;
    wasMinimized.current = false;
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;
    const duration = 360;
    el.animate(
      [
        { transform: boxOver(el, document.querySelector(from)), backgroundColor: "transparent" },
        { backgroundColor: "transparent", offset: 0.45 },
        { transform: "none" },
      ],
      { duration, easing: EASE_DRAFT }
    );
    fadeChildren(el, [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration });
  }, [win.minimized, win.id]);

  // Leave: the reverse, into the icon (close) or the taskbar button
  // (minimize). The window manager waits for it before changing state.
  useEffect(
    () =>
      registerExit(win.id, (to) => {
        const el = rootRef.current;
        if (!el || prefersReducedMotion()) return Promise.resolve();
        const target = document.querySelector(
          to === "icon" ? `[data-os-icon="${win.id}"]` : `[data-taskbar-id="${win.id}"]`
        );
        const duration = 260;
        el.style.pointerEvents = "none";
        fadeChildren(el, [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], {
          duration,
          fill: "forwards",
        });
        return el
          .animate(
            [
              { transform: "none" },
              { backgroundColor: "transparent", offset: 0.4 },
              { transform: boxOver(el, target), backgroundColor: "transparent" },
            ],
            { duration, easing: EASE_LEAVE, fill: "forwards" }
          )
          .finished.then(
            () => undefined,
            () => undefined
          );
      }),
    [registerExit, win.id]
  );

  if (win.minimized) return null;

  const style = win.maximized
    ? {
        left: 8,
        top: 8,
        width: `calc(100vw - 16px)`,
        height: `calc(100vh - ${TASKBAR_HEIGHT + 16}px)`,
        zIndex: win.zIndex,
      }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label={win.title}
      tabIndex={-1}
      // A black signage panel. The window in front has a lighter edge and a
      // yellow title; the others step back, as an OS dims an unfocused title
      // bar.
      className={cn(
        "fixed flex flex-col origin-top-left overflow-hidden border bg-board text-ink outline-hidden",
        active ? "border-board-edge" : "border-board-line"
      )}
      style={style}
      onPointerDown={() => focusWindow(win.id)}
    >
      <div
        className="flex items-center justify-between pl-3 bg-board border-b border-board-line cursor-grab active:cursor-grabbing select-none touch-none"
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onDoubleClick={() => toggleMaximize(win.id)}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden
            className={cn(
              "shrink-0 [&_svg]:size-4 transition-colors duration-150",
              active ? "text-sign" : "text-board-muted"
            )}
          >
            {win.icon}
          </span>
          {/* The window's name is its aria-label; the flap title is the sign. */}
          <span data-dimmed={active ? undefined : ""} className="min-w-0 overflow-hidden">
            <FlapRow
              text={win.title.toUpperCase()}
              trigger="visible"
              decorative
              className={cn("flex-nowrap text-sm", active && "flap-row--sign")}
            />
          </span>
        </div>
        <div className="flex items-center shrink-0">
          <button
            aria-label="Minimize"
            className={cn(TITLE_BUTTON, "hover:bg-board-line")}
            onClick={(e) => {
              e.stopPropagation();
              minimizeWindow(win.id);
            }}
          >
            <Minus size={14} />
          </button>
          <button
            aria-label="Maximize"
            className={cn(TITLE_BUTTON, "hover:bg-board-line")}
            onClick={(e) => {
              e.stopPropagation();
              toggleMaximize(win.id);
            }}
          >
            {win.maximized ? <Copy size={12} /> : <Square size={12} />}
          </button>
          <button
            aria-label="Close"
            className={cn(TITLE_BUTTON, "hover:bg-sign hover:text-on-accent")}
            onClick={(e) => {
              e.stopPropagation();
              closeWindow(win.id);
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-canvas">
        {win.content}
      </div>

      {!win.maximized && (
        <div
          className="absolute bottom-0 right-0 w-7 h-7 cursor-nwse-resize touch-none"
          onPointerDown={onResizeStart}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
        >
          <div className="absolute bottom-1.5 right-1.5 w-2 h-2 border-r-2 border-b-2 border-muted" />
        </div>
      )}
    </div>
  );
}
