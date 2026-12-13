# jer2x brand guide

The rules behind Jeric Rulete's portfolio. This document is for Jeric and
anyone building on the site; it is not shown to visitors. When the site and
this guide disagree, fix one of them so they match.

## 1. Purpose

The visitors are mostly recruiters, hiring managers and potential clients
who skim for a minute or two. Within seconds they should learn three things:
Jeric is a full-stack web developer who tests his work, here is the proof,
and here is how to reach him. Every design choice serves that skim.

## 2. Colour

The site is drawn as a blueprint: dark is a **cyanotype** sheet (deep blue,
light linework) and light is a **whiteprint** (pale blue-white, slate
linework). Dark is the default theme; light is available behind the toggle.
Tokens are CSS variables in `src/index.css`, exposed to Tailwind by the
`@theme inline` block in that file, so the classic page and the OS chrome use
`bg-surface`, `text-muted` and so on, never raw grays or blues. The OS apps
use tokens too; the only raw colours left are functional (Minesweeper's
number colours and its red mine, the red close-button hover).

The **sheet** is the OS wallpaper and every surface that stays cyanotype in
both themes (the desktop, the phone home screen, the terminal, camera and
game overlays, the OS-mode preview). It has fixed tokens: `sheet`,
`sheet-ink`, `sheet-muted`, `sheet-line`. On the sheet, use the dark-theme
accent `#FFB547` (`accent-fill`); for a component that reads `text-accent`,
pin the token locally with `[--c-accent:255_181_71]`.

| Token | Role | Dark | Light |
|---|---|---|---|
| `canvas` | page background | `#0D2438` | `#F5F8FA` |
| `surface` | tiles, inputs, panels, windows | `#122C43` | `#FFFFFF` |
| `line` | hairlines and borders | `#21405C` | `#D6E0E9` |
| `draft` | drafting linework: frames, rules, the timeline spine, outlined buttons | `#6F95B8` | `#5B7895` |
| `ink` | headings and body | `#EAF1F7` | `#0F263B` |
| `muted` | secondary text | `#A2B7CA` | `#4C6176` |
| `accent` | links, active nav, key numbers, the `_` and `2` | `#FFB547` | `#9A5B00` |
| `accent-fill` | primary button fill, callout leaders | `#FFB547` | `#FFB547` |
| `on-accent` | text on `accent-fill` | `#1E1404` | `#1E1404` |
| `focus` | focus ring | `#FFB547` | `#9A5B00` |

| Sheet token | Role | Value |
|---|---|---|
| `sheet` | the cyanotype ground | `#0D2438` |
| `sheet-ink` | text on the sheet | `#EAF1F7` |
| `sheet-muted` | secondary text on the sheet | `#A2B7CA` |
| `sheet-line` | linework on the sheet (at reduced opacity for frames) | `#6F95B8` |

The accent is **mango amber**, a nod to Cebu. `#FFB547` fails contrast as
text on white, which is why light mode uses `#9A5B00` for accent text and
keeps `#FFB547` only as a fill.

Measured contrast (WCAG 2.x):

| Pair | Dark | Light |
|---|---|---|
| ink on canvas | 13.9:1 | 14.5:1 |
| muted on canvas | 7.7:1 | 6.0:1 |
| muted on surface | 6.9:1 | 6.4:1 |
| accent on canvas | 9.0:1 | 5.1:1 |
| accent on surface | 8.1:1 | 5.4:1 |
| on-accent on accent-fill | 10.3:1 | 10.3:1 |
| draft on canvas (linework, needs 3:1) | 5.0:1 | 4.3:1 |
| sheet-ink / sheet-muted / sheet-line on sheet | 13.9 / 7.7 / 5.0:1 | same |

`line` measures about 1.5:1 and is decorative only. `sheet-line` clears 4.5:1,
so the terminal can use it for its prompt text.

Use the accent sparingly: one primary button per view, links, the active nav
item, the logo marks and the numbers that prove something. Never use it as a
glow, a gradient or a background wash.

## 3. Type

- **IBM Plex Sans** for all text and headings (400, 500, 600, 700).
- **IBM Plex Mono** (500, 600) only for genuinely code-like data: numbers
  with units, dates, stack names, and the `jer2x_` wordmark.
- Never use mono for eyebrows, section labels or decoration.
- Headings use tight tracking (`tracking-tight`), sentence case. No
  ALL-CAPS tracked labels.

Plex was chosen because it is one family with a true mono sibling, so the
data and the prose read as one voice.

## 4. Logo

- **Wordmark:** `jer2x_` set in IBM Plex Mono 600, with the `_` in the accent.
  The underscore is the cursor carried over from the earlier "JR_" mark. It is
  used in the navbar, the footer and the mobile OS home screen
  (`src/components/wordmark.tsx`, `Wordmark`).
- **Icon:** `j²`, a lowercase "j" in `sheet-ink` with a superscript "2" in
  the accent, on a square of `sheet` with a `sheet-line` border (the same
  2 px corner as `rounded-xs`). It is used for the favicon, `logo.png` and
  the OS taskbar (`JSquaredIcon`). The master copy is
  `docs/brand/logo-icon.svg`; it is drawn as paths so no font is needed.
- **Share image:** `public/og-image.jpg` (1200×630) is drawn as the OS
  sheet: the wordmark, the hero headline over a double rule, and a title block
  (Drawn by, Role, Location) in the drawing border's corner. Its source is
  `docs/brand/og-image.html`, screenshotted with headless Edge and saved as a
  JPEG.
- **Minimum size:** 16 px for the icon, 14 px cap height for the wordmark.
- **Clear space:** one "j" height on every side.
- **Don't:** recolour anything except the `_` and `2` (which take the accent),
  add shadows, glows or gradients, outline it, or set the wordmark in another
  font.

## 5. Spacing and radius

- Content width `max-w-6xl`. Gutters `px-4 sm:px-6 lg:px-8` (16 px on phones).
- Sections `py-16 sm:py-24`, separated by a `border-t border-line` hairline.
- Prose at `max-w-prose`.
- Sheets in "Selected work" sit `gap-6 sm:gap-8` apart, so each drafted
  frame's overshooting corners have room.
- Radius: square, as drawn. `rounded-xs` (2 px) on tiles, panels, windows,
  buttons, inputs and tags. No pills; circles only where a shape carries
  meaning (the timeline nodes, the callout dots, the availability dot).
- No drop shadows, on content or on OS windows. Depth comes from `surface`
  on `canvas` plus a `line` or `draft` border.

## 6. Component patterns

- **Drafted frame** (`.drafted`): a `draft` outline whose lines overshoot
  each corner by 6 px, as a draughtsman's pencil does. Sheets and the footer
  title block use it; `.drafted-hover` turns the lines amber on hover and on
  keyboard focus inside the sheet.
- **Section title**: the heading, then a double rule (`.heading-rule`, a 2 px
  `draft` line over a 1 px one, 6 rem wide), as on a drawing's title strip.
- **Sheet** (`ProjectSheet`, and `OsModeTile` as the last one): a project
  as a drawing sheet, the full screenshot on one side and the words on the
  other ("Sheet 2 of 4" in mono, title, one-sentence summary, links, case
  study), side by side once the list is 48 rem wide (a container query) and
  stacked above that width. The feature sheet alone adds up to three facts
  under its screenshot, as value (mono, `text-lg`) over label (`text-xs
  text-muted`). A fact that points at something visible in the screenshot
  gets a **callout**: an amber leader from the fact up to a dot on that spot
  (`CALLOUTS` in `project-card.tsx`, positions in percent of the screenshot;
  `md` and up only). No separator glyphs between facts. The OS sheet shows
  the desktop drawn on the cyanotype sheet where the others show a
  screenshot.
- **List row** (`ProjectRow`): title, summary, year in mono, separated by
  hairlines. Used for research and smaller work. On hover a `surface` band
  sweeps in behind the row (`.row-band`).
- **Timeline** (Experience): a vertical spine in `line` with a `draft` stroke
  drawn over it, and a node per entry.
- **Title block** (footer): the wordmark and links beside a grid of cells:
  Drawn by, Role, Location, Revised (the build month, from `__BUILD_DATE__`
  in `vite.config.ts`).
- **OS sheet**: the desktop is a flat `sheet` with a drawing border and a
  small title block in its bottom-right corner (decorative, `aria-hidden`).
  Icons are outlined squares (`.trace-frame.on-sheet`), amber on hover and
  focus. Windows are square, `surface`, with a `draft` border; the active
  window shows an ink title and amber icon, the others step back to
  `muted`. The taskbar marks the window in front with a long amber line and
  windows open behind it with a short `draft` line.
- **Substance decides the feature.** Only a project with a demo, screenshots
  and numbers earns the feature sheet's facts and callouts.
- **Case studies** sit behind a native `<details>` "How it was built" in
  every form, so nothing is hidden from crawlers or screen readers.
- **Buttons:** one filled `accent-fill` button per view (the hero's "See
  projects"). Secondary actions are `border-draft` outlined buttons. Project
  links are text links ("Live demo" in accent, "Source" in muted).
- **Links:** `text-accent`, underline on hover.
- **Focus ring:** `FOCUS_RING` in `src/components/focus-ring.ts`, a 2 px
  `focus` ring offset by the canvas colour, on every interactive element. On
  the sheet the ring is `accent-fill` offset by `sheet`; inside a window's
  title bar it is inset, because the window clips its edges.
- **Tags and stack names:** mono `text-xs text-muted` in a `border-line` box.
- **Form controls** use `border-muted`, not `border-line`: a control's edge
  must clear 3:1 against both canvas and surface (`line` is decorative and
  measures about 1.2:1).
- **Touch targets** are at least 44 px tall (`min-h-11` on text links,
  summaries and text buttons).

## 7. Motion

One grammar everywhere: **lines are drawn, then the content develops**, like
a plotter tracing a sheet and a print coming up in the tray. Arrivals use
`--ease-draft` (`cubic-bezier(0.16, 1, 0.3, 1)`); exits ease in and are
shorter.

- **The intro** (`src/hooks/use-intro.ts`, `src/components/intro.tsx`,
  "THE INTRO" in `index.css`): on a first visit the navbar and hero assemble
  from labelled wireframe boxes into the finished page in 2.2 s, then hand
  over to the chosen view (an OS view gets the same hero on a layer that
  fades to the desktop or phone). The headline rises word by word from its
  baseline (`RiseText`) as its box develops, and from `md` up a build log in
  the bottom-left corner prints one `[ ok ]` line as each box is traced,
  then the page's real load time from the browser's navigation timing
  (`IntroLog`). It plays once per browser
  (`localStorage` `portfolio-intro-seen`, written when it starts), ends at
  once on Skip, Esc, any key, click, tap or scroll, and never plays under
  reduced motion or when the page opens at a `#section`. The command
  palette's "Replay intro" plays it again. It is not a loading screen: the
  real page is underneath and usable the moment it ends.
- **Scroll drawing** (classic page): elements marked `data-draw` draw as they
  enter: drafted frames, section rules, screenshots developing from a
  cyanotype tint, callout leaders and dots, the timeline spine and nodes.
  CSS scroll-driven animations only, gated by `@supports
  (animation-timeline: view())` and `prefers-reduced-motion:
  no-preference`. The un-animated state is the finished state, so nothing is
  ever hidden from a browser without support, and anything already on
  screen at load gets `data-drawn` and skips its animation.
- **The sheet stack** (classic page, `lg` and at least 700 px tall): each
  Selected work sheet pins under the navbar, 12 px lower than the one before,
  and the next slides over it like drawings laid on a table; the covered
  sheet steps back to 96 % as it is covered (its successor's view timeline,
  through `timeline-scope`; without that support the sheets still stack).
  A sheet with its case study open stops pinning and the page follows it,
  and a sheet holding keyboard focus comes to the front, so nothing is read
  or focused under another sheet. Off under reduced motion and inside OS
  windows.
- **OS entrances**: desktop and phone icons trace their frames in a capped
  stagger, then their glyphs develop (`.assemble`, first entry only on the
  phone). Windows open out of their desktop icon as an outline that then
  fills, close back into it, minimize into their taskbar button and restore
  out of it (Web Animations in `Window.tsx`; the window manager waits for
  the exit before changing state). A phone app grows out of its icon and
  shrinks back on Back (view transition `os-app`). Opening OS mode from the
  last sheet in "Selected work" grows its preview into the desktop (view
  transition `os-sheet`); other mode changes cross-fade.
- Hover and focus feedback is a colour or border change, 150 ms. The slow
  exception is deliberate: a list row's band sweeps in.
- Native `<details>` may grow open (Chromium) and opens instantly elsewhere.
- No count-up numbers, no scrambled or typed text, no parallax, no custom
  cursor. The intro's build log (whole lines of a real build log, so mono
  is code here) and its rising headline are the two exceptions, chosen by
  the owner on 2026-12-13 after the reference-site review; section titles
  and the rest of the page keep the rule.
- Everything respects `prefers-reduced-motion`: the CSS gates above, the
  global backstop in `index.css`, a separate gate for `::view-transition-*`,
  and the scripts check the media query before animating.

## 8. Voice and copy

- First person, plain sentences, the way Jeric would say it to a person.
- Lead with the specific thing: what was built, for whom, and what it
  handles. "A store whose checkout can't oversell the last unit" beats "a
  robust e-commerce solution".
- Every number must trace to `src/data/profile.ts`. If it can't be sourced,
  cut it.
- Buttons say exactly what they do ("Download résumé (PDF)", "Open OS mode").
- Say what didn't work when it matters (the AmBot result, the corrected
  Lighthouse score). Honesty is part of the brand.
- Banned in visible copy:
  - em dashes
  - "not just X, but Y"
  - "craft", "passionate", "elevate", "unlock", "empower", "seamless",
    "best-in-class"
  - weightless tricolons ("Build faster. Ship smarter. Scale further.")
  - decorative `→`, `▹` or `·` separators in UI labels

## 9. What makes a site look AI-generated (don't)

Research from October 2026. Most sources are agency or vendor blogs with an
interest in the problem; the strongest single source is Anthropic's own
design guidance for models.

**Colour and surface**
- Indigo or purple-to-blue gradients, gradient text.
- Near-black with one acid-green or lime accent. Cream, serif and terracotta.
  These are the "second wave" defaults models reach for once the first are
  banned.
- Glassmorphism (`backdrop-blur`), glow behind cards, coloured shadows.
- Faint grid or dot-pattern backgrounds.

**Components**
- The card kit: the same `rounded-2xl` and soft shadow everywhere, cards
  inside cards, equal-sized tiles regardless of content.
- Coloured left borders on cards; emoji used as icons.
- A pill badge with a pulsing dot above the headline.
- Cursor-following glow, shader backgrounds, copy-paste hero sections.

**Typography chrome**
- Tracked ALL-CAPS eyebrows over every heading.
- "A · B · C" meta strings; "WORD — fragment" labels.
- "→" appended to links; one accented word in the headline.
- 01/02/03 markers on things that aren't sequences.
- Monospace used for small labels as decoration.

**Motion**
- The same fade-and-slide-up on every section; bounce easing.
- Count-up stats; scrambled "decrypting" text.

**Structure**
- The stock page order: centred hero, pill badge, two buttons, logo row,
  three equal feature cards, testimonials, CTA.

**Copy**
- See the banned list in section 8.

**Sources**
- Anthropic, `frontend-design` skill:
  https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md
- Capital & Compute, "Fix AI slop design" (September 2026):
  https://capitalandcompute.net/blog/fix-ai-slop-design/
- 925studios: https://www.925studios.co/blog/ai-slop-design-tells and
  https://www.925studios.co/blog/ai-slop-web-design-guide
- codemyspec, "Vibe-coded websites look the same":
  https://codemyspec.com/blog/vibe-coded-websites-look-the-same
- Robots on Payroll, "How to avoid that vibe-coded look":
  https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look
- TechCrunch on "it's not just this, it's that":
  https://techcrunch.com/2026/04/20/ai-writing-its-not-just-this-its-that-barrons/
- shadcn/ui and Lucide as a default look:
  https://shadcnstudio.com/blog/shadcn-ui-and-lucide-icons
