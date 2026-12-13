# Motion and showcase picks from the reference sites

Date: 2026-12-13. Status: built, after two rounds with the critic. What
shipped: pick 1 (no progress bar; it ends on the real load time), pick 2
(as prose: "Based in Cebu City, where it's 11:21 (UTC+8)"), pick 3 for the
hero headline inside the intro only, and pick 4 with the critic's fixes
(sheets side by side so each fits a 1366×768 screen, stacking gated to `lg`
and 700 px tall, a sheet un-pins while its case study is open, a focused
sheet comes to the front, the count follows the skill filter). Dropped
after the challenge: rising section titles (brand.md §9 names "the same
reveal on every section"), pick 5 (a second message box directly above the
contact form, and the section's cap) and pick 6 (hover-only on a small
photo; OS mode's camera and gesture apps already carry the real-time work).
The owner chose to keep both intro exceptions to the committed motion
rules. The rest of this file is the draft as challenged.

The owner pointed at four sites (niceunderground.xyz, markys11.co.uk,
herasymenkox.com, kerago.co) and wider 2025–2026 portfolio practice, and asked
for the elements, motion and content that help show what they offer. This
builds on the Blueprint world (docs/brand.md), which stays.

## What the references share

- An authored opening: a terminal boot log (niceunderground), a gate over a
  particle cloud (kerago), a lit room (markys11).
- One real-time centrepiece, in all four built on three.js.
- Work shown one piece at a time, with a counter and keys (markys11 "00 / 07",
  herasymenkox "001–004", Slider / List).
- Letter-by-letter or scrambled headline reveals.
- A live local clock with the time zone (niceunderground, herasymenkox).
- A conversational call to action (kerago: "How can … help?").
- Content that proves: concrete outcomes, named clients and testimonials.

## Picks

1. **Intro: a build log beside the assembly.** While the wireframe boxes trace
   (the intro already built), a terminal block in the corner prints the build
   of the page being watched: `jeric@cebu:~$ npm run build`, then one
   `[ ok ]` line per beat (navbar, heading, photo, projects), and a progress
   bar that finishes when the fonts and the hero photo have really loaded.
   No Enter gate, no sound. Total stays under 3 s; Skip and every input still
   end it at once.
2. **Local time in the hero.** "Cebu City · 11:21 · UTC+8" in mono on the
   availability line, so a remote client sees the time-zone overlap.
3. **Kinetic headings.** Section titles rise word by word from a baseline
   mask as they scroll in, with the double rule (CSS scroll-driven, like the
   rest). The hero headline gets the same rise only inside the intro, because
   anything on screen at load must appear finished.
4. **Selected work as stacked sheets.** The tiled projects and the OS tile
   become full-width drawing sheets that pin and stack as the visitor scrolls,
   each numbered "Sheet 01 of 04" in a title block; the covered sheet steps
   back. Native scroll, normal DOM order, the case-study `<details>` still
   open in place. Research and smaller projects stay a list.
5. **"What are you building?"** In Work with me, the closing link becomes a
   short input with three suggestion chips; sending it fills the contact
   form's message and moves focus there. No AI is claimed. No prose is added,
   so the section's word cap holds.
6. **The portrait plots on hover.** A hand-written WebGL2 piece (no library):
   on hover the photo breaks into blueprint dots that drift from the pointer
   and settle back. Started on the first pointer entry, so it never touches
   the first paint.

## Left out

- three.js rooms and walls: about 150 kB gzipped, and work that lives only in
  a canvas is hidden from screen readers and crawlers.
- Lenis smooth scroll: keyboard and scrollbar can't interrupt it, and the
  scroll-driven animations already run on native scroll.
- Enter gates, narration and sound: they cost visitors and the site has no
  audio story to tell.
- Scrambled text and count-up numbers: banned by brand.md §9.
- A custom cursor: reads as costume on a hiring page.
- Testimonials, client logos, prices: there is no real data for them, and the
  Work with me cap forbids them. Ask the owner for real testimonials.
- An AI chat on the homepage: the chatbot is not an LLM and stays in OS mode.

## Packages

None. CSS scroll-driven animations, Web Animations and hand-written WebGL2.

## Build order

Intro build log, hero clock, kinetic headings, stacked sheets, the prompt,
the portrait, then brand.md and CLAUDE.md, then lint, build and a check of
every view.
