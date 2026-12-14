import profilePhoto from "../assets/profile.webp";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { SIGN_FOCUS_RING } from "./focus-ring";
import { HeroBoard } from "./hero-board";
import { LedTicker } from "./led-ticker";
import { LocalTime } from "./local-time";

// Copy is fixed by the approved design
// (docs/superpowers/specs/2026-12-13-departure-board-rebrand-design.md). The
// board sits in the left two-thirds and comes first on phones; the headline
// is real text beside it and never flaps.
export default function Hero({ allow3d = true }: { allow3d?: boolean }) {
  return (
    <section id="home" className="pt-4 pb-12 sm:pt-6 sm:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8">
          <div>
            <figure className="flex items-center gap-4 border border-line bg-surface p-3">
              <img
                src={profilePhoto}
                alt={profile.name}
                width={240}
                height={290}
                loading="eager"
                decoding="async"
                className="block h-20 w-16 object-cover"
              />
              <figcaption className="leading-snug">
                <span className="block font-display text-xl font-bold text-ink">
                  {profile.shortName}
                </span>
                <span className="block text-sm text-muted">{profile.location}</span>
              </figcaption>
            </figure>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.02] tracking-tight text-ink text-balance sm:text-5xl lg:text-[2.5rem] xl:text-[2.75rem]">
              I build full-stack web apps, and I write the tests that keep them working.
            </h1>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted">
              Mostly Next.js, TypeScript and PostgreSQL.
              <span className="hidden sm:inline">
                {" "}
                I like finding the bug that only shows up when two people click at
                the same moment, fixing it, and writing down why.
              </span>
            </p>

            <p className="mt-4 text-sm text-muted">
              <strong className="font-bold text-ink">{profile.availability.headline}</strong>{" "}
              {profile.availability.detail}. Based in Cebu City, where it&apos;s{" "}
              <LocalTime className="font-bold text-ink tabular-nums" /> (UTC+8).
            </p>
          </div>

          <div className="order-first">
            <HeroBoard allow3d={allow3d} />
          </div>
        </div>

        {/* The yellow sign band: the page's primary action. */}
        <div className="mt-6 grid bg-sign text-on-accent sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <a href="#projects" data-cursor="OPEN →" className={cn(SIGN, SIGN_FOCUS_RING)}>
            <SignArrow />
            See departures
          </a>
          <a
            href={profile.resumeUrl}
            download="Jeric-Rulete_Resume.pdf"
            data-cursor="PDF ↓"
            className={cn(SIGN, "border-t border-on-accent sm:border-t-0 sm:border-l", SIGN_FOCUS_RING)}
          >
            <SignArrow down />
            Résumé (PDF)
          </a>
        </div>
        <LedTicker />
      </div>
    </section>
  );
}

const SIGN =
  "flex items-center gap-3 px-4 py-3.5 font-display text-lg font-bold uppercase tracking-[0.06em] transition-colors duration-150 hover:bg-on-accent hover:text-sign sm:px-6";

/** A wayfinding arrow pictogram, drawn in the sign's text colour. */
function SignArrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("h-6 w-6 shrink-0", down && "rotate-90")}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="square"
      aria-hidden
    >
      <path d="M3 12h16M13 5l7 7-7 7" />
    </svg>
  );
}
