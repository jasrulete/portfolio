# Motion redesign: direction options

Date: 2026-12-12. Status: Jeric chose **Option B: Blueprint**, and it is
built. His answers to the open questions: the intro plays as briefed over an
OS link too (the hero assembles, then hands over to the OS); the experience
timeline gets the spine; the command palette gets a "Replay intro" command.
The rules as built live in `docs/brand.md` (§2 colour, §5 radius, §6
patterns, §7 motion); this file records how the choice was made.

## What was asked

Redesign Classic and both OS modes with current motion and better UI/UX, and
add a first-visit intro where the app assembles from wireframe boxes into the
finished hero, with a Skip button.

## What the research says (December 2026)

- **The platform caught up.** CSS scroll-driven animations run in Chromium
  and Safari, and Firefox 159 (October 2026) reportedly turned them on by
  default (one source, InfoQ; unconfirmed by Mozilla's notes). Same-document
  View Transitions work in all three engines. Both can be done with no
  library, which matters because the brief asks before any new package.
- **Motion that explains beats motion that decorates.** The 2026 guidance
  that holds up is the same everywhere: micro-interactions that confirm an
  action, continuity between states, and at most one authored moment. The
  repeated fade-up on every section is now a recognised AI-template tell
  (already on our ban list, `docs/brand.md` §9).
- **Recruiters skim.** Sources agree on a short summary per project (problem,
  what was built, one number), a working demo link, and case studies behind a
  click. Motion must never slow that skim.
- **Intros are fine when they are short, skippable, once, and off for
  reduced motion.** The common pattern is a stored "seen" flag, click or
  Skip to end at once, and no intro at all under `prefers-reduced-motion`.
- **What award-level portfolios do now:** the work leads, transitions carry
  you from a thumbnail into the case study instead of cutting, and the site
  itself is the demo (which this one already is, with OS mode).

Sources: [Elementor, web design trends 2026](https://elementor.com/blog/web-design-trends-2026/),
[Admira Creativos on 2026 trends](https://dev.to/admiracreativos/web-design-trends-for-2026-what-developers-need-to-know-4n1g),
[InfoQ, Firefox 159 scroll animations](https://infoq.com/news/2026/12/firefox-159-scroll-animations),
[WebKit, scroll-driven animations guide](https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/),
[Chrome, scroll-triggered animations](https://developer.chrome.com/blog/scroll-triggered-animations),
[CoderCops, view transitions and scroll animations 2026](https://blog.codercops.com/blog/css-view-transitions-scroll-animations-2026),
[Hyperskill, portfolios in 2026](https://hyperskill.org/blog/post/building-a-developer-portfolio-in-2026-what-actually-gets-attention),
[Fueler, the 7-second look](https://www.fueler.io/blog/your-portfolio-has-7-seconds-what-recruiters-look-at-first),
[Respecting user time (intro skip pattern)](https://jabawack.github.io/blog/respecting-user-time),
[Awwwards portfolio honors](https://www.awwwards.com/inspiration_search/winner_category_portfolio/).
Most are vendor or personal blogs; treat them as direction, not data.

## Common to every option

- **No new npm package.** CSS scroll-driven animations (behind `@supports`,
  finished state as the default), the View Transitions API (feature-checked,
  instant fallback) and the Web Animations API for the intro and windows.
- **Intro:** shown once per browser (`localStorage`, marked seen as soon as it
  starts, so a reload never replays it; a storage error counts as seen).
  About 2 s. Skip button, Esc, or any click ends it at once. On Classic it is
  the real hero rendered in a wireframe state that resolves in place, not an
  overlay, so the page is there from the first frame and nothing drifts. On
  `?view=desktop` and `?view=mobile` the same hero component plays on a layer
  over the already-loaded OS, then hands off (open question below). Under
  reduced motion it does not play at all.
- **Reduced motion everywhere:** no spatial movement; colour and opacity
  changes that confirm an action stay.
- **Still banned:** count-ups, typed or scrambled text, parallax, glow,
  gradients, custom cursors, bounce easing.
- **Brand guide:** §7 Motion is rewritten to the chosen grammar (today it
  says "no loading screen" and "nothing else animates on scroll").
- **Untouched:** copy and facts, the camera's track release, the pinned
  MediaPipe CDN version, view-mode and theme storage, the `/portfolio/` base.

## Option A: Assembly (recommended)

**Idea:** the intro's idea becomes the site's one motion language. Things
that were built arrive the way they were built: a hairline outline first,
then the real content fills it. Text never animates.

- **Look:** keeps the October world (dark canvas, mango amber, IBM Plex,
  `jer2x_`). Sharper hierarchy: a bigger hero headline, more contrast between
  dense and quiet passages, stronger tile hover states.
- **Project tiles:** each tile's frame draws as it scrolls in and the
  screenshot wipes in top to bottom, finishing within the first ~120 px of
  entry so a tile resting at the fold is never half drawn. Facts and text are
  never hidden. Hover or focus keeps the tile still and pans the screenshot
  inside it, showing the part of the page the crop hides.
- **List rows:** no scroll motion. Hover and focus wipe a surface band in
  under the row; "How it was built" keeps its grow-open.
- **OS-mode tile:** its mini desktop assembles on scroll, and "Open OS mode"
  grows that preview into the real desktop (View Transition, with the OS
  chunk preloaded first). This is the signature moment.
- **Experience:** the compact rows get the same grow-open as the project
  disclosures. Whether the timeline also gets a drawn spine is an open
  question below.
- **Skill filter:** tiles reflow into their new places instead of jumping.
- **Intro:** the hero's real elements start as labelled wireframe boxes (nav,
  heading, photo, buttons), fill with their content in reading order, and the
  outlines dissolve, leaving the live page.
- **OS modes:** windows open out of their desktop icon as an outline that
  fills, minimise into their taskbar button, close back to the icon; the
  taskbar's active marker slides. On the phone, apps zoom open from their
  icon and the back button reverses it; the home grid assembles on entry.
  Two fixes ride along: a taskbar click on a window that is open but behind
  another now raises it (today it minimises it), and the window and taskbar
  buttons get the focus ring and 44 px targets.
- **Honest risk:** the smallest visual change of the three. It needs
  discipline so "outline then fill" stays on built objects (tiles, windows,
  the OS preview) and never becomes the same reveal on every section.

## Option B: Blueprint

**Idea:** the site is a technical drawing of the work. Lines draw, callouts
point at the proof.

- **Look:** a new world. Dark theme becomes cyanotype ink with pale linework;
  light theme becomes a whiteprint (white sheet, blue lines). Mango amber
  stays, as the redline markup colour. The footer becomes the drawing's title
  block (drawn by, Cebu City, revision date).
- **Project tiles:** dimension-line callouts point at the real thing in each
  screenshot: "262 API tests" at the API, "8.9 ms" at the search box. They
  replace the fact row rather than repeat it.
- **Motion:** SVG line drawing. Sheet borders and callouts draw in as they
  scroll in; the experience timeline is a drawn baseline with ticks.
- **Intro:** a plotter draws the hero's wireframe on the sheet, then it
  develops into the finished UI.
- **OS modes:** the wallpaper is a blank sheet with a title block; windows are
  drawn as outlines, then filled.
- **Honest risk:** it replaces the palette approved two months ago (contrast
  table, favicon, OG image all redone), the callouts are hand-placed per
  screenshot, and a blue ground near the "indigo" tell needs careful tuning.
  Its motion is close to A's; what you are really choosing is the new look.
  Title blocks and callouts drift toward the "typographic chrome" tells, so
  they stay plain sentence-case text. The most work, and the most memorable.

## Option C: Work first

**Idea:** the projects lead, and motion is continuity: you move from a
thumbnail into its case study without a cut.

- **Look:** same tokens; the layout changes. The hero becomes a short
  statement band. On wide screens Selected work becomes a pinned stage: the
  current project's screenshot holds on one side while its summary and facts
  scroll beside it, and the screenshot swaps as the next project arrives. On
  phones it stacks as today.
- **Project tiles:** "How it was built" opens into a full case-study panel
  that grows out of the tile's screenshot (View Transition). The content
  stays in the DOM for crawlers.
- **Intro:** the hero assembles, then the headline lifts and the first
  project's stage slides in beneath it.
- **OS modes:** the same continuity: windows from icons, phone apps zoom from
  their icon.
- **Honest risk:** a pinned stage can feel like scroll-jacking to a skimmer,
  it changes the reading order (nav, active-section hook and command palette
  move with it), and it needs the most JavaScript.

## Open questions for Jeric

1. **Intro on `?view=` links.** As briefed: the hero assembles, then hands
   off to the OS. The alternative: an OS link is a deliberate deep link, so
   there the OS's own entry assembly is the intro, and the hero intro waits
   until the visitor first opens Classic. The cost of the briefed version is
   that an OS-link visitor watches a hero that then vanishes, and the
   once-only flag is spent on it.
2. **Experience timeline spine.** Add a hairline down the date column with a
   marker per role that fills to ink as you scroll past it, or keep the
   timeline as it is and give it only the grow-open on the compact rows. A
   `line`-coloured spine is faint (about 1.2:1), so the visible motion is the
   markers.
3. **"Replay intro" in the command palette.** Lets you see it again without
   clearing storage. Not asked for; built only on a yes.

## Build notes (from the critic review)

- The reduced-motion backstop in `index.css` matches `*`, not
  `::view-transition-*`, so view transitions and the intro need their own
  reduced-motion gate.
- Preload the lazy OS chunk before any transition into OS mode, or the
  transition captures the Suspense fallback.
- `Window.tsx` positions with `left`/`top` and returns `null` when minimised,
  and `closeWindow` removes the window at once: move to transforms and keep
  the window mounted for an exit frame.
- The intro layer over an OS view must be `inert` (its "See projects" link
  points at `#projects`, which the OS does not have).
- No edit to the pre-paint script in `index.html` (its CSP hash); a lazy
  `useState` initialiser is early enough for the intro flag.
- Check the tile reveal unscrolled at 1440x900 and 1920x1080.
- React 19.1 has no `<ViewTransition>` component; use
  `document.startViewTransition` with `flushSync`.

## Why A

It is the only option where the intro and the site share one idea, so the
intro reads as a statement ("I build things piece by piece and check them")
instead of a loading screen. It keeps the brand Jeric approved in October,
does not slow the recruiter skim, and its signature moment (the OS tile
growing into the desktop) shows off the part of the site nobody else has.
