/**
 * A drawing sheet in Selected work (project-card.tsx, os-mode-tile.tsx): a
 * drawn frame (`drafted`, index.css) that draws itself as it scrolls in, and
 * redlines on hover or keyboard focus. The picture and the words sit side by
 * side once the sheet's container is 48rem wide (a container query, so the
 * OS Projects window lays out by its own width), which keeps a sheet shorter
 * than the screen it pins on.
 */
export const SHEET =
  "drafted drafted-hover bg-surface grid @3xl:grid-cols-[1.4fr_1fr]";
