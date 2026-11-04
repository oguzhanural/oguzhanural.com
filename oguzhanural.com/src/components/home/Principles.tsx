import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";
import { principles } from "@/content/principles";

export default function Principles() {
  return (
    <Chapter
      id="principles"
      number="03"
      label="How I think"
      heading="A few principles the work keeps returning to."
      journey={<JourneySegment d="M 48 0 C 48 30, 42 42, 42 68 L 42 100" />}
    >
      <Reveal>
        <ol className="max-w-[52rem] space-y-0">
          {principles.map((principle, i) => (
            <li
              key={principle.title}
              className="grid gap-x-10 gap-y-2 border-t border-line py-7 md:grid-cols-[4rem_1fr]"
            >
              <span
                aria-hidden="true"
                className="font-mono text-[0.8125rem] tracking-[0.14em] text-muted"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-xl tracking-tight">
                  {principle.title}
                </h3>
                <p className="mt-2 max-w-prose text-[0.9375rem] leading-relaxed text-ink-soft">
                  {principle.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </Chapter>
  );
}
