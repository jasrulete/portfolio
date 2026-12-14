// The split-flap cycle as data: every frame a row of cells shows on its way
// from one text to another. No runtime imports, so Node's test runner loads
// it; FlapRow plays the frames (flap-row.tsx).

/** The flaps on each cell's wheel, in order. */
export const WHEEL = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-.,+→↗↓";
/** Glyphs a letter shows before it lands. */
export const CYCLE = 5;
/** Frames between neighbouring cells starting, so a row settles left to right. */
export const STAGGER = 1;
export const FRAME_MS = 40;

const LETTER = /^[A-Z]$/;

/**
 * Frame 0 is `from`; the last frame is `to` in caps, both padded with spaces
 * to the longer length. Cell `i` starts at frame `i * STAGGER + 1`. A letter
 * cycles through the CYCLE glyphs before it on the wheel (wrapping) and lands
 * CYCLE frames later; anything else (a digit, a space, punctuation, a glyph
 * off the wheel) flips straight to its value. Equal cells never move.
 */
export function flapFrames(from: string, to: string): string[] {
  const a = Array.from(from.toUpperCase());
  const b = Array.from(to.toUpperCase());
  const length = Math.max(a.length, b.length);
  while (a.length < length) a.push(" ");
  while (b.length < length) b.push(" ");

  // For each cell, the glyphs it shows from its start frame on.
  const plans = b.map((target, i) => {
    if (a[i] === target) return null;
    const start = i * STAGGER + 1;
    if (!LETTER.test(target)) return { start, glyphs: [target] };
    const at = WHEEL.indexOf(target);
    const glyphs = Array.from({ length: CYCLE }, (_, k) => {
      const n = (((at - CYCLE + k) % WHEEL.length) + WHEEL.length) % WHEEL.length;
      return WHEEL[n];
    });
    return { start, glyphs: [...glyphs, target] };
  });

  const last = Math.max(0, ...plans.map((p) => (p ? p.start + p.glyphs.length - 1 : 0)));
  const frames: string[] = [];
  for (let f = 0; f <= last; f++) {
    frames.push(
      a
        .map((shown, i) => {
          const plan = plans[i];
          if (!plan || f < plan.start) return shown;
          return plan.glyphs[Math.min(f - plan.start, plan.glyphs.length - 1)];
        })
        .join(""),
    );
  }
  return frames;
}

/**
 * The cells a row draws while it cycles from `from` to `to`, as a string
 * whose spaces are the word breaks: the arriving text's, padded to the
 * frames' length. A cell only the departing text uses is not drawn, so the
 * row never holds a word longer than the arriving text's longest and keeps
 * the layout it lands in.
 */
export function cycleBasis(from: string, to: string): string {
  return to.padEnd(Math.max(Array.from(from).length, Array.from(to).length));
}

/** One row's cycle on the WebGL board: its frames, from `t0`. */
export type FlapPlay = { row: number; frames: string[]; t0: number };

/**
 * Queues a cycle for each row whose text changed. A row's earlier cycle is
 * dropped: the new one starts from the text that one was heading to, and
 * left queued it could finish last and put the older text back.
 */
export function queueFlaps(
  plays: readonly FlapPlay[],
  shown: readonly string[],
  next: readonly string[],
  now: number,
): FlapPlay[] {
  let queued = [...plays];
  next.forEach((text, row) => {
    if (text === shown[row]) return;
    queued = queued.filter((p) => p.row !== row);
    queued.push({ row, frames: flapFrames(shown[row], text), t0: now });
  });
  return queued;
}
