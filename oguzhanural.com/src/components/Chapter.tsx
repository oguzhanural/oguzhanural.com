import Reveal from "@/components/Reveal";

/**
 * A homepage chapter: numbered mono label, display heading, content.
 * The small node + line echoes the journey-line motif across sections.
 */
type ChapterProps = {
  id?: string;
  number: string;
  label: string;
  heading?: string;
  children: React.ReactNode;
  className?: string;
  /** Journey-line segment for this section, rendered in the outer rail. */
  journey?: React.ReactNode;
};

export default function Chapter({
  id,
  number,
  label,
  heading,
  children,
  className,
  journey,
}: ChapterProps) {
  return (
    <section id={id} className={`relative pt-section ${className ?? ""}`}>
      {journey}
      <div className="mx-auto max-w-content px-6 md:px-10">
        <Reveal>
          <header className="mb-10 md:mb-14">
            <p className="flex items-center gap-3 font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
              <span>
                {number} · {label}
              </span>
            </p>
            {heading ? (
              <h2 className="mt-6 max-w-[24ch] font-display text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.15] tracking-tight text-balance">
                {heading}
              </h2>
            ) : null}
          </header>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
