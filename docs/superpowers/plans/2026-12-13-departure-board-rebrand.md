# Departure Board Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio's classic page, desktop OS, phone OS, intro and brand assets as an airport departure board, with a WebGL hero board, Lenis smooth scroll, a wayfinding cursor and the split-flap cycle.

**Architecture:** Pure board logic (statuses, dates, announcements, flap frames, the WebGL gate) lives in dependency-free `.ts` modules tested with Node's built-in test runner. A `FlapRow` component renders every split-flap surface in the DOM with real text beside it; the WebGL board is a lazy, removable layer over the DOM board's big rows. The work lands in the spec's five slices, static first and WebGL last, and each slice ends with lint, build and a check in the preview build.

**Tech Stack:** React 19.1, TypeScript 5.7, Vite 6, Tailwind 4 (`@theme inline`), Lenis, three, @react-three/fiber 9, Node 22 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-departure-board-rebrand-design.md` (approved 2026-12-13). Read it whole before Task 1; this plan cites it as "the spec" and does not repeat its rationale.

## Global Constraints

- Do not touch `.env`, `.env.example` or `.github/`.
- Section order and ids stay: `#home` → `#projects` → `#experience` → `#about` → work-with-me → `#contact` → footer. `work-with-me` stays out of the nav.
- Absolute asset paths go through `import.meta.env.BASE_URL`.
- The Camera app still releases its `MediaStream` tracks on unmount. The `@mediapipe/tasks-vision` CDN version stays pinned to the installed version.
- Keep the `sessionStorage` view mode (`portfolio-view-mode`) and the `localStorage` theme (`portfolio-theme`) behaviour.
- Packages: install only `lenis` (Task 10), `three`, `@react-three/fiber` and dev `@types/three` (Task 12). Nothing else, `gsap` and `@react-three/drei` included.
- **Never run `git commit` or `git push`.** The owner commits. Each slice ends with a checkpoint where you report and stop for the owner's commit.
- Delete only the files listed under "Files to delete", and only after the owner approves this plan.
- Palette: yellow `#FFCC00`, board black `#141518`, flap ink `#F3EFE4`, dark concourse `#0D0E10`, light concourse `#F4F3EF` with ink `#111214`, LED amber `#FFB000`, light-theme focus `#111214`. No red. No gradients outside WebGL lighting. Square corners, no shadows.
- In the light theme, yellow is a field with black text, never text on a light ground.
- Type: Barlow Condensed 500/700 for flaps, signs, nav and headings; Atkinson Hyperlegible Next 400/700 for body. IBM Plex is retired.
- Board vocabulary is closed: statuses LIVE, RESEARCH, SOURCE, BUILT (projects), BOARDING (OS row only), AT GATE (current role only); links DEMO, SOURCE. Never DELAYED, ON TIME, CANCELLED, SCHEDULED, PASS or PASSED.
- Numbers flip once to their final value. They never cycle through digits or count up.
- Every word stays in the DOM. Flap and 3D copies are `aria-hidden` beside real text.
- Reduced motion: no Lenis, no WebGL, no flap cycling (final text), no moving ticker, native cursor, no intro. Every JavaScript motion gates on `usePrefersReducedMotion()`.
- Main chunk budget: at or under 130 kB gzipped (99.66 kB on 2026-12-13).
- Browser floor: Safari 16.4, Chrome 111, Firefox 128.
- Copy rules from `docs/brand.md` still apply: no em dashes in copy.

## Review Focus

1. **Narrow screens and long titles.** At 375 px nothing scrolls sideways: the hero table shows destination and status only, and a destination longer than the cells wraps at spaces. Pinned in Task 3, Step 6.
2. **Resizing across 768 px after the WebGL board loaded.** The canvas hides below 768 px, stops rendering, and the DOM rows show, with no console errors. Pinned in Task 12, Step 9.
3. **Fonts slow or blocked.** Board cells fall back to a system condensed face, and the WebGL glyph atlas draws after the font loads or after a 3 s timeout, never blank. Pinned in Task 12, Step 9.
4. **Screen readers reading the board.** Each value is announced once (the real text), never twice (flap cells are hidden). Pinned in Task 3, Step 6 and Task 7, Step 9.
5. **Hash links, back and forward under Lenis.** `#contact` from the navbar, a deep link `/portfolio/#experience` and the back button each land with the section heading below the sticky navbar. Pinned in Task 10, Step 6.

## File map

Create:
- `src/data/board.ts`: pure board derivations (no runtime imports, so Node can test it).
- `src/components/flap-frames.ts`: pure flap-cycle frames.
- `src/board-capability.ts`: pure WebGL gate plus the browser probe.
- `src/chunk.ts`: the `chunk()` lazy-preload helper, moved out of `App.tsx`.
- `src/smooth-scroll.ts`: the one Lenis instance and scroll helpers.
- `src/components/flap-row.tsx`, `board-table.tsx`, `hero-board.tsx`, `led-ticker.tsx`, `os-mode-row.tsx`, `wayfinding-cursor.tsx`, `hero-board-3d.tsx` (lazy chunk), `board-error-boundary.tsx`.
- `tests/board.test.ts`, `tests/data-claims.test.ts`, `tests/brand.test.ts`, `tests/flap-frames.test.ts`, `tests/board-capability.test.ts`.

Rewrite in place: `src/index.css`, `index.html` (fonts, pre-paint, CSP hash), `src/components/wordmark.tsx`, `intro.tsx`, `hero-section.tsx`, `navbar.tsx`, `projects-section.tsx`, `project-card.tsx`, `section-heading.tsx`, `experience-section.tsx`, `about-section.tsx`, `skills-section.tsx`, `work-with-me-section.tsx`, `contact-section.tsx`, `footer.tsx`, `local-time.tsx`, `desktop/DesktopOS.tsx`, `desktop/Taskbar.tsx`, `desktop/Window.tsx`, `mobile/MobileOS.tsx`, the five apps with hard-coded colours, `public/favicon.svg`, `public/logo.png`, `public/og-image.jpg`, `docs/brand/*`, `docs/brand.md`, `CLAUDE.md`.

Modify: `src/data/profile.ts`, `src/hooks/use-intro.ts`, `src/App.tsx`, `src/components/command-palette.tsx`, `vite.config.ts`, `src/vite-env.d.ts`, `package.json`.

## Files to delete (owner approves with this plan)

- `src/components/rise-text.tsx`: the Blueprint word rise; the new h1 develops in place.
- `src/components/sheet.ts`: the Blueprint sheet frame class.
- `src/components/os-mode-tile.tsx`: replaced by `os-mode-row.tsx`.

## Content for the owner to approve with this plan

These restate what `profile.ts` already says in prose (spec, "Statuses"):

- ShelfStock `tests: [{ count: 262, label: "API tests", ci: true }]`
- Nexus CRM `tests: [{ count: 469, label: "unit tests", ci: true }, { count: 45, label: "end-to-end tests", ci: true }]`
- research-engine `tests: [{ count: 504, label: "tests, no network", ci: false }]`
- Kitchen Line `demoPassword: "jer2x-kls"` (its outcome already states the password)
- `availability: { headline: "Available now", detail: "for contract work and full-time developer roles" }` (the hero's current wording)
- Section board titles: DEPARTURES over "Selected work", ARRIVALS over "Experience", LOUNGE over "About", INFORMATION over the contact heading.
- Destination names, derived from the titles (the spec's example said "KITCHEN LINE"; the title gives "KITCHEN LINE SUPPLY"): SHELFSTOCK, NEXUS CRM, KITCHEN LINE SUPPLY, RESEARCH-ENGINE, PULSE, CONTEXT-AWARE EDGE SECURITY FRAMEWORK, BRIDGE DEGRADATION AGENT-BASED MODEL, AMBOT.
- Ticker lines with today's data: "JR-00 OS MODE NOW BOARDING AT GATE 0"; "SHELFSTOCK: 262 API TESTS, RUN IN CI"; "NEXUS CRM: 469 UNIT TESTS AND 45 END-TO-END TESTS, RUN IN CI"; "RESEARCH-ENGINE: 504 TESTS, NO NETWORK"; "SHELFSTOCK: LIVE ON VERCEL"; "NEXUS CRM: LIVE ON VERCEL"; "KITCHEN LINE SUPPLY: LIVE ON SHOPIFY, PASSWORD-GATED"; "PULSE: LIVE ON VERCEL"; "LOCAL TIME IN CEBU 13:22 (UTC+8)"; "BOARD UPDATED IN 664 MS" (live values).

---

### Task 0: Pre-flight

**Files:** none.

- [ ] **Step 1: Confirm the owner's rollback commit**

Run: `git status --short | wc -l` and `git log -1 --format=%ci`
Expected: `0` changed paths and a commit dated 2026-12-13 or later. If not, stop and ask the owner to commit (spec, Constraints).

- [ ] **Step 2: Record the baselines**

Run: `npm run build`
Expected: passes; write the `dist/assets/index-*.js` size and gzip size into the Task 15 report (99.66 kB gzipped expected). The LCP baseline is 1316 ms (spec, Performance).

---

## Slice 1: tokens, type, logo and the static board

### Task 1: Board data module and the test runner

**Files:**
- Create: `src/data/board.ts`, `tests/board.test.ts`, `tests/data-claims.test.ts`, `tests/brand.test.ts`
- Modify: `src/data/profile.ts` (the fields under "Content for the owner"), `src/components/local-time.tsx` (use `cebuTime`), `package.json` (script)

**Interfaces:**
- Produces (all from `src/data/board.ts`, which has only `import type` lines):
  ```ts
  export type TestCount = { count: number; label: string; ci: boolean };
  export type BoardProject = {
    title: string; period: string; category: string; tier: string;
    demo?: string; github?: string; tests?: readonly TestCount[]; demoPassword?: string;
  };
  export type Status = "LIVE" | "RESEARCH" | "SOURCE" | "BUILT";
  export type LinkLabel = "DEMO" | "SOURCE" | "";
  export type BoardRow = {
    flight: string; date: string; destination: string;
    tests: string; testsSpoken: string; link: LinkLabel; status: Status;
  };
  export const OS_ROW: { flight: "JR-00"; destination: "OS MODE"; gate: "GATE 0"; status: "BOARDING" };
  export function boardStatus(p: BoardProject): Status;
  export function boardLink(p: BoardProject): LinkLabel;
  export function boardDate(period: string): string;
  export function flightCode(index: number): string;
  export function destination(title: string): string;
  export function testsCell(tests?: readonly TestCount[]): string;
  export function testsSpoken(tests?: readonly TestCount[]): string;
  export function demoHost(url: string): string;
  export function arrivalStatus(period: string): "AT GATE" | "";
  export function cebuTime(date: Date): string;
  export function boardRows(projects: readonly BoardProject[]): BoardRow[];
  export function announcements(
    projects: readonly BoardProject[],
    extra: { cebuTime: string; loadMs: number | null },
  ): string[];
  ```
- `profile.projects` must stay assignable to `readonly BoardProject[]` (it is `as const`; extra fields are fine).

- [ ] **Step 1: Add the test script**

In `package.json` scripts: `"test": "node --test \"tests/*.test.ts\""`. Node 22.23 strips types by default; tests import source with the `.ts` extension.

- [ ] **Step 2: Write the failing tests** in `tests/board.test.ts`

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  announcements, arrivalStatus, boardDate, boardLink, boardRows, boardStatus,
  cebuTime, demoHost, destination, flightCode, testsCell, testsSpoken,
} from "../src/data/board.ts";

const shelf = { title: "ShelfStock", period: "July – August 2026", category: "Web", tier: "feature",
  demo: "https://shelfstock-jer2x.vercel.app", github: "https://github.com/jasrulete/Shelfstock",
  tests: [{ count: 262, label: "API tests", ci: true }] };
const nexus = { title: "Nexus CRM", period: "July 2026 – Present", category: "Web", tier: "tile",
  demo: "https://nexus-crm-jer2x.vercel.app", github: "https://github.com/jasrulete/Nexus-CRM",
  tests: [{ count: 469, label: "unit tests", ci: true }, { count: 45, label: "end-to-end tests", ci: true }] };
const kitchen = { title: "Kitchen Line Supply (Shopify Theme)", period: "August 2026", category: "Web",
  tier: "tile", demo: "https://kitchen-line-supply.myshopify.com", demoPassword: "jer2x-kls",
  github: "https://github.com/jasrulete/shopify-kitchen-line-theme" };
const engine = { title: "research-engine", period: "October 2026", category: "Software", tier: "list",
  tests: [{ count: 504, label: "tests, no network", ci: false }] };
const thesis = { title: "Context-Aware Edge Security Framework", period: "June 2026", category: "Research", tier: "list" };
const ambot = { title: "AmBot (Trading Strategy Research)", period: "July 2026", category: "Research",
  tier: "list", github: "https://github.com/jasrulete/trading-research" };
const tool = { title: "Tool", period: "May 2026", category: "Web", tier: "list", github: "https://github.com/x/y" };
const odd = { title: "Odd", period: "June 2026", category: "Web", tier: "list", demo: "https://example.org" };

test("status: first match of LIVE, RESEARCH, SOURCE, BUILT", () => {
  assert.equal(boardStatus(shelf), "LIVE");
  assert.equal(boardStatus(thesis), "RESEARCH");
  assert.equal(boardStatus(ambot), "RESEARCH");
  assert.equal(boardStatus(tool), "SOURCE");
  assert.equal(boardStatus(engine), "BUILT");
});
test("link: DEMO, SOURCE or blank", () => {
  assert.equal(boardLink(shelf), "DEMO");
  assert.equal(boardLink(ambot), "SOURCE");
  assert.equal(boardLink(engine), "");
});
test("date: start month and two-digit year", () => {
  assert.equal(boardDate("July – August 2026"), "JUL 26");
  assert.equal(boardDate("July 2026 – Present"), "JUL 26");
  assert.equal(boardDate("October 2026"), "OCT 26");
  assert.equal(boardDate("2022 – Present"), "2022");
  assert.equal(boardDate(""), "");
});
test("flight codes and destinations", () => {
  assert.equal(flightCode(0), "JR-00");
  assert.equal(flightCode(1), "JR-01");
  assert.equal(flightCode(12), "JR-12");
  assert.equal(destination("Kitchen Line Supply (Shopify Theme)"), "KITCHEN LINE SUPPLY");
  assert.equal(destination("research-engine"), "RESEARCH-ENGINE");
});
test("tests cells and their spoken form", () => {
  assert.equal(testsCell(shelf.tests), "262");
  assert.equal(testsCell(nexus.tests), "469 + 45");
  assert.equal(testsCell(undefined), "");
  assert.equal(testsSpoken(nexus.tests), "469 unit tests, 45 end-to-end tests");
  assert.equal(testsSpoken(engine.tests), "504 tests, no network");
});
test("demo hosts", () => {
  assert.equal(demoHost(shelf.demo), "VERCEL");
  assert.equal(demoHost(kitchen.demo), "SHOPIFY");
  assert.equal(demoHost("https://example.org"), "");
});
test("arrivals mark only a current role", () => {
  assert.equal(arrivalStatus("July 2026 – Present"), "AT GATE");
  assert.equal(arrivalStatus("June 2026 – August 2026"), "");
});
test("Cebu time is UTC+8, 24-hour", () => {
  assert.equal(cebuTime(new Date("2026-12-13T05:22:00Z")), "13:22");
});
test("rows number flights from JR-01 in data order", () => {
  assert.deepEqual(boardRows([shelf, engine]), [
    { flight: "JR-01", date: "JUL 26", destination: "SHELFSTOCK", tests: "262",
      testsSpoken: "262 API tests", link: "DEMO", status: "LIVE" },
    { flight: "JR-02", date: "OCT 26", destination: "RESEARCH-ENGINE", tests: "504",
      testsSpoken: "504 tests, no network", link: "", status: "BUILT" },
  ]);
});
test("announcements come only from the data", () => {
  assert.deepEqual(announcements([shelf, nexus, kitchen, engine, thesis], { cebuTime: "13:22", loadMs: 664 }), [
    "JR-00 OS MODE NOW BOARDING AT GATE 0",
    "SHELFSTOCK: 262 API TESTS, RUN IN CI",
    "NEXUS CRM: 469 UNIT TESTS AND 45 END-TO-END TESTS, RUN IN CI",
    "RESEARCH-ENGINE: 504 TESTS, NO NETWORK",
    "SHELFSTOCK: LIVE ON VERCEL",
    "NEXUS CRM: LIVE ON VERCEL",
    "KITCHEN LINE SUPPLY: LIVE ON SHOPIFY, PASSWORD-GATED",
    "LOCAL TIME IN CEBU 13:22 (UTC+8)",
    "BOARD UPDATED IN 664 MS",
  ]);
});
test("announcements: no load line before load, no host when unknown, never PASS", () => {
  const list = announcements([odd, shelf], { cebuTime: "09:05", loadMs: null });
  assert.ok(list.includes("ODD: LIVE"));
  assert.ok(!list.some((s) => s.startsWith("BOARD UPDATED")));
  assert.ok(list.every((s) => !/\bPASS(ED|ES|ING)?\b/.test(s)));
});
```

- [ ] **Step 3: Run them to see them fail**

Run: `npm test`
Expected: FAIL, cannot find module `src/data/board.ts`.

- [ ] **Step 4: Implement `src/data/board.ts`**

Rules the tests leave open: ", RUN IN CI" is appended only when every entry of a project has `ci: true`; test lines join entries with " AND "; a live line ends ", PASSWORD-GATED" when `demoPassword` is set; `cebuTime` uses `Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })`.

- [ ] **Step 5: Run the tests**

Run: `npm test`
Expected: PASS, 11 tests.

- [ ] **Step 6: Write the claims and CSP tests**

`tests/data-claims.test.ts` loads the real `profile.ts` through Vite (Node alone cannot: `profile.ts` reads `import.meta.env.BASE_URL`). Vite is already a dev dependency.

```ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type ViteDevServer } from "vite";
import { boardStatus, type BoardProject } from "../src/data/board.ts";

type Prose = BoardProject & { summary: string; description: string; outcome: string };
let vite: ViteDevServer;
let projects: Prose[];
before(async () => {
  vite = await createServer({ configFile: false, base: "/portfolio/", logLevel: "silent",
    server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
  projects = (await vite.ssrLoadModule("/src/data/profile.ts")).profile.projects;
});
after(() => vite.close());

test("statuses in data order", () => {
  assert.deepEqual(projects.map(boardStatus),
    ["LIVE", "LIVE", "LIVE", "BUILT", "LIVE", "RESEARCH", "RESEARCH", "RESEARCH"]);
});
test("every stated test count is already in that project's prose, and CI only where it says so", () => {
  for (const p of projects) for (const t of p.tests ?? []) {
    assert.ok(`${p.summary} ${p.description} ${p.outcome}`.includes(String(t.count)), `${p.title} ${t.count}`);
    assert.equal(t.ci, p.outcome.includes("GitHub Actions"), `${p.title} ci`);
  }
});
test("a demo password is the one the prose states", () => {
  for (const p of projects) if (p.demoPassword) assert.ok(p.outcome.includes(p.demoPassword), p.title);
});
```

`tests/brand.test.ts`:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

test("the CSP allows the pre-paint script by its exact hash", () => {
  const html = readFileSync("index.html", "utf8");
  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
  const hash = "sha256-" + createHash("sha256").update(script, "utf8").digest("base64");
  assert.ok(html.includes(`'${hash}'`), hash);
});
```

- [ ] **Step 7: Add the profile fields and use `cebuTime`**

Add the fields listed under "Content for the owner" to `profile.ts`. `local-time.tsx` keeps its minute tick and renders `cebuTime(now)` in place of its own formatter.

Run: `npm test`
Expected: PASS, 15 tests (the CSP test passes on today's `index.html` too).

- [ ] **Step 8: Verify**

Run: `npm run lint`, then `npm run build`
Expected: 0 errors (the one existing warning at `window-manager.tsx:284` may remain) and the build passes. Task 3 is the first place `profile.projects` reaches `boardRows`; if it fails to type-check there, widen `BoardProject`, never the profile data.

### Task 2: Tokens, fonts, pre-paint colour, CSP hash and the JR mark

**Files:**
- Modify: `src/index.css` (token blocks, lines 8-114), `index.html` (line 24 theme-color, line 57 pre-paint script, CSP meta and its comment, line 61 fonts), `src/App.tsx:106`
- Rewrite: `src/components/wordmark.tsx`

**Interfaces:**
- Produces the Tailwind colours `canvas`, `surface`, `line`, `edge`, `ink`, `muted`, `accent`, `accent-fill`, `on-accent`, `focus` (themed), and the fixed `board`, `board-ink`, `board-muted`, `board-line`, `board-edge`, `sign`, `led`; the fonts `font-sans` (Atkinson), `font-display` (Barlow Condensed), `font-mono` (system monospace, terminal only).
- Produces `export function JrMark({ size = 32, className }: { size?: number; className?: string }): JSX.Element` from `wordmark.tsx`: a yellow square, "JR" in Barlow Condensed 700 ink, `aria-hidden`; callers supply the accessible name. `Wordmark` and `JSquaredIcon` are removed and every caller (navbar, footer, DesktopOS, Taskbar, MobileOS) switches to `JrMark`.

- [ ] **Step 1: Rewrite the token values**

| Token | Light | Dark |
|---|---|---|
| canvas | `#F4F3EF` | `#0D0E10` |
| surface | `#FFFFFF` | `#141518` |
| line (decorative) | `#D9D7D0` | `#2A2C31` |
| edge (control borders, ≥3:1) | `#7A7C82` | `#6B6E75` |
| ink | `#111214` | `#F3EFE4` |
| muted (≥6.5:1) | `#55575C` | `#A8A59C` |
| accent (link text) | `#111214` | `#FFCC00` |
| accent-fill | `#FFCC00` | `#FFCC00` |
| on-accent | `#111214` | `#111214` |
| focus | `#111214` | `#FFCC00` |

Fixed (`@theme`, both themes): `board #141518`, `board-ink #F3EFE4`, `board-muted #A8A59C`, `board-line #2A2C31`, `board-edge #6B6E75`, `sign #FFCC00`, `led #FFB000`. `draft` and `sheet-*` are removed; Tasks 4-6 replace their uses (`border-draft` → `border-edge`, `bg-sheet` → `bg-board`, `text-sheet-ink` → `text-board-ink`, `text-sheet-muted` → `text-board-muted`, `border-sheet-line` → `border-board-line`). Light-theme links get `underline decoration-sign decoration-2`.

- [ ] **Step 2: Swap the fonts**

Font link href: `https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Barlow+Condensed:wght@500;700&display=swap`. `--font-display: 'Barlow Condensed', 'Arial Narrow', ui-sans-serif, sans-serif`. `--font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

- [ ] **Step 3: Change the pre-paint colour and recompute the CSP hash**

Replace `#0D2438` with `#0D0E10` in the theme-color meta, the pre-paint script and `App.tsx:106`. Then:

Run: `node -e "const s=require('fs').readFileSync('index.html','utf8');const m=s.match(/<script>([\s\S]*?)<\/script>/);console.log('sha256-'+require('crypto').createHash('sha256').update(m[1],'utf8').digest('base64'))"`
Expected: a new `sha256-…` value. Replace the old `sha256-N12RV/…` value in both the CSP meta and the comment above it, then `npm test` passes (the CSP test fails until the hash matches).

- [ ] **Step 4: Rewrite `wordmark.tsx` and switch its callers to `JrMark`.**

- [ ] **Step 5: Verify**

Run: `npm run lint`, `npm run build`, then open `preview_start {name: "dev"}` and load `/portfolio/`, `?view=desktop`, `?view=mobile`.
Expected: no console errors (a CSP violation for the pre-paint script would appear here); the body computes `font-family` starting `"Atkinson Hyperlegible Next"`; the dark-theme `html` background is `rgb(13, 14, 16)`. Pages may look half-restyled until Task 6; that is expected.

### Task 3: FlapRow and BoardTable (static)

**Files:**
- Create: `src/components/flap-row.tsx`, `src/components/board-table.tsx`
- Modify: `src/index.css` (a `FLAP CELLS` block)

**Interfaces:**
- Produces:
  ```ts
  // flap-row.tsx
  export function FlapRow(props: {
    text: string;            // final text, set in caps
    trigger?: "visible" | "none"; // Task 7 animates; ignored in this task
    introDelayMs?: number;   // Task 7; ignored in this task
    decorative?: boolean;    // true: the caller renders the real text
    className?: string;
  }): JSX.Element;
  // board-table.tsx
  export function BoardTable(props: { rows: readonly BoardRow[]; caption: string; osRow?: boolean }): JSX.Element;
  ```
- `FlapRow` renders `<span className="sr-only">{text}</span>` (unless `decorative`) and an `aria-hidden` span of `.flap-cell` spans grouped by word, so a long text wraps at spaces. A cell is board black with flap ink, Barlow Condensed 700, a 1 px `board-line` hairline across its middle, fixed width `0.72em`, and holds a `.flap-top` half that Task 7 rotates.
- `BoardTable` renders a real `<table>`: `<caption>` (sr-only), `<th scope="col">` DATE, FLIGHT, DESTINATION, TESTS, LINK, STATUS; each body row's DESTINATION cell holds an `<a href="#pass-{flight}">` to the matching pass in Departures; the TESTS cell's sr text is `testsSpoken`. With `osRow`, a last row from `OS_ROW` (GATE 0 in the LINK column). Below `sm`, only DESTINATION and STATUS show (`hidden sm:table-cell` on the rest).

- [ ] **Step 1: Write the FLAP CELLS CSS** (cell, hairline, `.flap-top`, word groups with `flex-wrap`, and a `[data-dimmed]` rule setting the text to `board-muted`).
- [ ] **Step 2: Implement `FlapRow`** as above, static.
- [ ] **Step 3: Implement `BoardTable`.**
- [ ] **Step 4: Mount a temporary check** of `<BoardTable rows={boardRows(profile.projects).slice(0, 4)} caption="Departures" osRow />` at the top of `Hero` (Task 4 replaces it).
- [ ] **Step 5: Verify lint and build pass.**
- [ ] **Step 6: Check narrow screens and screen-reader text (Review Focus 1 and 4)**

In the dev preview at 375×812: `document.documentElement.scrollWidth <= innerWidth` is `true`. Temporarily render a FlapRow with `"CONTEXT-AWARE EDGE SECURITY FRAMEWORK"` in a 343 px box and confirm it wraps onto two lines without overflowing. `read_page` on the table shows "ShelfStock" (or "SHELFSTOCK") once per row and no cell letters announced one by one.

### Task 4: Navbar and hero

**Files:**
- Rewrite: `src/components/navbar.tsx`, `src/components/hero-section.tsx`
- Create: `src/components/hero-board.tsx`, `src/components/led-ticker.tsx` (static in this task)

**Interfaces:**
- Consumes: `FlapRow`, `BoardTable`, `boardRows`, `OS_ROW`, `announcements`, `cebuTime`, `JrMark`, `profile.availability`.
- Produces: `export default function Hero({ allow3d = true }: { allow3d?: boolean }): JSX.Element` (Task 8's intro layer passes `false`); `export function HeroBoard({ allow3d }: { allow3d: boolean }): JSX.Element`, holding the two big rows in a `data-board-strip` container that Task 12 overlays; `export function LedTicker(): JSX.Element`.

- [ ] **Step 1: Navbar.** Board-black bar (`bg-board text-board-ink`) in both themes, `JrMark` linking to `#home` with the label "Jeric Rulete, home"; links Work, Experience, About, Contact, each followed by a yellow gate code D1 to D4 (a decorative `FlapRow` with `introDelayMs={600}`, so the accessible name stays the plain label and the intro's nav beat has something to flip); an "OS MODE, GATE 0" sign button (yellow field, ink text) calling `onOpenOs`; Résumé; ⌘K; theme toggle. The mobile menu keeps its current behaviour.
- [ ] **Step 2: HeroBoard.** Big rows "NOW BOARDING" / "JERIC RULETE" (FlapRow, sr text read as "Now boarding: Jeric Rulete"), the Cebu clock as a FlapRow of `cebuTime(now)` updated each minute, then `BoardTable` with the first four rows and the OS row. On phones the big rows fit 12 cells in 375 px and the clock moves under them.
- [ ] **Step 3: Hero layout.** Board in the left two-thirds; to its right the `h1` "I build full-stack web apps, and I write the tests that keep them working." (DOM text, never a FlapRow), the lede, the availability line from `profile.availability` with `LocalTime`, and the photo on an ID-card panel (above the text on phones). Across the bottom a yellow sign band with "→ See departures" (`href="#projects"`, `data-cursor="OPEN →"`) and "↓ Résumé (PDF)" (`data-cursor="PDF ↓"`), and `LedTicker` under it showing its first announcement statically. Remove the `draft()` wrappers and `RiseText`.
- [ ] **Step 4: Verify lint and build pass.**
- [ ] **Step 5: Check the first viewport**

In the dev preview at 1366×768 with `localStorage.setItem("portfolio-intro-seen","1")`, reload, then evaluate `["#home h1", "#home a[href='#projects']", "#home table"].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })`.
Expected: `[true, true, true]` (the second selector is the sign band's "→ See departures", not the navbar's Work link), and the `#home table` cell holding "262" has a rect inside the viewport. Screenshot for the Task 15 report.

### Task 5: Departures, Arrivals and the rest of the classic page

**Files:**
- Rewrite: `src/components/project-card.tsx`, `projects-section.tsx`, `section-heading.tsx`, `experience-section.tsx`, `about-section.tsx`, `skills-section.tsx`, `work-with-me-section.tsx`, `contact-section.tsx`, `footer.tsx`
- Create: `src/components/os-mode-row.tsx`
- Modify: `src/index.css` (remove THE DRAWING, THE SHEET STACK, THE INTRO, drafted frames, `row-band`, trace keyframes), `src/App.tsx` (remove the `data-drawn` effect, lines 126-138, and `IntroLog`), `src/components/intro.tsx` (remove `IntroLog`), `vite.config.ts` and `src/vite-env.d.ts` (`__BUILD_DATE__`)
- Delete (after approval): `rise-text.tsx`, `sheet.ts`, `os-mode-tile.tsx`

**Interfaces:**
- Produces:
  ```ts
  // section-heading.tsx
  export default function SectionHeading(props: { title: string; board?: string; className?: string }): JSX.Element;
  // project-card.tsx (Project type export stays)
  export function DepartureRow(props: { project: Project; row: BoardRow; dimmed: boolean }): JSX.Element;
  // os-mode-row.tsx
  export function OsModeRow(props: { onOpen: (preview?: HTMLElement | null) => void }): JSX.Element;
  ```
- `SectionHeading` renders the `board` word as a decorative `FlapRow` over the real `<h2>{title}</h2>`. Board words: DEPARTURES, ARRIVALS, LOUNGE, INFORMATION.
- `DepartureRow` is `<details id="pass-{flight}" open={project.tier !== "list"}>` (the `open` prop never changes after mount). Its `<summary>` (`data-cursor="OPEN →"`) shows DATE, FLIGHT, TESTS, LINK and STATUS as FlapRows and DESTINATION as plain wrapping Barlow caps, then the one-line `summary` at rest. The summary contains no links. The boarding pass holds the screenshot (from the existing `projectImages`), facts on a perforated stub, the case study and the demo and source links (`data-cursor="DEMO ↗"` / `"SOURCE ↗"`); Kitchen Line's demo link has the note "Password: jer2x-kls" beside it. ShelfStock's `CALLOUTS` render as numbered yellow markers on its screenshot in place of leader lines.
- `ChevronIcon` stays exported if `experience-section.tsx` still uses it.

- [ ] **Step 1: SectionHeading with the board word.**
- [ ] **Step 2: DepartureRow** as above.
- [ ] **Step 3: projects-section.** One `<ol>` of every project in `profile.ts` order, with a visual column header (`aria-hidden`), then `OsModeRow` when `onOpenOs` is given. The skill filter no longer removes rows: a row whose tags miss the active skill gets `dimmed` (`data-dimmed`, status text `""`) and stays in the DOM, openable, open if it was open. The OS row is never dimmed. Remove the sheet-stack `toggle` effect and `STACK_QUERY`. Keep the clear-filter control.
- [ ] **Step 4: OsModeRow.** The row JR-00 OS MODE, GATE 0, BOARDING with an "Open OS mode" sign button and a small static concourse-board preview element passed to `onOpen(preview)`, so the `os-sheet` view transition still grows it into the OS. The button copy keeps the current tile's desktop and phone wording.
- [ ] **Step 5: Arrivals, Lounge, Work with me, Information, footer.** Arrivals: one row per non-compact role (period, role, company, `arrivalStatus`), highlights visible under each row; compact entries stay under "Also" with no status (so only the contract role reads AT GATE), then Education. Lounge: the bio, then `StackBlock` chips as luggage tags (chip behaviour unchanged). Work with me: the existing prose on an information sign. Information: the form as a check-in kiosk with a yellow "SEND →" sign button (`data-cursor="SEND →"`); Web3Forms and hCaptcha untouched. Footer: a board strip reading `UPDATED 13 DEC 2026` from `__BUILD_DATE__` (define it in `vite.config.ts` as the build day's ISO date, declare it in `vite-env.d.ts`), the links and the OS mode link.
- [ ] **Step 6: Remove the retired CSS, the old intro's CSS and `IntroLog`, and the `data-drawn` effect; delete the three approved files.** `use-intro.ts` keeps running, so until Task 8 a first visit shows the finished page and the Skip sign for 2.2 s; that is expected mid-build.

Run: `grep -rnE "data-draw|data-draft|drafted|row-band|RiseText|IntroLog|SHEET\b|OsModeTile|sheet-stack" src`
Expected: no matches.

- [ ] **Step 7: Verify**

Run: `npm run lint`, `npm run build`.
In the dev preview: `document.querySelectorAll("#projects details").length === 8`; with nothing clicked, the eight one-line summaries are visible (each `getBoundingClientRect().height > 0`); `[...document.querySelectorAll("#projects details")].map(d => d.open)` is `[true, true, true, false, false, false, false, false]`; `document.querySelectorAll("#projects summary a, #projects summary button").length === 0`. Click the "Next.js" chip in Lounge: eight rows remain, the non-matching ones carry `data-dimmed`, an open dimmed row stays open, and its text computes to `rgb(168, 165, 156)`.

### Task 6: Desktop concourse, phone and apps

**Files:**
- Rewrite: `src/components/desktop/DesktopOS.tsx`, `Taskbar.tsx`, `src/components/mobile/MobileOS.tsx`
- Modify: `src/components/desktop/Window.tsx` (title strip and colours only; its Web Animations stay), `desktop/apps/CameraApp.tsx`, `GestureApp.tsx`, `SnakeApp.tsx`, `MinesweeperApp.tsx`, `TerminalApp.tsx`, `app-loading-fallback.tsx`, `src/components/mode-loading-fallback.tsx`, `src/index.css` (OS blocks: `on-sheet`, `trace-frame`, `assemble`)

**Interfaces:**
- Consumes: `JrMark`, `FlapRow`, `boardRows`.
- `data-os-root` stays on the OS root (App.tsx waits for it).

- [ ] **Step 1: Desktop.** Wallpaper: a static, `aria-hidden` departures board of `boardRows(profile.projects)` on `bg-board`. Icons: pictogram signs (black square, white lucide pictogram, Barlow label under it), entering with a short stagger (opacity and a 4 px rise; none under reduced motion). Remove the Blueprint title block.
- [ ] **Step 2: Windows.** Black signage panels; the title strip shows the title as a decorative FlapRow (the window keeps `aria-label`). Open, close, minimize and restore animations are unchanged.
- [ ] **Step 3: Taskbar.** A departures strip: `JrMark`, one cell per open window, the front window's cell on a yellow strip, and a FlapRow clock showing what it shows today, the visitor's local time (`Taskbar.tsx:88`).
- [ ] **Step 4: Phone.** An airline-app home screen: signage tiles for `OS_APPS`, the dock, `JrMark`; its status-bar clock keeps the visitor's local time (`MobileOS.tsx:80`), drawn in flap cells. The `os-app` transition stays.
- [ ] **Step 5: Apps.** Replace every hard-coded Blueprint colour with the new tokens or hex values (canvas drawing in Snake, overlays in Camera and Gestures). Behaviour, the MediaPipe CDN pin and the Camera track release do not change. `font-mono` stays only in TerminalApp.
- [ ] **Step 6: Sweep the old brand, as a test**

Add to `tests/brand.test.ts` (Task 13 adds `public/favicon.svg` to the list):

```ts
import { readdirSync } from "node:fs";

test("no Blueprint colour, font or token is left", () => {
  const files = ["index.html", ...readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => `src/${f}`)];
  const old = /0D2438|122C43|EAF1F7|FFB547|A2B7CA|6F95B8|5B7895|0F263B|9A5B00|1E1404|D6E0E9|F5F8FA|21405C|13_36_56|255_181_71|IBM Plex|-draft\b|sheet-(ink|muted|line)|bg-sheet/i;
  assert.deepEqual(files.filter((f) => old.test(readFileSync(f, "utf8"))), []);
});
```

Run: `npm test`
Expected: PASS, 16 tests.

- [ ] **Step 7: Slice 1 check**

Run: `npm run lint`, `npm test`, `npm run build`, then `preview_start {name: "preview"}`.
In the preview build under `/portfolio/`: classic, `?view=desktop` and `?view=mobile` render the new world in both themes with no console errors and no 4xx in `read_network_requests`. Open Projects and Camera windows on the desktop; close Camera and confirm the camera light turns off (track release). Screenshot each view.

- [ ] **Step 8: Checkpoint.** Report slice 1 with screenshots and stop for the owner's commit.

---

## Slice 2: the flap cycle, the intro and the ticker

### Task 7: The flap cycle

**Files:**
- Create: `src/components/flap-frames.ts`, `tests/flap-frames.test.ts`
- Modify: `src/components/flap-row.tsx`, `src/hooks/use-intro.ts` (context and beat hook), `src/App.tsx` (provider)

**Interfaces:**
- Produces:
  ```ts
  // flap-frames.ts
  export const WHEEL = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-.,+→↗↓";
  export const CYCLE = 5;      // glyphs shown before a letter lands
  export const STAGGER = 1;    // frames between neighbouring cells starting
  export const FRAME_MS = 40;
  export function flapFrames(from: string, to: string): string[];
  // use-intro.ts
  export const INTRO_BEATS: { modules: 0; nav: 600; develop: 900; rows: 1100; tests: 1450; status: 1550; osRow: 1800; end: 2200 };
  export const IntroContext: React.Context<{ phase: IntroPhase; startedAt: number }>;
  export function useIntroBeat(atMs?: number): "waiting" | "play" | "done";
  ```
- `INTRO_MS` becomes `INTRO_BEATS.end`, and every beat in Task 8 (JS and CSS) reads from `INTRO_BEATS`, so the timings live in one place.
- `useIntro` also returns `startedAt` (the `performance.now()` when the phase became `"playing"`). `useIntroBeat`: `"done"` when no intro is playing or `atMs` is undefined; `"waiting"` while playing and before `atMs`; `"play"` once the intro reaches `atMs`.

- [ ] **Step 1: Write the failing tests** in `tests/flap-frames.test.ts`

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { flapFrames } from "../src/components/flap-frames.ts";

const settleFrame = (frames: string[], i: number) => {
  let k = frames.length - 1;
  while (k > 0 && frames[k - 1][i] === frames.at(-1)![i]) k--;
  return k;
};

test("ends on the target, padded to the longer string", () => {
  assert.equal(flapFrames("", "AB").at(-1), "AB");
  assert.equal(flapFrames("ABCD", "AB").at(-1), "AB  ");
});
test("an unchanged string is one frame", () => {
  assert.deepEqual(flapFrames("LIVE", "LIVE"), ["LIVE"]);
});
test("unchanged cells never move", () => {
  for (const f of flapFrames("AX", "AY")) assert.equal(f[0], "A");
});
test("a letter shows the CYCLE glyphs before it on the wheel, then lands", () => {
  assert.deepEqual(flapFrames(" ", "G").map((f) => f[0]), [" ", "B", "C", "D", "E", "F", "G"]);
});
test("cells settle left to right", () => {
  const frames = flapFrames("    ", "WXYZ");
  assert.deepEqual([0, 1, 2, 3].map((i) => settleFrame(frames, i)), [6, 7, 8, 9]);
});
test("digits flip once, straight to their value", () => {
  const frames = flapFrames("   ", "262");
  for (let i = 0; i < 3; i++) {
    const changes = frames.filter((f, k) => k > 0 && f[i] !== frames[k - 1][i]).length;
    assert.equal(changes, 1);
  }
});
test("lowercase is set in caps; glyphs off the wheel land without cycling", () => {
  assert.equal(flapFrames("", "ab").at(-1), "AB");
  assert.deepEqual(flapFrames(" ", "é").map((f) => f[0]), [" ", "É"]);
});
```

- [ ] **Step 2: Run them to see them fail**

Run: `npm test`
Expected: FAIL, cannot find module `flap-frames.ts`.

- [ ] **Step 3: Implement `flapFrames`.** Frame 0 is `from`. Cell `i` starts at frame `i * STAGGER + 1`. A letter target on the wheel cycles through the `CYCLE` glyphs preceding it (wrapping) and lands at frame `i * STAGGER + CYCLE + 1`; any other target (digit, space, punctuation, glyph off the wheel) flips straight to its value at the cell's start frame. Equal cells never change.

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS, 23 tests in total.

- [ ] **Step 5: Animate `FlapRow`.** Play the frames in one `requestAnimationFrame` loop, picking frame `Math.floor(elapsed / FRAME_MS)`; during the intro, `elapsed` is `performance.now() - startedAt - introDelayMs`, so beats never drift and StrictMode's double effect lands on the same frame; each cell whose character changes gets a Web Animations flip on its `.flap-top` (`rotateX(-90deg)` to `0`, 120 ms). Triggers: `trigger="visible"` plays once on first intersection (IntersectionObserver with `root: null`, which also works inside OS windows); a later `text` change plays from the old text to the new; with `introDelayMs`, `useIntroBeat` decides: `"waiting"` shows blank cells, `"play"` cycles from blank, `"done"` shows the final text with no cycle. Cancel the running cycle and land on the final text on unmount, when the intro is skipped, and when `usePrefersReducedMotion()` turns true. Under reduced motion, always show the final text.
- [ ] **Step 6: Provide `IntroContext`** from `App.tsx` with the value from `useIntro`.
- [ ] **Step 7: Use it.** Section board words, departure rows and arrival rows use `trigger="visible"`; status cells flip when the skill filter changes them; the hero clock flips once per minute; window title strips play once when the window opens.
- [ ] **Step 8: Verify lint and build pass.**
- [ ] **Step 9: Check in the dev preview (Review Focus 4)**

Scroll to Departures: the board word cycles once and lands on DEPARTURES; scrolling away and back does not replay it. Click a skill chip: dimmed rows' status cells flip to blank. `read_page` on a departure row announces each value once. Under React StrictMode (dev), every row lands on its final text. (Reduced motion is checked once, for every slice, in Task 15.)

### Task 8: The intro, rebuilt

**Files:**
- Rewrite: `src/components/intro.tsx`
- Modify: `src/hooks/use-intro.ts`, `src/App.tsx`, `src/index.css` (THE INTRO block, lines ~538-731)

**Interfaces:**
- Consumes: `IntroContext`, `useIntroBeat`, `FlapRow`'s `introDelayMs`, `Hero({ allow3d })`.
- Produces: `export function IntroSkip({ onSkip }: { onSkip: () => void }): JSX.Element` (a yellow "SKIP →" sign) and `export function IntroLayer({ leaving, darkMode }: { leaving: boolean; darkMode: boolean }): JSX.Element`. `IntroLog` is removed; its load-time reading moves into `LedTicker` (Task 9).

- [ ] **Step 1: Classic phases.** The classic wrapper gets `intro` while the phase is `"playing"` or `"leaving"`, and `intro-leaving` during `"leaving"`. The natural end goes `"playing"` (2200 ms) → `"leaving"` (`LEAVE_MS` 360) → `"off"`; Skip and any input go straight to `"off"`, so nothing animates after a skip. The other `use-intro.ts` rules do not change.
- [ ] **Step 2: Beats.** CSS under `.intro`: at 0 ms blank flap modules slide into the layout tilted in CSS 3D (`perspective` on the hero, `rotateX` on the board); at 900 ms the h1, lede and ID card develop in place (opacity only, so LCP is not held back); during `.intro-leaving` the board pulls back from the tilt and the sign band rises. JS beats via `introDelayMs`, all from `INTRO_BEATS`: nav and big rows and clock `nav` (600), departure rows (date, flight, destination, link) `rows` (1100), TESTS cells show "TESTING" from `rows` and flip to the count at `tests` (`useIntroBeat(INTRO_BEATS.tests)` picks the text), status cells `status` (1550), the OS row `osRow` (1800). The CSS develop delay comes from the same constant through an inline `--beat-develop` custom property.
- [ ] **Step 3: IntroLayer over the OS** renders `<Navbar />` and `<Hero allow3d={false} />`, inert and `aria-hidden`, and fades out on `leaving` as today.
- [ ] **Step 4: Verify lint and build pass.**
- [ ] **Step 5: Check the brief's intro rules in the preview build**

Clear `portfolio-intro-seen` and reload: the intro plays, the headline is visible by about 1 s, and the board lands with "262" in the TESTS column. Replay intro from the palette and press Esc at about 1 s: on the next frame `.intro` is gone and every cell shows its final text (`document.querySelector("#home table").innerText` contains "LIVE"), and a MutationObserver on the board (`#home [data-board-strip]` and `#home table`, not the ticker) counts 0 changes over the following 500 ms. Reload: no intro. Load `?view=desktop` with the flag cleared: the board assembles on the layer and fades to the desktop, with no console errors. Load `/portfolio/#contact` with the flag cleared: no intro.

### Task 9: The LED ticker

**Files:**
- Modify: `src/components/led-ticker.tsx`

**Interfaces:**
- Consumes: `announcements`, `cebuTime`, `profile.projects`, `FlapRow`.

- [ ] **Step 1: Cycle.** One announcement at a time in LED amber dot-matrix cells, each flapping in and holding 4000 ms, recomputing the list at each advance so the Cebu time is current. `loadMs` comes from `performance.getEntriesByType("navigation")[0].loadEventEnd`, rounded, read after the `load` event (null before).
- [ ] **Step 2: Pause.** A pause button (`aria-pressed`, label "Pause announcements"); hovering the ticker or focusing inside it also pauses.
- [ ] **Step 3: Accessibility.** No `aria-live`. The moving line is `aria-hidden`; an sr-only `<ul>` lists every announcement. Under reduced motion the line is replaced by the visible static list and nothing advances.
- [ ] **Step 4: Verify lint and build pass.**
- [ ] **Step 5: Check in the dev preview**

After 9 s the visible announcement has changed twice; after clicking pause it holds for 10 s; `document.querySelector("[aria-live]")` inside the ticker is `null`; the sr-only list holds every line from `announcements(...)`; no line matches `/\bPASS(ED|ES|ING)?\b/`.

- [ ] **Step 6: Slice 2 check and checkpoint.** Lint, test, build, the preview-build checks of Task 6 Step 7 again, then report and stop for the owner's commit.

---

## Slice 3: Lenis and the cursor (classic page only)

### Task 10: Smooth scroll

**Files:**
- Create: `src/smooth-scroll.ts`
- Modify: `package.json` (`lenis`), `src/App.tsx`, `src/components/command-palette.tsx` (line 105 jump, line ~320 list), `src/components/board-table.tsx` (row links), `src/index.css` (`html { scroll-behavior: smooth }`)

**Interfaces:**
- Produces:
  ```ts
  export function startSmoothScroll(): () => void; // creates the one Lenis instance; returns destroy
  export function scrollToTarget(
    target: string | HTMLElement | number,
    opts?: { immediate?: boolean },
  ): void;            // Lenis when running (with `force: true`, so a stopped instance still moves), else native scrolling
  export function pauseSmoothScroll(paused: boolean): void;
  ```

- [ ] **Step 1: Install**

Run: `npm view lenis scripts --json`
Expected: no `preinstall`, `install` or `postinstall` (CI uses `--ignore-scripts`). Then `npm install lenis`.

- [ ] **Step 2: Implement `smooth-scroll.ts`.** Before writing, read Lenis's current docs through Context7 for the option and method names. Options: `autoRaf: true`, `lerp: 0.12`, `anchors: true` with no offset, touch left native. The navbar clearance lives in CSS only, `section[id], details[id^="pass-"] { scroll-margin-top: 4.5rem }` (72 px), which native scrolling, deep links, back and forward, and Lenis's `scrollTo` all honour (Lenis already subtracts `scroll-margin-top`, so any extra offset would double-count). Do not import `lenis.css`; add `[data-lenis-prevent] { overscroll-behavior: contain }` to `index.css`. Scroll to the hash target after start when the page opened at a `#section`. A stopped Lenis cancels wheel events unless the target sits inside `data-lenis-prevent`, and its `scrollTo` does nothing unless forced.
- [ ] **Step 3: Wire it.** `App.tsx` starts it in an effect when `mode === "classic" && !reducedMotion && intro.phase === "off"` and destroys it otherwise (OS views never have it). `pauseSmoothScroll(paletteOpen)`. `replayIntro` uses `scrollToTarget(0, { immediate: true })`; the palette's section jump uses `scrollToTarget(el)`; the palette's listbox (`command-palette.tsx`, `role="listbox"`) gets `data-lenis-prevent`. A hero-table row link opens its pass (`details.open = true`) before `scrollToTarget` moves to it. The skip link (`#main-content`) goes through the anchors option like any hash link. `html { scroll-behavior: smooth }` applies only when Lenis is not running (`html:not(.lenis)`).
- [ ] **Step 4: Verify lint and build pass;** main chunk still ≤ 130 kB gzipped.
- [ ] **Step 5: Check basic paths.** Wheel scrolling is smooth; Page Down, Space and arrow keys scroll; tabbing to a link below the fold brings it into view; opening a boarding pass (`<details>`) lengthens the page and scrolling reaches the new bottom; with the palette open and filtered to a long list, the wheel scrolls the list while the page stays still; "Go to Contact" leaves `#contact` at the top within 2 s; clicking the NEXUS CRM row in the hero table lands on its pass, open.
- [ ] **Step 6: Check hash links and history (Review Focus 5).** Click Contact in the navbar, load `/portfolio/#experience` fresh, then press back: each time the target section's `getBoundingClientRect().top` is between 64 and 80 px. Click a hero-table row: its pass's top is at least 64 px. The same two checks without Lenis run in Task 15's reduced-motion pass. From the classic page, click "OS MODE, GATE 0": `document.documentElement.classList.contains("lenis")` is `false` and the wheel scrolls an open window's body. Exit back to classic: `html.lenis` is back.

### Task 11: The wayfinding cursor

**Files:**
- Create: `src/components/wayfinding-cursor.tsx`
- Modify: `src/App.tsx`, `src/index.css` (a `CURSOR` block)

**Interfaces:**
- Produces `export function WayfindingCursor({ enabled }: { enabled: boolean }): JSX.Element | null`. `App.tsx` renders it in the classic view with `enabled={intro.phase === "off" && !reducedMotion}`.

- [ ] **Step 1: Implement.** Active only when `matchMedia("(hover: hover) and (pointer: fine)")` matches. Hidden until the first `pointermove`; `pointer-events: none`; position by `transform` in `requestAnimationFrame`. A yellow arrow; over the closest `[data-cursor]` it grows into a yellow sign with that label in Barlow caps. While visible, `html.wf-cursor` hides the native cursor except on `input, textarea, select, [contenteditable], iframe`; over those, and when the pointer enters an iframe (the hCaptcha frame) or leaves the window, the custom cursor hides and `wf-cursor` is removed. If the frame callback throws, remove `wf-cursor` and stop rendering.
- [ ] **Step 2: Verify lint and build pass.**
- [ ] **Step 3: Check in the dev preview.** Hover "→ See departures": the sign reads "OPEN →"; hover a demo link in an open pass: "DEMO ↗"; hover the message field: the native text cursor shows and the custom one is hidden; Tab focus rings are fully visible. With the custom cursor visible on the classic page, click "OS MODE, GATE 0": `html.wf-cursor` is gone, no cursor element exists, and `getComputedStyle(document.body).cursor` is not `none`. Exit back to classic and move the pointer: the custom cursor returns. At 375 px with touch emulation, no cursor element exists.
- [ ] **Step 4: Slice 3 check and checkpoint.** Lint, test, build, preview-build pass of the Task 6 Step 7 checks, report, stop for the owner's commit.

---

## Slice 4: the WebGL board

### Task 12: The WebGL board

**Files:**
- Create: `src/chunk.ts`, `src/board-capability.ts`, `tests/board-capability.test.ts`, `src/components/hero-board-3d.tsx`, `src/components/board-error-boundary.tsx`
- Modify: `package.json`, `src/App.tsx` (import `chunk` from `./chunk`), `src/components/hero-board.tsx`

**Interfaces:**
- Produces:
  ```ts
  // chunk.ts: moved verbatim from App.tsx
  export function chunk<M>(load: () => Promise<M>): { preload: () => Promise<M>; forLazy: () => Promise<M> };
  // board-capability.ts
  export const BOARD_MIN_WIDTH = 768;
  export type BoardEnv = { width: number; finePointer: boolean; saveData: boolean; reducedMotion: boolean; webgl2: boolean; forcedOff: boolean };
  export function wantsWebglBoard(env: BoardEnv): boolean;
  export function readBoardEnv(): BoardEnv; // browser only; forcedOff from `?board=dom`; probes getContext("webgl2") (skipped when forcedOff) and releases it with WEBGL_lose_context
  // hero-board-3d.tsx (default export, lazy)
  export default function HeroBoard3D(props: { lines: readonly [string, string]; clock: string; onReady: () => void }): JSX.Element;
  ```

- [ ] **Step 1: Write the failing tests** in `tests/board-capability.test.ts`

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { wantsWebglBoard } from "../src/board-capability.ts";

const ok = { width: 1366, finePointer: true, saveData: false, reducedMotion: false, webgl2: true, forcedOff: false };

test("a wide, fine-pointer, WebGL2 visitor gets the board", () => {
  assert.equal(wantsWebglBoard(ok), true);
  assert.equal(wantsWebglBoard({ ...ok, width: 768 }), true);
});
test("everyone else keeps the DOM board", () => {
  assert.equal(wantsWebglBoard({ ...ok, width: 767 }), false);
  assert.equal(wantsWebglBoard({ ...ok, finePointer: false }), false);
  assert.equal(wantsWebglBoard({ ...ok, saveData: true }), false);
  assert.equal(wantsWebglBoard({ ...ok, reducedMotion: true }), false);
  assert.equal(wantsWebglBoard({ ...ok, webgl2: false }), false);
  assert.equal(wantsWebglBoard({ ...ok, forcedOff: true }), false);
});
```

- [ ] **Step 2: Run them to see them fail.** `npm test`: FAIL, module not found.
- [ ] **Step 3: Implement `board-capability.ts`;** `readBoardEnv` reads `(pointer: fine)`, `navigator.connection?.saveData`, reduced motion and the probe, uncached.
- [ ] **Step 4: Run the tests.** `npm test`: PASS, 25 tests in total.
- [ ] **Step 5: Install**

Run: `npm view three scripts --json`, `npm view @react-three/fiber@9 scripts --json`, `npm view @types/three scripts --json`
Expected: no install scripts. Then `npm install three @react-three/fiber@9` and `npm install -D @types/three@<three's minor>`. Confirm `@react-three/fiber`'s peer range admits the installed React (`>=19 <19.4`).

- [ ] **Step 6: Move `chunk()` into `src/chunk.ts`** and import it in `App.tsx`.
- [ ] **Step 7: Build the scene** in `hero-board-3d.tsx`. Read the current @react-three/fiber v9 docs through Context7 before writing. `<Canvas frameloop="demand" dpr={[1, 1.5]}>`, `aria-hidden`. Procedural only: instanced cell halves, a glyph atlas drawn into a `CanvasTexture` after `Promise.race([document.fonts.load('700 96px "Barlow Condensed"'), a 3000 ms timeout])` (falls back to the CSS stack). Flips use `flapFrames`. The ripple flips idle cells near the pointer; a point light follows the pointer; the board tilts back with `scrollY` over the hero's height. Call `invalidate()` on pointer move, scroll and while a flip runs; stop rendering when the canvas is off screen (IntersectionObserver). Dispose the texture and anything created outside JSX on unmount. Call `onReady` after the first frame.
- [ ] **Step 8: Integrate.** In `HeroBoard`, when `allow3d` and `wantsWebglBoard(readBoardEnv())` (read once on mount, after first paint, on `requestIdleCallback` with a `setTimeout` fallback), lazy-load the scene through a `chunk()` and render it in `BoardErrorBoundary` (a class component that renders nothing on error) over the `data-board-strip` rows. On `onReady`, and only when the intro phase is `"off"`, cross-fade the canvas in (300 ms) and hide the DOM strip's cells visually (`visibility: hidden`; their sr text stays). On `webglcontextlost` the canvas unmounts and the DOM cells become visible again (the boundary only catches render errors). Below 768 px the canvas container is `display: none` and the DOM cells show. No canvas under reduced motion, on phones, on `allow3d={false}`; if `usePrefersReducedMotion()` turns true while the page is open, the canvas unmounts. `?board=dom` stays in the URL (it is a check switch, not a mode).
- [ ] **Step 9: Check in the preview build (Review Focus 2 and 3)**

At 1366×768 (pane in front, intro flag set): a `canvas` appears in `#home`, the network log shows the scene chunk fetched after the first paint, and moving the pointer over the board ripples flaps. Resize to 375×812: the canvas is hidden, the DOM rows show, no console errors; back to 1366: the canvas returns. Context loss: run `document.querySelector("#home canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()`: within 1 s the DOM strip's cells compute `visibility: visible` and no console errors appear. On-demand rendering: pause the ticker, keep the pointer still, count `requestAnimationFrame` calls for 2 s by wrapping it: fewer than 5; scroll the hero off screen and move the pointer: still fewer than 5. Force WebGL off: load `/portfolio/?board=dom`: no canvas, the DOM board shows, no scene chunk in `read_network_requests`, no errors. Probe failure: run `HTMLCanvasElement.prototype.getContext = () => null`, open OS mode and return to classic: no canvas, no errors. Fonts: in a fresh tab, before load, the cells render in the fallback stack without blank cells; the atlas draws within 3 s.

- [ ] **Step 10: Bundle and LCP**

Run: `npm run build`
Expected: main chunk ≤ 130 kB gzipped; `grep -l WebGLRenderer dist/assets/*.js` lists exactly one file and it is not `index-*.js`. A first visit (flag cleared) to `?view=desktop` fetches no scene chunk. LCP measured as the spec's Performance section says stays near 1316 ms (report the number).

- [ ] **Step 11: Removability and checkpoint.** `git diff <slice-3 commit> --stat` (read-only) lists only `package.json`, `package-lock.json`, `src/chunk.ts`, `src/App.tsx` (the import), `src/board-capability.ts`, `tests/board-capability.test.ts`, `src/components/hero-board-3d.tsx`, `board-error-boundary.tsx` and `hero-board.tsx` (the slot). Report and stop for the owner's commit.

---

## Slice 5: assets and docs

### Task 13: Favicon, logo and share image

**Files:**
- Rewrite: `public/favicon.svg`, `docs/brand/logo-icon.svg`, `docs/brand/logo-icon-512.html`, `docs/brand/og-image.html`
- Re-render: `public/logo.png` (512×512), `public/og-image.jpg` (1200×630)

- [ ] **Step 1: Favicon.** The JR gate sign as outlined SVG paths (no font dependency): yellow `#FFCC00` square, ink `#111214` letters.
- [ ] **Step 2: Logo and share image sources.** `logo-icon-512.html` draws the mark at 512 px; `og-image.html` shows a board-black panel with NOW BOARDING / JERIC RULETE flap rows, the JR mark and the one-line offer, in the new fonts.
- [ ] **Step 3: Render** each HTML source in the browser pane at its exact size and save the screenshots over `public/logo.png` and `public/og-image.jpg`, as the previous render did.
- [ ] **Step 4: Verify.** Add `"public/favicon.svg"` to the sweep test's file list and run `npm test` (PASS); `grep -rnE "0D2438|FFB547|IBM Plex" docs/brand` finds nothing; in the preview build the new favicon shows, `/portfolio/og-image.jpg` returns 200, and loading each raster in an `Image` gives `naturalWidth × naturalHeight` of 512 × 512 (`logo.png`) and 1200 × 630 (`og-image.jpg`); `node -e "const f=require('fs');console.log(f.readFileSync('public/logo.png').subarray(0,4).toString('hex'),f.readFileSync('public/og-image.jpg').subarray(0,3).toString('hex'))"` prints `89504e47 ffd8ff` (a real PNG and a real JPEG).

### Task 14: Docs

**Files:**
- Rewrite: `docs/brand.md`
- Modify: `CLAUDE.md`, `docs/superpowers/specs/2026-12-13-departure-board-rebrand-design.md` (status line)

- [ ] **Step 1: `docs/brand.md`** describes the departure board world: palette and tokens with their contrast numbers, type, the JR mark, component language, the board vocabulary and its data rules, motion (flap cycle, intro beats, Lenis, cursor, 3D gate), reduced motion, and the patterns to avoid (keep §9's list, minus anything the board now legitimately does, such as the flap cycle replacing "no scrambled text").
- [ ] **Step 2: `CLAUDE.md`.** Update the Commands list (`npm test` runs Node's test runner over `tests/*.test.ts`), the classic description (Departures rows and passes, no sheet stack), the intro paragraph, the design-system paragraph (new tokens, fonts, logo, motion), and add the WebGL gate and `src/smooth-scroll.ts`.
- [ ] **Step 3: Spec status** becomes "built" with the date, and the spec's Performance numbers get the measured results.

### Task 15: Final verification and review

**Files:** none (report only).

- [ ] **Step 1: Run everything**

Run: `npm run lint`, `npm test`, `npm run build`
Expected: 0 lint errors, 25 tests pass, build passes; report main-chunk size before (99.66 kB gz) and after, and the scene chunk size.

- [ ] **Step 2: The spec's Done-when list in the preview build** (`preview_start {name: "preview"}`, under `/portfolio/`), each recorded with evidence:
  - intro on a first visit, Skip at once, none after reload;
  - classic, `?view=desktop`, `?view=mobile`: new design, no console errors, no 4xx;
  - reduced motion: the pane cannot emulate the media feature, so ask the owner to switch off Windows Settings › Accessibility › Visual effects › Animation effects for this check (Chromium reports it as `prefers-reduced-motion: reduce`); confirm `matchMedia("(prefers-reduced-motion: reduce)").matches` is `true`, then: no canvas, no `html.lenis`, no cursor element, the ticker as a static list, flap cells on final text, no intro with the flag cleared, a hero-table row click leaves its pass's top at least 64 px from the viewport top, and `/portfolio/#experience` lands the section at 64 to 80 px. Also toggle the setting with the page open: the canvas, `html.lenis` and the cursor element go away without a reload;
  - light theme, 375 px width, and a keyboard-only pass through the Departures rows (Tab to a row, Enter opens, Enter closes);
  - at 1366×768 the h1, the primary action and the hero table are visible unscrolled;
  - nothing clicked: eight summaries visible in `#projects`;
  - intro flag set and ticker paused: "262" in the first viewport;
  - WebGL forced off (`?board=dom`): the DOM board;
  - LCP measured as the spec describes.
- [ ] **Step 3: Review.** Dispatch `code-reviewer` on the whole diff since the owner's rollback commit, then the impeccable finish review the spec's Direction contract asks for. Fix what they confirm; report anything left open.
- [ ] **Step 4: Hand over.** Report results, screenshots and the review verdicts. The owner commits and decides when to push (a push to `main` deploys).
