import Link from "next/link";
import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";

const topics = [
  "Architecture",
  "AI grounding",
  "Safety decisions",
  "Cost controls",
  "Privacy",
  "Planned human handoff",
];

export default function SiteAsProject() {
  return (
    <Chapter
      id="colophon"
      number="06"
      label="How this website works"
      heading="This website is also one of the projects."
      journey={<JourneySegment d="M 40 0 L 40 100" />}
    >
      <Reveal>
        <div className="grid gap-8 md:grid-cols-[minmax(0,17rem)_1fr] md:gap-14">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2">
            {topics.map((topic) => (
              <li key={topic} className="font-mono text-[0.8125rem] tracking-[0.08em] text-muted">
                {topic}
              </li>
            ))}
          </ul>
          <div className="max-w-prose space-y-5 text-base leading-[1.8] text-ink-soft">
            <p>
              The site is built and documented like any other system I would
              ship: an explainable architecture, an AI assistant grounded in
              curated content rather than an open-ended model, deliberate
              safety and cost boundaries, and a plan for handing a
              conversation to a human when the assistant should step aside.
            </p>
            <p>
              Parts of that system exist today and parts are still planned —
              the write-up is explicit about which is which.
            </p>
            <p>
              <Link
                href="/how-it-works"
                className="font-mono text-[0.8125rem] tracking-[0.08em] text-accent underline decoration-accent/40 underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent-deep"
              >
                Read how it works <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>
      </Reveal>
    </Chapter>
  );
}
