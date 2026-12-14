# Departure board: rebrand and rebuild

Date: 2026-12-13. Status: built, 2026-12-14 (approved by the owner on 2026-12-13; built in five slices on `claude/portfolio-redesign-animations-d1dbbb`).

## Intent

Rebrand and rebuild the whole portfolio (the classic page and both OS modes) as an
airport departure board, so the site itself shows the full range of what Jeric offers:
full-stack web apps, the tests that keep them working, and 3D and interaction craft.

The owner's own words:

- 2026-12-13: "just choose elements, animations, motions, everything relevant that
  could be applied or could help with showcasing everything that i can offer".
- 2026-12-13: "add the 3D and WebGL stuff anyway. also smooth scroll, enter screen,
  custom cursor, scrambled text. its okay to have a new rebrand so that we can rebuild
  the whole portfolio website".
- 2026-12-13, on the enter screen: yes to "yesterday's wireframe-to-UI intro, rebuilt
  in the new brand".
- 2026-12-13, after watching sketches of four intros: "Departure board, but if there
  are some element that could be added from the other 4, do so".

Who it is for: hiring managers and recruiters (full-time roles) and clients (contract
work). Most skim for about a minute. In that minute they must see who he is, what he
builds, proof (projects, test counts, live demos), and how to reach him.

## Goals

1. One world everywhere: airport wayfinding and the split-flap departure board, across
   the classic page, the desktop OS, the phone OS, the intro, the favicon and the share
   image.
2. The enter screen is the 2026-12-12 intro (an app assembling from wireframe boxes into
   the finished hero), drawn as the board assembling. Its beats are below.
3. The five things the owner asked for, each native to the world:
   - **3D / WebGL**: the hero board is a real three.js split-flap board.
   - **Smooth scroll**: Lenis, on the classic page.
   - **Enter screen**: the intro.
   - **Custom cursor**: a yellow wayfinding arrow that grows into a sign naming the
     action.
   - **Scrambled text**: flaps cycling through characters before they settle.
4. Elements borrowed from the other three sketches, translated into the board's world
   (one world owns the page; nothing is pasted in as-is):
   - **Cursor ripple** (from the Sardine run's school and the references' particles):
     idle flaps on the hero board flip as the cursor passes over them.
   - **LED announcement ticker** (from the Jeepney's route sign): an amber dot-matrix
     line under the hero that cycles real announcements built from the data.
   - **Cursor-lit surfaces** (from the Jeepney's chrome lettering): a point light in the
     hero scene follows the cursor, so the flaps catch it.
   - **Live Cebu clock** (from the references): the board's clock flaps show Cebu time.
   - **Real load time** (from the 2026-12-13 build log): one ticker announcement is
     "BOARD UPDATED IN N MS", from the browser's navigation timing.
5. Proof up front: every status on the board comes from `src/data/profile.ts`. Nothing
   is invented.

## Non-goals

- No change to the portfolio's content: projects, experience, education, bio, contact
  details and the résumé stay. New microcopy is limited to the board's vocabulary
  (section board titles, statuses, announcements).
- No backend. The chatbot stays Fuse.js over `faqData.ts`.
- No new pages or routes. `index.html` stays the only entry.

## Anti-goals (a failure even if it works)

- **Content trapped in WebGL.** Every word stays in the DOM, readable and selectable.
  3D is a layer over real HTML, never the only copy.
- **Lost visitors.** A recruiter must find the work and the contact form within ten
  seconds. Plain labels lead, and the world's vocabulary comes second.
- **Gimmick fatigue.** The flap cycle is reserved for the intro, the hero board, section
  board titles on first entry, status cells and the ticker. Body copy never scrambles,
  and nothing re-scrambles on every hover.
- **A slow first paint.** The 3D must not delay the headline.
- **Motion sickness.** Smooth scroll, the 3D motion and the ticker's movement turn off
  under reduced motion.
- **Fabricated claims.** No status, test count or "live" label that the data does not
  support.

## Constraints

From the 2026-12-12 brief, still in force:

- Do not touch `.env`, `.env.example` or `.github/`.
- If the section order changes, change `navbar.tsx`, `use-active-section.ts`,
  `command-palette.tsx` and the sections together; keep `work-with-me` out of the nav.
  This design keeps the order and the section ids.
- Absolute asset paths go through `import.meta.env.BASE_URL`.
- The Camera app still releases its `MediaStream` tracks on unmount.
- The `@mediapipe/tasks-vision` CDN version stays pinned to the installed version.
- Keep the `sessionStorage` view mode and the `localStorage` theme behaviour.
- Ask before any further npm package, before deleting anything, and before committing
  or pushing (a push to `main` deploys).
- Done when: `npm run lint` and `npm run build` pass; the intro plays on a first visit,
  Skip ends it at once, and it does not play after a reload; classic, `?view=desktop`
  and `?view=mobile` show the new design with no console errors; assets load under
  `/portfolio/` in `npm run preview`.

Added on 2026-12-13:

- The owner commits the current worktree (the uncommitted Blueprint redesign) before the
  first rebrand edit, so the rebuild starts from a saved point.
- Test wording: counts and "run in CI" only, as the data states. The board never says
  the tests pass (the owner's choice).

- Approved packages: `three`, `@react-three/fiber`, `gsap`, `@gsap/react`, `lenis`.
  Anything else, `@react-three/drei` included, needs asking first. This design installs
  only `three`, `@react-three/fiber` and `lenis` (GSAP turned out to have no job; see
  Motion), plus `@types/three` as a dev dependency (approved by the owner on
  2026-12-13).
- `@react-three/fiber` 9 requires React `>=19 <19.4` (from `npm view`; 19.1.0 is
  installed), so a future React bump from Dependabot needs a matching fiber release.
- CI installs with `npm ci --ignore-scripts`: each new package is checked for install
  scripts before it is added, without touching `.github/`.
- Fonts keep loading from Google Fonts: the CSP in `index.html` already allows
  `fonts.googleapis.com` and `fonts.gstatic.com`, so only the stylesheet URL changes.
- Browser floor stays Safari 16.4, Chrome 111, Firefox 128 (all have WebGL2).

## Approaches considered

Four worlds were sketched and the owner watched each intro beat by beat:

- **Departure board** (picked): the only one whose intro can show every part of the
  offer (UI being built, 3D, the projects, tests passing, OS mode). Its risk is that
  split-flap reads as a gimmick if overused, which the anti-goals handle.
- **Sardine run**: the strongest 3D showpiece, but it shows the projects and tests only
  as small text, and it is the heaviest on phone GPUs.
- **Jeepney**: the most personality and Cebu identity, but it can read as novelty to
  international recruiters, and OS mode has no place in its intro.
- **Like the four reference sites**: polished and familiar, but it shows the least of
  the actual work and looks like many creative-developer portfolios.

## The world

### Palette (one committed colour)

| Role | Value | Where |
|---|---|---|
| Wayfinding yellow | `#FFCC00` | Signs, the primary action, focus rings, gate codes, board labels |
| Board black | `#141518` | The board and flap cells, in both themes |
| Flap ink | `#F3EFE4` | Characters on the board |
| Concourse, dark theme | `#0D0E10` | Page background (dark is the default, as today) |
| Concourse, light theme | `#F4F3EF` | Page background in light theme, with ink `#111214` |
| LED amber | `#FFB000` | The ticker only |
| Focus, light theme | `#111214` | Focus rings in the light theme (yellow fails 3:1 there) |

- The yellow carries whole regions (the hero's sign band, the primary buttons, the
  OS taskbar's active strip), not scattered accents.
- In the light theme, yellow never sits as text on white: it is a field with black text.
- Board pieces stay black in both themes, like today's fixed `sheet` tokens.
- There is no red: no fake "DELAYED".

### Type

- **Barlow Condensed** (500, 700): flap characters, signs, navigation and headings.
  It descends from highway signage, which is airport wayfinding's own lineage.
- **Atkinson Hyperlegible Next** (400, 700): body copy and form text. It was drawn for
  legibility, which is wayfinding's other half.
- IBM Plex Sans and IBM Plex Mono are retired with the Blueprint brand.

### Logo

- A **JR** gate sign: black Barlow Condensed letters in a yellow square. It becomes the
  navbar mark, the favicon, `public/logo.png` and the share image's mark.
- The `jer2x_` wordmark and the j² icon are retired as visuals (the handle stays in URLs).

### Component language

- **Flap cell and flap row**: the board's unit. A dark cell with a hairline across the
  middle; a character change flips the top half.
- **Wayfinding sign**: a yellow field with an arrow pictogram and a label in caps.
- **Gate code**: a small yellow code beside a plain label ("Work D1").
- **Status cell**: flap cells showing a status from the data.
- **Boarding pass**: the case-study panel, with a perforated stub holding the project's
  facts.
- **LED ticker**: a dot-matrix line of announcements.
- Square corners, no shadows, and no gradients outside WebGL lighting.

## The classic page

The section order and ids stay: `#home` → `#projects` → `#experience` → `#about` →
work-with-me → `#contact` → footer.

- **Navbar**: the JR mark; plain links (Work, Experience, About, Contact) each with a
  gate code (D1 to D4); an "OS MODE, GATE 0" sign button; Résumé; ⌘K; the theme toggle.
  Sticky, on board black.
- **Hero** (`#home`):
  - The 3D board: two big rows reading NOW BOARDING / JERIC RULETE, with the Cebu clock
    on the right. Idle flaps ripple under the cursor, and a point light follows it.
  - Under the big rows, the board's lower half is a real HTML `<table>` (caption,
    `th scope`): the first four projects and the OS row, each with date, flight,
    destination, tests (the stated count, or blank), link and status, each row linking
    to its boarding pass in Departures (and its link cell to the demo or source). So a recruiter sees real
    projects, live links and test counts in the first viewport, and the intro's last
    beat lands on a hero that really holds these rows. On phones the table drops to
    destination and status, with no sideways scrolling.
  - Beside the board, the real `h1` in the DOM: "I build full-stack web apps, and I
    write the tests that keep them working." It never flaps. Then the lede and the
    availability line with Cebu time.
  - The photo stays, on an ID-card panel beside the headline (above it on phones).
  - The yellow sign band: "→ See departures" (the primary action, to `#projects`) and
    "↓ Résumé (PDF)".
  - The LED ticker under the band.
  - Without WebGL, under reduced motion, and until the 3D chunk is ready, a static DOM
    board shows the same rows, so the hero is never empty.
- **Departures** (`#projects`):
  - The section title is a flap row reading DEPARTURES, `aria-hidden`, over the real
    `<h2>` "Selected work" in plain type (as `section-heading.tsx` does today).
  - Every project is one row, in `profile.ts` order (the owner's curated order): DATE
    (the month and year its `period` starts, such as "JUL 26"; a year alone says
    nothing, since every project is from 2026), FLIGHT (JR-01 onwards), DESTINATION (the
    title), TESTS (the stated count, or blank), LINK (DEMO, SOURCE or blank) and STATUS.
  - Every row also shows the project's one-line summary at rest, as today: the
    sentence that sells it is the skim.
  - A row opens its boarding pass: screenshot, summary, facts, the case study and links.
    Rows are native `<details>` / `<summary>`, so nothing is hidden from crawlers or
    screen readers. `tier` decides which passes start open: the feature's (with its
    facts and callouts) and the tiles', so the three tiered projects show their
    screenshots at rest, as they do today. List-tier passes start closed.
  - The demo and source links live in the pass, never inside the `<summary>` (a link
    inside a summary is nested interactive content); the row's LINK cell is a label.
  - The last row is JR-00 OS MODE, GATE 0, BOARDING, which opens OS mode (keeping the
    `os-sheet` view transition).
  - The skill chips in About still filter the rows. Rows that don't match dim and
    their status flips to blank, but they stay in the DOM and stay openable; a row that
    is open when it gets filtered out stays open. (Today the filter hides rows; dimming
    keeps the board's shape still.)
- **Arrivals** (`#experience`): one row per role (period, role, company), the current
  role marked AT GATE. The compact entries collapse under "Also", then Education.
- **Lounge** (`#about`): the bio prose, then the stack chips drawn as luggage tags.
- **Work with me**: the capped prose, set as an information sign. No testimonials.
- **Information** (`#contact`): the form, styled as a check-in kiosk, with a yellow
  "SEND →" sign button. Web3Forms is unchanged.
- **Footer**: a board strip with the last-updated build date, the links and the OS mode
  link.

### Statuses (from the data, never invented)

- STATUS is derived in one module, from a closed vocabulary, first match wins:
  - LIVE when the project has a `demo` link (the feature, the tiles and Pulse);
  - RESEARCH when its `category` is "Research" (the edge-security thesis, the bridge
    model, the trading research);
  - SOURCE when it has only a GitHub link;
  - BUILT otherwise (today only research-engine: category "Software", no links; its
    prose says the build is reviewed and its pilot runs come next).
- LINK reads DEMO when there is a demo link, SOURCE when there is only a GitHub link,
  and stays blank when there is neither. (The column was GATE; "gate" now means only
  the nav codes and OS mode's GATE 0.) Kitchen Line's storefront is password-gated
  (`profile.ts` states the password), so its pass carries that note next to the demo.
- In Arrivals, AT GATE marks only a role whose period ends in "Present".
- No invented statuses: no DELAYED, ON TIME, CANCELLED or SCHEDULED. Flight numbers
  (JR-01 onwards) and GATE 0 are labels indexing the owner's own work, not claims.
- Numbers flip once to their final value; they never cycle through digits or count up.
- The "Available now" wording moves from `hero-section.tsx` and `about-section.tsx`
  into `profile.ts`, since the board repeats it.
- The intro's TESTING beat runs only on rows whose data states tests. Today
  those counts live in prose, so a structured `tests` field is added to the project type
  that restates them, adding no new claim: ShelfStock 262 API tests (run in CI), Nexus
  CRM 469 unit and 45 end-to-end (run in CI), research-engine 504 (no network; CI is not
  stated, so its announcement doesn't say CI). Each entry holds the count, a label and
  whether CI is stated. Other rows go straight to their status. The exact strings go to
  the owner with the plan for approval, since they are content:
  - ShelfStock: 262, "API tests", CI stated.
  - Nexus CRM: 469, "unit tests", CI stated; 45, "end-to-end tests", CI stated.
  - research-engine: 504, "tests, no network", CI not stated.

### The ticker's announcements

Built from data at runtime, cycling one at a time:

- "JR-00 OS MODE NOW BOARDING AT GATE 0"
- One line per project with stated tests ("SHELFSTOCK: 262 API TESTS, RUN IN CI"; the
  CI wording only where the data states CI; never "PASS", by the owner's choice)
- One line per live project, with the host read from the demo URL ("NEXUS CRM: LIVE ON
  VERCEL", "KITCHEN LINE: LIVE ON SHOPIFY, PASSWORD-GATED")
- "LOCAL TIME IN CEBU 13:22 (UTC+8)"
- "BOARD UPDATED IN N MS" (the real load time)

Each announcement flaps in and holds for about four seconds; it is not a sideways
marquee. The ticker has a pause button and also pauses on hover and keyboard focus:
anything that updates on its own for more than five seconds must be pausable (WCAG
2.2.2). Nothing a recruiter needs lives only in the ticker; availability and Cebu time
are also static in the hero. It is not an `aria-live` region: screen readers get the
announcements as a static list. Under reduced motion it never advances on its own: the
announcements show as a static list.

## Motion

- **One text effect, the flap cycle**: characters cycle through a glyph set and settle
  left to right, each with a short flip. It is used for the intro, the hero board,
  section board titles on first entry (once), status cells and ticker changes. The real
  text is always in the DOM, and the cycling copy is `aria-hidden`. Every running cycle
  cancels on Skip, on unmount and when the reduced-motion setting changes, and lands on
  its final text.
- **Smooth scroll**: Lenis on its own loop, on the classic page only, with a short lerp.
  It is never mounted in OS views, which have their own scrollers (`Window.tsx`).
  - Lenis keeps the native scroll position and native scroll events, so
    `use-active-section.ts` (scroll and resize listeners with `getBoundingClientRect`)
    keeps working unchanged.
  - Every existing scroll path goes through it or is reconciled: the hash links in
    `navbar.tsx`, `hero-section.tsx`, `skills-section.tsx` and
    `work-with-me-section.tsx`; the programmatic scrolls in `command-palette.tsx`,
    `projects-section.tsx` and `App.tsx`; and `html { scroll-behavior: smooth }` in
    `index.css`, which is switched off while Lenis runs.
  - It stops while the command palette is open. Keyboard scrolling, focus scrolling,
    `<details>` height changes and `#section` deep links are each tested.
- **Scroll moments**, each played once:
  - Section board titles and departure and arrival rows flip in on entry, triggered
    by IntersectionObserver. The sections also render inside OS windows
    (`ProjectsApp.tsx` wraps `ProjectsSection`), so nothing may assume the page is the
    scroller.
  - The hero's 3D board tilts back as the page scrolls away from it, read from the
    scroll position inside the scene.
  - This replaces the Blueprint `data-draw` scroll-driven CSS and the sheet stack.
- **No GSAP.** With the flap cycle written in plain JavaScript and Web Animations,
  IntersectionObserver for entries and Lenis on its own loop, GSAP has no job left, so
  it is not installed although it was approved. Skip also stays simple: the intro
  remains class-driven CSS, so skipping removes the class and everything is finished,
  with no timelines to kill under React StrictMode's double mount.
- **3D**:
  - One react-three-fiber canvas, for the hero board's big rows only, `aria-hidden`,
    over an identical DOM strip that paints first and stays as the fallback.
  - Procedural only: instanced boxes and a glyph atlas drawn into a `CanvasTexture`.
    No GLTF, HDRI or decoder files, which the CSP (`img-src`, `connect-src`) and the
    `BASE_URL` paths would both need changing for.
  - Lazy-loaded through the existing `chunk()` helper in `App.tsx`, after the first
    paint, on idle. The intro does not wait for it (below). It is disposed on a mode
    change.
  - Device pixel ratio capped at 1.5.
  - It renders on demand when idle and pauses off screen and in hidden tabs.
  - **Who gets it**: fine pointers at 768 px and wider. Phones and other coarse
    pointers, visitors with `navigator.connection.saveData`, reduced motion, and any
    WebGL failure get the DOM board instead, and never download the 3D chunk. There is
    no frame-rate probe.
  - On the DOM board the flaps still cycle on first view (CSS and the flap cycle).
    Touch gets no ripple or light. On a phone the big rows shrink to fit JERIC RULETE in
    12 cells across 375 px, and the clock moves under them.
- **Cursor** (the yellow wayfinding arrow the owner saw in the sketch):
  - On the classic page only, under `(hover: hover) and (pointer: fine)`, hidden until
    the first pointer move, `pointer-events: none`.
  - The native cursor is hidden only while the custom one is visible, never by a
    blanket `cursor: none`. Over text fields and iframes (the hCaptcha frame, where
    pointer events stop) the custom cursor hides and the native one returns.
  - Over an action it grows into a yellow sign naming it ("OPEN →", "DEMO ↗",
    "SOURCE ↗", "SEND →", "PDF ↓"), read from a `data-cursor` attribute.
  - Text fields keep the native text cursor. Focus rings are untouched.
  - If the cursor's loop throws, it removes itself and the native cursor returns.
  - OS mode keeps native cursors, which window dragging and resizing need.
- **Intro beats** (about 2.2 s; Skip or any input ends it at once). The intro is drawn
  in the DOM with CSS 3D perspective, as in the sketch the owner watched, so it starts
  at first paint without waiting for the 3D chunk. At the hand-off the WebGL board, if
  this visitor gets one, cross-fades in over the DOM board.

  | At | What happens |
  |---|---|
  | 0.0 s | Blank flap modules (the wireframe) slide into the layout, tilted in 3D |
  | 0.6 s | The flaps cycle to the nav, then NOW BOARDING / JERIC RULETE and the clock |
  | 0.9 s | The ID card develops in place (no flap). The headline is there from the first frame: held at opacity 0 it is no LCP candidate, which measured 3.6 s against 1.0 s (Task 15) |
  | 1.1 s | Departure rows fill in: date, flight, destination, link |
  | 1.45 s | Rows with stated tests flip their TESTS cell from TESTING to the count, then every row shows its status |
  | 1.8 s | The last row flips to JR-00 OS MODE, GATE 0, BOARDING |
  | 2.2 s | The board pulls back into the hero, the sign band rises, and the cursor becomes the arrow |

  The rules of `use-intro.ts` are unchanged:
  - Once per browser, via `localStorage` `portfolio-intro-seen`.
  - Any input skips it.
  - Never under reduced motion or on a `#section` deep link.
  - "Replay intro" stays in the command palette.
  - Over an OS view the same board assembles on the intro layer, as the hero does today,
    and the last beat fades that layer to the desktop or phone instead of pulling back.
  - The intro rows show the first four projects and the OS row, so the board fits one
    screen; the full board is in Departures.
- **Reduced motion**:
  - No Lenis and no WebGL motion (the static DOM board shows instead).
  - Flaps show their final text, and the ticker doesn't move.
  - The native cursor stays, and the intro never plays.
- **View transitions** stay: `os-sheet` and `os-app`, re-skinned.

## OS modes

- **Desktop, the concourse**:
  - The wallpaper is a wall-sized departures board, as static DOM on the fixed board
    tokens.
  - Icons are wayfinding pictogram signs with Barlow labels.
  - Windows are black signage panels whose title strip is a flap row; it does not
    re-cycle on every focus. Opening, closing, minimizing and restoring keep their Web
    Animations from the icon and the taskbar button.
  - The taskbar is a departures strip: one cell per open window, the window in front on
    a yellow strip, and a flap clock.
- **Phone**: an airline-app home screen with signage tiles and a dock. The `os-app`
  transition stays.
- **Apps**: re-skinned with the new tokens; their behaviour does not change. Camera and
  Gestures keep their logic and their track release.

## Technical decisions

- **Tokens**: rewritten in `src/index.css` under `@theme inline`. The semantic names stay
  where they still fit (`canvas`, `surface`, `line`, `ink`, `muted`, `accent`,
  `accent-fill`, `on-accent`, `focus`), with board tokens added (`board`, `board-ink`,
  `led`, `sign`), so most components change classes rather than structure.
- **Fonts**: the Google Fonts stylesheet URL in `index.html` swaps to Barlow Condensed
  and Atkinson Hyperlegible Next. The hero's glyph atlas is drawn from the loaded font
  (`document.fonts.load`) into a canvas texture.
- **Baseline**: the worktree as it stands (the uncommitted Blueprint redesign). Its
  mechanisms stay and get re-skinned: `use-intro.ts`, `chunk()` preloading in `App.tsx`,
  the view transitions, the window manager's animations, the command palette.
  `intro.tsx` is rewritten in place.
- **Blueprint pieces to retire**: drafted frames, the `data-draw` CSS, the sheet stack,
  `rise-text.tsx`, `sheet.ts`, the wireframe intro CSS and `wordmark.tsx`'s Blueprint
  marks. Deleting files needs the owner's yes, so the plan lists each one for approval.
- **The pre-paint colour and its CSP hash**: the inline pre-paint script in
  `index.html` hard-codes the dark ground (`#0D2438`, also in the `theme-color` meta),
  and the CSP allows that script by its sha256. The new ground means editing the script
  and recomputing the hash, or the theme breaks with a console error. The same old
  colour is hard-coded in `App.tsx`, several places in `index.css`,
  `project-card.tsx`, `os-mode-tile.tsx`, `wordmark.tsx`, the Snake, Camera and
  Gestures apps, and the favicon, logo and share image; the build finds them all by
  grep.
- **Docs**: `docs/brand.md` is rewritten for the new world when the build is done. The
  design-system and intro paragraphs in `CLAUDE.md` are updated to match.
- **Build order, in slices**, each ending with lint, build and a check in the preview
  build under `/portfolio/`:
  1. Tokens, type, the logo and the static board components: no new packages; all
     three views correct with no motion at all.
  2. The flap cycle and the intro.
  3. Lenis and the cursor, classic page only.
  4. The WebGL board, behind its capability gate, removable without touching slices
     1 to 3.
  5. `docs/brand.md`, `CLAUDE.md`, the favicon, logo and share image.

## Accessibility

- Every word is in the DOM. The flap and 3D copies are `aria-hidden`, beside real text
  (screen-reader-only where it is not visible).
- The ticker is pausable.
- Focus rings are 2 px with an offset: yellow in the dark theme (12:1 on board black),
  ink `#111214` in the light theme, because yellow on the light concourse is about
  1.4:1 and non-text contrast needs 3:1. The custom cursor never covers them.
- Light-theme links are ink with a yellow underline; yellow is never text on a light
  ground.
- Rows the skill filter dims keep their text at 4.5:1 or better: dimming uses a
  measured muted colour, not low opacity.
- Board rows are `<details>`, so they open with Enter and Space.
- Contrast is checked in both themes: yellow on black, black on yellow, flap ink on
  board black.

## Performance

- Budget: the main chunk stays at or under 130 kB gzipped (99 kB today,
  `dist/assets/index-*.js`), checked in the build output. Lenis is about 5 kB. The 3D
  chunk (three, react-three-fiber and the scene) loads after the first paint and only
  for visitors who get the WebGL board.
- The headline is DOM text, so the 3D never delays it. The first-visit LCP should stay
  near today's 1.3 s (1316 ms, H1, measured on 2026-12-13). Measure it the same way:
  `npm run preview` at 1366×768 in the browser pane, a first visit (intro flag cleared),
  reading the last `largest-contentful-paint` entry from a buffered
  PerformanceObserver.
- If WebGL fails, the DOM board stays.
- Measured after the build (2026-12-14, `npm run build`): the main chunk is 113.60 kB
  gzipped (`index-*.js`, within the 130 kB budget); Lenis and its wiring took it from
  104.21 to 111.10 kB, and the cursor and the WebGL gate add about 1 kB each. The 3D
  chunk (`hero-board-3d-*.js`) is 944.8 kB, 254.9 kB gzipped, because react-three-fiber
  pulls in the whole three namespace; it is fetched after the first frame, on idle, and
  only for visitors who get the WebGL board. `WebGLRenderer` appears in that chunk only.
- First-visit LCP, measured like for like (headless Edge, 1366 x 768, warm cache,
  storage cleared, median of 5, the rollback build `acdcb06` in the same run): 748 ms
  with the WebGL board and 744 ms with `?board=dom`, against 864 ms for `acdcb06` and
  848 ms for a repeat visit. The LCP element is the headline in every case, and FCP
  equals LCP. Before the headline came out of the 0.9 s develop beat, an earlier run of
  the same harness measured 4712 ms and 3632 ms against 1048 ms.

## Done when

The brief's checks, plus:

- reduced motion is checked by loading with it emulated: no canvas, native scrolling,
  no custom cursor, no moving ticker, no intro. The CSS backstop in `index.css` only
  clamps CSS, so every JavaScript motion has its own gate
  (`use-prefers-reduced-motion.ts`);
- light theme, phone width and keyboard paths through the board rows are checked;
- at 1366×768 the `h1`, the primary action and the hero table are all visible without
  scrolling;
- with nothing clicked, `#projects` shows all eight one-line summaries;
- with `portfolio-intro-seen` set and the ticker paused, "262" is on screen in the first
  viewport;
- the WebGL-unavailable fallback is checked by forcing it off;
- bundle sizes before and after are reported.

## Left to the builder

- The glyph atlas, instancing and lighting of the 3D board.
- Exact spacing and scale.
- The ripple's radius and timing.
- Section board-title microcopy within the vocabulary above.

## Calls made for the owner to check

1. Plain navigation labels with gate codes (Work D1 and so on), rather than world names
   alone.
2. The custom cursor runs on the classic page only, on fine pointers only.
3. Statuses come from the data: LIVE (demo), RESEARCH (category), SOURCE (repo only),
   BUILT (otherwise); LINK shows DEMO, SOURCE or nothing; test counts only where stated,
   held in a new `tests` field that restates the counts already in the prose.
4. The `jer2x_` wordmark and j² icon are retired for the JR gate sign.
5. Display type Barlow Condensed, body type Atkinson Hyperlegible Next.
6. The photo stays, on an ID-card panel.
7. The ticker sits under the hero, with real announcements and a pause control.
8. Build order: five slices, static first and WebGL last (Technical decisions).
9. The board's first column is DATE ("JUL 26"), not YEAR, and rows keep `profile.ts`
   order.
10. The intro is DOM with CSS 3D, so it starts at first paint; the WebGL board takes
    over at the hand-off.
11. Phones, coarse pointers and data-saver visitors get the DOM board and never load the
    3D chunk.
12. The skill filter dims rows instead of hiding them.
13. GSAP is approved but not installed: nothing in this design needs it.
14. The hero's lower board is a real table of the first four projects and the OS row,
    with a TESTS column, so projects and proof sit in the first viewport.
15. The feature's and tiles' passes start open, and every row shows its summary.
16. Focus rings are ink in the light theme.

## Direction contract

Development-only. Never copy this section into source, markup or anything the browser
receives.

- **THESIS**: The portfolio is a departure board: every project is a flight that was
  built, tested and shipped, and the board updates in front of you. It refuses the
  category default of a name over a 3D blob above a project grid.
- **OWN-WORLD**: Board black and flap ink, wayfinding yellow fields, LED amber for one
  ticker. Split-flap cells with a hairline across the middle, yellow signs with arrow
  pictograms, gate codes, boarding-pass panels with a perforated stub, Barlow Condensed
  caps. Recognisable with every word removed: rows of dark split cells and a yellow
  sign band.
- **STORY**: The visitor understands that Jeric builds full-stack apps and tests them,
  believes it because the board shows real projects with live demos and real test
  counts, and acts: opens a boarding pass, a live demo, OS mode, or the contact form.
- **FIRST VIEWPORT**: Sticky black navbar with the JR mark and gated links. The board
  fills the left two-thirds: two big flap rows, NOW BOARDING / JERIC RULETE, with the
  Cebu clock, over a real table of the first four projects and the OS row with test counts, links and
  statuses. To its right the DOM headline, the lede and the photo's ID card. Across the
  bottom, the yellow sign band holds the primary action, "→ See departures", with the
  ticker under it.
- **FORM**: Departure board, first on my ordered list. seed: none (unavailable).
- **FINISH**: unreviewed and undocumented is unfinished; this build ends with the finish
  review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
  (In this project DESIGN.md is `docs/brand.md`.)
