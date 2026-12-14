// The one focus style for links and buttons on the classic page
// (docs/brand.md §6). The offset colour follows the page, so the ring reads
// as a separate outline in both themes.
export const FOCUS_RING =
  "focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

// On board black (the hero board, Departures, the OS concourse) in both
// themes: yellow is 12:1 there, where the light theme's ink ring would vanish.
export const BOARD_FOCUS_RING =
  "focus:outline-hidden focus-visible:ring-2 focus-visible:ring-sign focus-visible:ring-offset-2 focus-visible:ring-offset-board";

// On a yellow sign field: an inset ink ring, since yellow on yellow vanishes.
export const SIGN_FOCUS_RING =
  "focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-on-accent";
