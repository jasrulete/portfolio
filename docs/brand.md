# Departure board brand guide

The rules behind Jeric Rulete's portfolio. This document is for Jeric and
anyone building on the site; it is not shown to visitors. When the site and
this guide disagree, fix one of them so they match. The design behind it is
`docs/superpowers/specs/2026-12-13-departure-board-rebrand-design.md`.

## 1. Purpose

The visitors are mostly recruiters, hiring managers and potential clients
who skim for a minute or two. Within seconds they should learn three things:
Jeric is a full-stack web developer who tests his work, here is the proof,
and here is how to reach him. Every design choice serves that skim.

The site is an **airport departure board**: the split-flap board, wayfinding
signs and the concourse around them, on the classic page, both OS modes, the
intro, the favicon and the share image. The world is a frame for the work,
not a costume over it: plain labels lead ("Work", "Selected work"), the
board's vocabulary comes second, and every word stays in the DOM.

## 2. Colour

One committed colour, **wayfinding yellow**, on board black. Dark (the night
concourse) is the default theme; light (the day concourse) is behind the
toggle. Tokens are CSS variables in `src/index.css`, exposed to Tailwind by
its `@theme inline` block, so components use `bg-surface`, `text-muted` and
so on, never raw greys. The only raw colours left are functional
(Minesweeper's number colours and its red mine, the red close-button hover).

| Token | Role | Dark | Light |
|---|---|---|---|
| `canvas` | the concourse (page background) | `#0D0E10` | `#F4F3EF` |
| `surface` | panels, inputs, windows | `#141518` | `#FFFFFF` |
| `line` | hairlines (decorative only) | `#2A2C31` | `#D9D7D0` |
| `edge` | control borders (clears 3:1) | `#6B6E75` | `#7A7C82` |
| `ink` | headings and body | `#F3EFE4` | `#111214` |
| `muted` | secondary text | `#A8A59C` | `#55575C` |
| `accent` | links, active nav | `#FFCC00` | `#111214` (with a yellow underline) |
| `accent-fill` | sign fields, the primary action | `#FFCC00` | `#FFCC00` |
| `on-accent` | text on `accent-fill` | `#111214` | `#111214` |
| `focus` | focus ring | `#FFCC00` | `#111214` |

The **board** stays black in both themes: the hero board, the Departures and
Arrivals boards, the ticker, the OS concourse and the phone. It has fixed
tokens:

| Board token | Role | Value |
|---|---|---|
| `board` | the board and its flap cells | `#141518` |
| `board-ink` | characters on the board | `#F3EFE4` |
| `board-muted` | secondary text on the board | `#A8A59C` |
| `board-line` | cell borders and the flap midline | `#2A2C31` |
| `board-edge` | control borders on the board | `#6B6E75` |
| `sign` | wayfinding yellow: gate codes, board labels, signs | `#FFCC00` |
| `led` | the ticker's LED amber, and nothing else | `#FFB000` |

**Paper** (`.paper`) is the light token set on any subtree, in both themes.
A boarding pass is paper on the black board, so its text, links and focus
rings take the light values whatever the page theme is.

Measured contrast (WCAG 2.x):

| Pair | Dark | Light |
|---|---|---|
| ink on canvas | 16.8:1 | 16.9:1 |
| ink on surface | 15.9:1 | 18.7:1 |
| muted on canvas | 7.8:1 | 6.5:1 |
| muted on surface | 7.4:1 | 7.2:1 |
| accent on canvas | 12.8:1 | (ink) 16.9:1 |
| edge on canvas (controls, needs 3:1) | 3.8:1 | 3.8:1 |
| edge on surface | 3.6:1 | 4.2:1 |
| on-accent on accent-fill | 12.4:1 | 12.4:1 |

| Board pair | Ratio |
|---|---|
| board-ink on board | 15.9:1 |
| board-muted on board | 7.4:1 |
| sign on board | 12.1:1 |
| led on board | 10.0:1 |
| board-edge on board (controls) | 3.6:1 |

`line` and `board-line` measure about 1.3:1 and are decorative only. Yellow
measures 1.4:1 on the light canvas, so in the light theme it is never text:
it is a field with black text on it. Selection is the sign in both themes
(`#111214` on `#FFCC00`).

Yellow carries whole regions (the sign band, the primary buttons, the
taskbar's front-window strip), not scattered accents. There is no red: the
board never shows a fake DELAYED.

## 3. Type

- **Barlow Condensed** (500, 700): flap characters, signs, navigation,
  board labels and headings. It descends from highway signage, airport
  wayfinding's own lineage.
- **Atkinson Hyperlegible Next** (400, 700): body copy and form text, drawn
  for legibility, wayfinding's other half.
- The system monospace only in the terminal app.
- Caps belong to the board: flap rows, gate codes, board labels and sign
  text are set in caps, tracked. Headings and body are sentence case.

Both families load from Google Fonts (the CSP in `index.html` allows
`fonts.googleapis.com` and `fonts.gstatic.com`). The WebGL board draws its
glyph atlas from the loaded Barlow Condensed.

## 4. Logo

- **Mark:** the **JR gate sign**, black Barlow Condensed Bold letters on a
  sign-yellow square, the same in both themes. It is the navbar mark, the OS
  taskbar's mark, the favicon, `public/logo.png` and the share image's mark
  (`JrMark` in `src/components/wordmark.tsx`; font size 0.5625 of the
  square, centred as a 1 em line box).
- **Master copy:** `docs/brand/logo-icon.svg`, copied to
  `public/favicon.svg`. Its letters are the font's own outlines, traced into
  paths, so no webfont is needed. Change it, the copy and `JrMark` together.
- **Rasters:** `public/logo.png` (512×512) from
  `docs/brand/logo-icon-512.html`, and `public/og-image.jpg` (1200×630) from
  `docs/brand/og-image.html` (the JR mark, NOW BOARDING / JERIC RULETE in
  flap cells, the hero's offer). Render each with headless Edge at its exact
  size (`--force-device-scale-factor=1 --window-size=W,H --screenshot=…`).
- **Minimum size:** 16 px. **Clear space:** a quarter of the square.
- **Don't:** recolour it, round its corners, outline it, add a shadow, a
  glow or a gradient, or set the letters in another font.

## 5. Spacing and radius

- Content width `max-w-6xl`. Gutters `px-4 sm:px-6 lg:px-8` (16 px on phones).
- The hero splits into board and headline only at the full container
  (`min-[72rem]`): a board table cannot wrap, and the board's two-thirds of
  a narrower page is too small for it.
- Sections `py-16 sm:py-24`, separated by a `border-t border-line` hairline.
- Prose at `max-w-prose`, with paragraph rhythm in line heights
  (`.prose-flow`).
- Square corners: signs, cells and panels are square; `rounded-xs` (2 px) is
  the most any control gets. No pills. Circles only where a shape carries
  meaning.
- No drop shadows and no gradients, on content or on OS windows. The only
  shading is the WebGL board's lighting.

## 6. Component patterns

**The board's pieces**

- **Flap cell and flap row** (`FlapRow`, "FLAP CELLS" in `index.css`): a
  board-black cell, 0.72 em by 1.2 em, with a `board-line` border and a
  hairline across its middle; a character change flips the top half. Rows
  set in caps, words separated by a wider gap. Decorative copies are
  `aria-hidden`; the real text is always in the DOM beside them.
- **Wayfinding sign:** a yellow field with an arrow pictogram (drawn as SVG)
  and a caps label: the hero's sign band, the navbar's "OS MODE, GATE 0",
  Contact's "SEND →". The primary action of a view is a sign.
- **Gate code:** a small yellow code beside a plain label ("Work D1"). The
  code is decoration; the label is the name.
- **Section sign** (`SectionHeading`): the board word in yellow flap cells
  (DEPARTURES, ARRIVALS) beside the real `h2` ("Selected work"), which is
  what assistive tech reads.
- **Departures row** (`project-card.tsx`): DATE, FLIGHT, DESTINATION, TESTS,
  LINK, STATUS, then the one-line summary. The row is the `<summary>` of a
  native `<details>`; it opens the project's **boarding pass**: paper, the
  screenshot and write-up on the left, and a stub with the facts on the
  right, behind a dashed `edge` perforation. Every pass starts closed; a
  `#pass-…` link or deep link opens its pass. Demo and source links live in
  the pass, never in the summary.
- **Arrivals row** (`experience-section.tsx`): period, role, company and AT
  GATE for the current role, as a `<details>` whose highlights open on
  click. Compact roles collapse under "Also", then Education.
- **The hero board** (`hero-board.tsx`): NOW BOARDING / JERIC RULETE and
  the Cebu clock in flap cells (drawn in WebGL for those who get it, §7),
  over a real `<table>` of the first four projects and the OS row.
- **LED ticker** (`led-ticker.tsx`): a dot-matrix line in `led` at the foot
  of the Departures board (classic page only), one announcement at a time,
  each flapping in and holding 4 s. It has a pause button and pauses on
  hover and focus (WCAG 2.2.2), and it rests while off screen. It is not a
  live region: screen readers get
  the announcements as a static list.
- **Luggage tags** (Stack, in About): grouped tags with a punched hole; a
  tag whose skill appears in projects is inked, with its project count in a
  yellow cell, and filters the Departures rows (rows that don't match dim
  and their status blanks; they stay in the DOM and openable).
- **Check-in kiosk** (Contact): a board-black bezel around the form.
- **Footer:** a board strip with the links, the OS mode link and "UPDATED"
  with the build date (`__BUILD_DATE__` in `vite.config.ts`).
- **ID card:** the photo, name and city on a card beside the headline.

**The board's data rules** (`src/data/board.ts`; nothing is invented)

- STATUS, first match wins: LIVE (has a `demo`), RESEARCH (category
  "Research"), SOURCE (only a GitHub link), BUILT (otherwise).
- LINK: DEMO, SOURCE or blank. Kitchen Line's pass notes its storefront
  password, as `profile.ts` states it.
- AT GATE only for a role whose period ends in "Present".
- TESTS: the stated count, from the project's `tests` field, or blank. Test
  wording is counts and "run in CI" (only where the data states CI); never
  "pass".
- No invented statuses: no DELAYED, ON TIME, CANCELLED or SCHEDULED. Flight
  numbers (JR-01 onwards) and GATE 0 are labels indexing the owner's work.
- Numbers flip once to their final value; they never count up.
- Ticker announcements come from the data at runtime: OS mode boarding at
  gate 0, test counts, live hosts read from the demo URLs, Cebu time, and
  the page's real load time.

**Everything else**

- **Buttons:** one yellow sign per view for the primary action (the hero's
  sign band holds "See departures" and "Résumé (PDF)"). Everything else is a
  text link; project links live in the pass.
- **Links:** `text-accent`; in the light theme ink with a yellow underline.
- **Focus rings** (`src/components/focus-ring.ts`): `FOCUS_RING` (the
  `focus` token, offset by the canvas), `BOARD_FOCUS_RING` (yellow, offset
  by board black) and `SIGN_FOCUS_RING` (an inset black ring on a yellow
  sign). Every interactive element has one.
- **Form controls** use `edge` borders, which clear 3:1 on canvas and
  surface; `line` is decorative.
- **Touch targets** are at least 44 px tall.
- **OS concourse** (desktop): the wallpaper is a wall-sized departures board
  of every project, static DOM on the board tokens. Icons are signs that turn
  yellow on hover and focus. Windows are black signage panels whose title
  strip is a flap row. The taskbar is a departures strip: the JR mark, the
  way back to the classic site, one cell per open window (the front one on a
  yellow strip) and a flap clock.
- **Phone:** an airline-app home screen with signage tiles and a dock.

## 7. Motion

One easing for arrivals, `--ease-settle` (`cubic-bezier(0.16, 1, 0.3, 1)`):
a fast start that settles, like a flap dropping into place. Exits ease in
and are shorter. Hover and focus feedback is a colour or border change in
150 ms.

- **The flap cycle** (`flap-frames.ts`, `flap-row.tsx`) is the one text
  effect: each changing letter cycles through the five letters before it on
  the wheel, digits and punctuation change in one flip, cells start one
  frame apart, left to right, and a frame lasts 40 ms; the top half flips on
  each change. It runs only in the
  intro, the hero board, the section signs (once, on first view), status
  cells and ticker changes. Body copy never cycles, and nothing re-cycles on
  hover. Every running cycle lands on its final text on Skip, on unmount and
  when reduced motion turns on.
- **The intro** (`src/hooks/use-intro.ts`, `src/components/intro.tsx`,
  "THE INTRO" in `index.css`): on a first visit the board assembles from
  blank flap modules into the finished hero in 2.2 s, drawn in the DOM, so it
  starts at first paint. Its beats live in `INTRO_BEATS`:

  | At | What happens |
  |---|---|
  | 0 ms | blank flap modules slide into the layout, tilted in 3D |
  | 600 ms | the nav, NOW BOARDING / JERIC RULETE and the clock cycle in |
  | 900 ms | the ID card develops in place (no flap); the headline is there from the first frame |
  | 1100 ms | departure rows fill in |
  | 1450 ms | rows with stated tests flip TESTING to the count |
  | 1550 ms | every row shows its status |
  | 1800 ms | the last row flips to JR-00 OS MODE, GATE 0, BOARDING |
  | 2200 ms | the board settles into the hero and the page takes over |

  It plays once per browser (`localStorage` `portfolio-intro-seen`), ends at
  once on Skip, Esc, any key, click, tap or scroll, and never plays under
  reduced motion or when the page opens at a `#section`. Over an OS view the
  board assembles on a layer that fades to the desktop or phone. The command
  palette's "Replay intro" plays it again. It is not a loading screen.
- **Less text up front** (the owner's request, 2026-12-14): every boarding
  pass and every job starts closed; the first screen holds the ID card, the
  headline, the board and the sign band (the availability line sits under
  Contact's heading, the ticker at the foot of Departures); and section text
  marked `data-reveal` (About, Work with me, Contact, Experience's Also and
  Education) develops as it enters the viewport. The reveal is CSS
  scroll-driven and **opacity only**, never a slide; the boards are never
  faded; without support, under reduced motion and in print the text simply
  shows.
- **Smooth scroll** (`src/smooth-scroll.ts`): Lenis (lerp 0.12) on the
  classic page only, never in OS views, under reduced motion or during the
  intro. It keeps native scroll events, so `use-active-section.ts` works
  unchanged; anchors land at `scroll-margin-top` (4.5 rem, in `index.css`,
  the only navbar offset); it stops while the command palette is open, and
  inner scrollers carry `data-lenis-prevent`. Programmatic scrolls go
  through `scrollToTarget`.
- **The wayfinding cursor** (`wayfinding-cursor.tsx`): a yellow arrow that
  grows a sign naming the action ("OPEN →", "DEMO ↗", "SEND →", "PDF ↓",
  from `data-cursor`). Classic page only, fine pointers that can hover,
  hidden until the first mouse move. The native cursor is hidden only while
  the arrow shows (`html.wf-cursor`); over text fields and iframes, on any
  key, on window blur and for pen or touch the arrow hides and the native
  cursor returns. If its loop throws, it removes itself. The arrows in its
  labels are sign lettering, not icons.
- **The WebGL board** (`hero-board-3d.tsx`, gated by
  `src/board-capability.ts`): the hero's flap rows and clock as a
  react-three-fiber split-flap board over the DOM strip. **Who gets it:** a
  fine pointer, 768 px or wider, no save-data, no reduced motion, WebGL2,
  and no `?board=dom` (a check switch). The decision is read once, after the
  first frame, at the browser's next idle moment; only then is the scene
  chunk fetched. The canvas fades in over 300 ms once the intro is over, and
  the DOM cells hide under it (their screen-reader text stays). Idle flaps
  flip near the pointer, a point light follows it, and the board tilts back
  (at most about 20°) as the hero scrolls away. It draws on demand, never
  off screen, at a pixel ratio of at most 1.5. A lost context, a failed
  load, reduced motion turning on, or a viewport under 768 px brings the DOM
  board back.
- **OS entrances:** desktop signs and phone tiles fade in and rise 4 px in a
  capped stagger (24 ms each, never past the twelfth). Windows open out of
  their desktop icon and close back into it, minimise into their taskbar
  button and restore out of it (Web Animations in `Window.tsx`; the window
  manager waits for the exit). A phone app grows out of its icon (view
  transition `os-app`); the OS-mode row grows into the desktop (`os-sheet`);
  other mode changes cross-fade.
- Native `<details>` grow open where `interpolate-size` is supported and
  open instantly elsewhere.
- **Reduced motion:** no intro, no Lenis, no WebGL board (the DOM board
  shows), no cursor, flaps show their final text, the ticker shows its
  announcements as a static list, and the reveal is off. The CSS gates, the
  global backstop in `index.css`, a separate gate for `::view-transition-*`,
  and the scripts' own checks of the media query all enforce it.

## 8. Voice and copy

- First person, plain sentences, the way Jeric would say it to a person.
- Lead with the specific thing: what was built, for whom, and what it
  handles. "A store whose checkout can't oversell the last unit" beats "a
  robust e-commerce solution".
- Every number must trace to `src/data/profile.ts`. If it can't be sourced,
  cut it.
- Buttons say exactly what they do ("Résumé (PDF)", "Open OS mode").
- Say what didn't work when it matters. Honesty is part of the brand.
- The board's vocabulary is limited to section signs, statuses, gate codes
  and announcements; everything a visitor must understand has a plain label.
- Banned in visible copy:
  - em dashes
  - "not just X, but Y"
  - "craft", "passionate", "elevate", "unlock", "empower", "seamless",
    "best-in-class"
  - weightless tricolons ("Build faster. Ship smarter. Scale further.")
  - decorative `→`, `▹` or `·` separators in UI labels (an arrow on a sign
    points where the action goes; that is a pictogram, not a separator)

## 9. What makes a site look AI-generated (don't)

Research from October 2026. Most sources are agency or vendor blogs with an
interest in the problem; the strongest single source is Anthropic's own
design guidance for models. Where the board now does something on this list
on purpose, the line says so.

**Colour and surface**
- Indigo or purple-to-blue gradients, gradient text.
- Near-black with one acid-green or lime accent. Cream, serif and terracotta.
  These are the "second wave" defaults models reach for once the first are
  banned. (The board's black and yellow come from airport signage, the world
  the owner chose, and the yellow carries whole regions.)
- Glassmorphism (`backdrop-blur`), glow behind cards, coloured shadows.
- Faint grid or dot-pattern backgrounds.

**Components**
- The card kit: the same `rounded-2xl` and soft shadow everywhere, cards
  inside cards, equal-sized tiles regardless of content.
- Coloured left borders on cards; emoji used as icons.
- A pill badge with a pulsing dot above the headline.
- Cursor-following glow, shader backgrounds, copy-paste hero sections. (The
  WebGL board's point light is lighting on the flaps, not a glow, and the
  board is content, not a background.)

**Typography chrome**
- Tracked ALL-CAPS eyebrows over every heading. (Caps belong to the board's
  signage: flap rows, gate codes, board labels. Headings stay sentence
  case.)
- "A · B · C" meta strings; "WORD — fragment" labels.
- "→" appended to text links; one accented word in the headline.
- 01/02/03 markers on things that aren't sequences.
- Monospace used for small labels as decoration.

**Motion**
- The same fade-and-slide-up on every section; bounce easing. (The reveal
  is opacity only, on text blocks, never the boards.)
- Count-up stats. Scrambled "decrypting" text: the flap cycle replaces it,
  limited to the places in §7 and always landing on real text.
- Parallax layers. (The board's tilt is one object turning, read from the
  scroll position.)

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
