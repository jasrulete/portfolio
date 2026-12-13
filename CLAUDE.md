# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server (http://localhost:5173)
- `npm run build` — type-check (`tsc -b`) then produce the production build in `dist/`
- `npm run lint` — run ESLint over the repo
- `npm run preview` — serve the production build locally
- `npm run deploy` — manual `gh-pages -d dist` publish (rarely needed; see Deployment)

There is no test runner configured. Do not assume `npm run test` exists.

## Deployment

Deployment is automatic via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main` — it runs `npm ci && npm run build` and publishes `dist/` to GitHub Pages. The `npm run deploy` script is a fallback, not the primary path.

The site is served from the `/portfolio/` base path (`vite.config.ts` `base: "/portfolio/"`). Any absolute asset path must go through `import.meta.env.BASE_URL` (see `src/data/profile.ts`), or it will 404 on GitHub Pages.

## Environment

- `VITE_WEB3FORMS_ACCESS_KEY` powers the contact form (Web3Forms, zero-backend email delivery). Copy `.env.example` → `.env` for local dev; in CI it comes from the `VITE_WEB3FORMS_ACCESS_KEY` repo secret and is injected at build time.

## Architecture

React 19 + TypeScript + Vite + Tailwind CSS 4. Single-page app, no backend — all dynamic behavior is client-side. Tailwind 4 is configured in CSS (`@theme` blocks in `src/index.css`) and runs through `@tailwindcss/vite`; there is no `tailwind.config.js` and no PostCSS config.

### View modes
`src/App.tsx` renders one of three entirely separate UIs, chosen by a `ViewMode` (`"classic" | "desktop" | "mobile"`, defined with its helpers in `src/view-mode.ts`) persisted to `sessionStorage` under `portfolio-view-mode` — deliberately per-tab, so trying OS mode once doesn't strand a later visitor in it (the theme is persisted separately, and permanently, to `localStorage` under `portfolio-theme`). Visitors ask for "OS mode"; `osModeForWidth` picks `desktop` at ≥768px and `mobile` below, once, on entry — resizing afterwards does not swap OS. `?view=desktop` and `?view=mobile` force one (applied on first mount, then stripped with `history.replaceState` so later reloads honour `sessionStorage`); unknown stored values fall back to classic:

- **Classic** — a conventional scrolling portfolio: `hero-section` → `projects-section` ("Selected work": a stack of drawing sheets, the feature project's with facts and callouts, then the other tiled projects and the OS-mode sheet, then a list of research and smaller projects; each project's `tier` in `profile.ts` picks its form, rendered by `project-card.tsx`; on wide, tall screens the sheets pin and stack as you scroll, "THE SHEET STACK" in `index.css`) → `experience-section` (a timeline; entries marked `compact` collapse under "Also", then Education) → `about-section` (bio, then the `StackBlock` skills chips exported from `skills-section.tsx`) → `work-with-me-section` → `contact-section` → `footer`. Section order is mirrored in `navbar.tsx`, `src/hooks/use-active-section.ts` and `command-palette.tsx` — change all four together (`work-with-me` is deliberately not a nav destination). OS mode is reached from the navbar's "Open OS mode" button, the last sheet in Selected work, the footer link, or the command palette.
- **Desktop** — a simulated OS in `src/components/desktop/`. `DesktopOS` wraps everything in `WindowManagerProvider`, renders draggable desktop icons, a `WindowLayer`, and a `Taskbar`. Each icon opens an app from `desktop/apps/` (About, Projects, Skills, Experience, Contact, Terminal, Chatbot, Camera, Gestures, Snake, Minesweeper) inside a `Window`; "Resume.pdf" is an external link instead of a window. The Camera app uses `getUserMedia` client-side only and must release its `MediaStream` tracks on unmount; the Camera and Gestures apps lazy-load `@mediapipe/tasks-vision` (dynamic import, shared GestureRecognizer model) with WASM/model fetched from CDN at runtime — keep the CDN version pinned to the installed package version. Shared camera plumbing lives in `src/hooks/use-camera-stream.ts`. A thumbs-up gesture in the Camera app starts a 3s photo timer. On viewports under 768px, windows open maximized.
- **Mobile** — `src/components/mobile/MobileOS.tsx`, a phone home screen with an app grid and dock over the same `OS_APPS` list (`src/data/os-apps.tsx`) as the desktop. It is what OS mode opens below 768px, or from `?view=mobile`.

A `CommandPalette` (`src/components/command-palette.tsx`, Ctrl/Cmd+K) is mounted in both modes: section-jump commands (plus a `stack` jump) appear only in classic; theme, view-mode switching, project/link commands and "Replay intro" appear everywhere.

A first-visit **intro** (`src/hooks/use-intro.ts`, `src/components/intro.tsx`) plays before whichever view opens: the navbar and hero assemble from wireframe boxes (the headline rising word by word, a build log printing in the corner), then hand over (over an OS view, on an inert layer that fades to the OS). Once per browser (`localStorage` `portfolio-intro-seen`); any input skips it; never under reduced motion or on a `#section` deep link. The OS chunks load through `chunk()` in `App.tsx`: preload one before rendering it (as `changeMode` and the intro do) and `lazy` renders it without suspending, so a view transition or the hand-off never captures the loading fallback.

The modes re-present the same content through different chrome. When editing portfolio *content*, expect to touch both a classic `*-section.tsx` and its `desktop/apps/*App.tsx` counterpart.

### Single entry
`index.html` is the only build entry and there is no router. (The old `/design/` page was removed; its rules live in `docs/brand.md`.) Adding a page would mean adding a Vite entry, not a route.

### Window manager
`src/components/desktop/window-manager.tsx` is a React Context (`useWindowManager`) holding an array of `WindowState`. It owns open/close/focus/minimize/maximize/bounds, a monotonically increasing z-index ref for stacking, and a cascade offset so new windows don't perfectly overlap. `Window.tsx` consumes this context for drag/resize. There is no external state library — this context is the only global store.

### Content lives in data files
`src/data/profile.ts` is the single source of truth for identity, contact info, projects (including their `tier`, `summary` and `facts`), and asset URLs — components read from it rather than hardcoding. `src/data/faqData.ts` backs the chatbot. `src/data/skill-match.ts` maps skill names to project tags (with aliases like HTML5→HTML) to power the skills-section chips that filter the projects grid.

### Design system
The rules live in **`docs/brand.md`** — read it before changing anything visual, and update it when you change a token so it stays truthful. In short: the site is drawn as a blueprint (cyanotype dark, the default; whiteprint light), with square corners (`rounded-xs`) and `draft` linework; colours are semantic tokens (`canvas`, `surface`, `line`, `draft`, `ink`, `muted`, `accent`, `accent-fill`, `on-accent`, `focus`) defined as CSS variables in `src/index.css` (light on `:root`, dark on `.dark`) and exposed as Tailwind colours, so components never use raw gray/blue classes. The OS wallpaper and everything else that stays dark in both themes uses the fixed `sheet`, `sheet-ink`, `sheet-muted` and `sheet-line` tokens. The accent is mango amber (`#FFB547`; `#9A5B00` for accent text in light mode). IBM Plex Sans for all text, IBM Plex Mono only for code-like data (numbers with units, dates, stack names, the `jer2x_` wordmark). The logo is `Wordmark` / `JSquaredIcon` in `src/components/wordmark.tsx`, matching `public/favicon.svg`. Focus rings come from `FOCUS_RING` in `src/components/focus-ring.ts`. `docs/brand.md` §9 lists the AI-generated-looking patterns to avoid (gradients, glow, glass, faint grid backgrounds, pulsing badges, count-up numbers, scrambled text, em dashes in copy, and so on). Motion follows one grammar, lines draw and then content develops (`docs/brand.md` §7): on the classic page, elements marked `data-draw` animate with CSS scroll-driven animations whose un-animated state is the finished state, and anything on screen at load gets `data-drawn` from `App.tsx` and skips it; OS icons trace in, windows animate in and out of their icon or taskbar button (Web Animations in `Window.tsx`, awaited by the window manager), and mode and phone-app changes use view transitions (`os-sheet`, `os-app`). All animation respects `prefers-reduced-motion`.

### Zero-backend "AI"
`desktop/apps/ChatbotApp.tsx` is **not** an LLM — it uses Fuse.js fuzzy search over `faqData.ts` for client-side retrieval. It can only surface pre-written answers, never generates text. Do not wire it to an API. It lives only inside OS mode, which keeps Fuse.js out of the homepage bundle; don't move it back to the classic page.

## Conventions

- **No path aliases.** Imports are relative. Note the two hook locations: `src/hooks/` (portfolio hooks) and root-level `hooks/` + `lib/` (shadcn-style utilities like `lib/utils.ts`'s `cn()`); `tsconfig.app.json` only `include`s `src`, so root `lib/`/`hooks/` are pulled in transitively via relative imports.
- Component files are kebab-case (`hero-section.tsx`); OS-mode chrome and app components are PascalCase (`AboutApp.tsx`, `DesktopOS.tsx`, `MobileOS.tsx`).
- Dark mode is a `dark` class toggled on a wrapper div in `App.tsx`, seeded from `localStorage` (`portfolio-theme`) and defaulting to dark for a first visit. The pre-paint script in `index.html` mirrors that default and is allowed by a CSP sha256 hash — changing one byte of it means recomputing the hash (see the comment there).
- `cn()` (in `lib/utils.ts`) composes `clsx` + `tailwind-merge` for conditional class names.
- **Tailwind 4 gotchas.** (1) Colour tokens that point at CSS variables must live in `@theme inline`, or Tailwind resolves them once at `:root` and the `.dark` overrides never reach components. (2) Unlayered CSS in `index.css` always beats utilities, whatever the specificity. (3) A bare `border` is `currentcolor`, so always pair it with a colour class. (4) Renamed utilities: `rounded` → `rounded-sm`, `shadow-sm` → `shadow-xs`, `outline-none` → `outline-hidden`, `flex-grow` → `grow`, `!` goes at the end (`py-6!`). (5) `hover:` only applies on devices that can hover. (6) Browser floor is Safari 16.4 / Chrome 111 / Firefox 128.

## Dependencies and CI

Node comes from `.nvmrc` (22). CI installs with `npm ci --ignore-scripts`; if a new dependency genuinely needs an install script, allow it explicitly rather than dropping the flag. Every GitHub Action in `.github/workflows/` is pinned to a commit hash with the version in a trailing comment; Dependabot (`.github/dependabot.yml`) keeps them and the npm packages current. `audit.yml` runs `npm audit` and `npm audit signatures` weekly and when the lockfile changes, separately from the deploy workflow. Prefer `npm audit fix` for patches; a major bump (like Tailwind 3 → 4) gets its own change and a before/after visual check.

---

# Karpathy Coding Guidelines

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
