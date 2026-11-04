import HeroWeave from "./HeroWeave";
import HeroWeaveInteraction from "./HeroWeaveInteraction";
import { profile } from "@/content/profile";

export default function Hero() {
  return (
    <HeroWeaveInteraction>
      <div data-hero-stage className="hero-stage relative flex min-h-[calc(92svh-4.5rem)] flex-col justify-center">
        <HeroWeave />
        <div data-hero-copy className="relative mx-auto w-full max-w-content px-6 py-24 md:px-10">
          <p className="hero-label font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
            Portfolio · Software engineering
          </p>
          <h1 className="hero-name mt-8 font-display text-[clamp(2.75rem,8vw,5.5rem)] leading-[1.04] tracking-tight">
            {profile.name}
          </h1>
          <p className="hero-subtitle mt-7 max-w-prose text-lg leading-relaxed text-ink-soft md:text-xl">
            {profile.role}
          </p>
          <p className="hero-poem mt-5 max-w-prose font-display text-lg italic leading-relaxed text-accent">
            {profile.poeticLine}
          </p>
        </div>
        <a
          href="#becoming"
          className="hero-begin group absolute bottom-8 left-6 flex items-center gap-3 font-mono text-xs tracking-[0.14em] text-muted uppercase transition-colors duration-[var(--duration-fast)] hover:text-accent md:left-10"
        >
          {/* Miniature of the journey motif, so the marker belongs to it. */}
          <svg
            viewBox="0 0 16 48"
            fill="none"
            aria-hidden="true"
            className="h-12 w-4 text-line-strong transition-colors duration-[var(--duration-fast)] group-hover:text-accent"
          >
            <path
              d="M11 0 C 11 14, 5 18, 5 30 C 5 40, 8 43, 8 48"
              stroke="currentColor"
              strokeWidth="1.25"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          Begin
        </a>
      </div>
    </HeroWeaveInteraction>
  );
}
