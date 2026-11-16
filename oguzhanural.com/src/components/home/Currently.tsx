import Link from "next/link";
import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";
import { profile } from "@/content/profile";

export default function Currently() {
  const { label, intro, workflow, focus, reading } = profile.currently;

  return (
    <Chapter
      id="currently"
      number="04"
      label={label}
      journey={<JourneySegment d="M 42 0 C 42 35, 40 45, 40 72 L 40 100" />}
    >
      <Reveal>
        <div className="grid gap-8 md:grid-cols-[minmax(0,17rem)_1fr] md:gap-14">
          <div className="max-w-prose space-y-5 text-[0.9375rem] leading-relaxed text-muted">
            <p>{intro}</p>
            <p>{workflow}</p>
            <p>
              {reading.note}{" "}
              <Link
                href={reading.href}
                className="font-mono text-[0.8125rem] tracking-[0.08em] whitespace-nowrap text-accent underline decoration-accent/40 underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent-deep"
              >
                {reading.label} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
          <ul className="space-y-4">
            {focus.map(({ area, detail }) => (
              <li key={area} className="flex items-baseline gap-4 border-b border-line pb-4">
                <span aria-hidden="true" className="block size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-accent/70" />
                <span>
                  <span className="block text-lg text-ink-soft md:text-xl">{area}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-relaxed text-muted">
                    {detail}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Chapter>
  );
}
