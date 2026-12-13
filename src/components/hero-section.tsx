import type { CSSProperties } from "react";
import profilePhoto from "../assets/profile.webp";
import { cn } from "../../lib/utils";
import { profile } from "../data/profile";
import { FOCUS_RING } from "./focus-ring";
import { LocalTime } from "./local-time";
import { RiseText } from "./rise-text";

/** A wireframe box for the first-visit intro (index.css, "THE INTRO"). */
function draft(label: string, order: number) {
  return { "data-draft": label, style: { "--d": order } as CSSProperties };
}

// Copy is fixed by the approved design
// (docs/superpowers/specs/2026-10-24-portfolio-redesign-design.md). The photo
// stays in colour and sits beside the text on wide screens, above it on phones.
//
// Each `data-draft` wrapper is one box the intro traces and names before its
// content develops; outside the intro the wrappers are plain divs.
export default function Hero() {
  return (
    <section id="home" className="pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-24 lg:pb-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:gap-16 lg:items-center">
        <figure className="lg:order-last justify-self-start flex items-end gap-4 lg:flex-col lg:items-start lg:gap-3">
          <div {...draft("Photo", 6)}>
            <div className="drafted p-1.5">
              <img
                src={profilePhoto}
                alt={profile.name}
                width={240}
                height={290}
                loading="eager"
                decoding="async"
                className="block w-24 h-28 lg:w-60 lg:h-[290px] object-cover"
              />
            </div>
            <span className="draft-fill draft-fill--x" aria-hidden />
          </div>
          <figcaption {...draft("Caption", 7)} className="text-sm leading-snug">
            <span className="block font-medium text-ink">{profile.shortName}</span>
            <span className="block text-muted">{profile.location}</span>
          </figcaption>
        </figure>

        <div>
          <div {...draft("Availability", 1)}>
            <p className="text-sm text-muted">
              <strong className="text-ink font-medium">Available now</strong> for
              contract work and full-time developer roles. Based in Cebu City,
              where it&apos;s{" "}
              <LocalTime className="font-mono text-ink" /> (UTC+8).
            </p>
          </div>

          <div {...draft("Heading", 2)} className="mt-5 max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink text-balance">
              <RiseText text="I build full-stack web apps, and I write the tests that keep them working." />
            </h1>
            <span
              className="draft-fill draft-fill--lines text-4xl sm:text-5xl lg:text-6xl"
              aria-hidden
            />
          </div>

          <div {...draft("Lede", 3)} className="mt-6 max-w-prose">
            <p className="text-base sm:text-lg text-muted leading-relaxed">
              Mostly Next.js, TypeScript and PostgreSQL.
              <span className="hidden sm:inline">
                {" "}
                I like finding the bug that only shows up when two people click
                at the same moment, fixing it, and writing down why.
              </span>
            </p>
          </div>

          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <div {...draft("Button", 4)} className="flex">
              <a
                href="#projects"
                className={cn(
                  "w-full sm:w-auto inline-flex justify-center items-center rounded-xs bg-accent-fill px-5 py-3 text-sm font-semibold text-on-accent transition-opacity duration-150 hover:opacity-90",
                  FOCUS_RING,
                )}
              >
                See projects
              </a>
            </div>
            <div {...draft("Button", 5)} className="flex">
              <a
                href={profile.resumeUrl}
                download="Jeric-Rulete_Resume.pdf"
                className={cn(
                  "w-full sm:w-auto inline-flex justify-center items-center rounded-xs border border-draft px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-accent",
                  FOCUS_RING,
                )}
              >
                Download résumé (PDF)
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
