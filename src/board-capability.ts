// Who gets the WebGL hero board (docs/superpowers/specs, "3D"): fine pointers
// at 768 px and wider, with WebGL2, no data saver and no reduced motion.
// Everyone else keeps the DOM board and never downloads the 3D chunk. No
// runtime imports, so Node's test runner loads the decision.

export const BOARD_MIN_WIDTH = 768;

export type BoardEnv = {
  width: number;
  finePointer: boolean;
  saveData: boolean;
  reducedMotion: boolean;
  webgl2: boolean;
  /** `?board=dom`: a check switch that keeps the DOM board. */
  forcedOff: boolean;
};

export function wantsWebglBoard(env: BoardEnv): boolean {
  return (
    !env.forcedOff &&
    env.width >= BOARD_MIN_WIDTH &&
    env.finePointer &&
    !env.saveData &&
    !env.reducedMotion &&
    env.webgl2
  );
}

/** Asks for a WebGL2 context on a throwaway canvas, then gives it back. */
function probeWebgl2(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Reads the visitor's environment. Browser only; nothing is cached. */
export function readBoardEnv(): BoardEnv {
  const forcedOff = new URLSearchParams(window.location.search).get("board") === "dom";
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return {
    width: window.innerWidth,
    finePointer: window.matchMedia("(pointer: fine)").matches,
    saveData: connection?.saveData === true,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    webgl2: forcedOff ? false : probeWebgl2(),
    forcedOff,
  };
}
