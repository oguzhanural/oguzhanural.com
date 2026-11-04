import Chapter from "@/components/Chapter";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";
import { site } from "@/content/site";

function ContactRow({
  label,
  href,
  value,
}: {
  label: string;
  href: string;
  value: string;
}) {
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-t border-line py-5">
      <span className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
        {label}
      </span>
      <a
        href={href}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="text-[0.9375rem] text-ink-soft underline decoration-line-strong underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent hover:decoration-accent"
      >
        {value}
      </a>
    </li>
  );
}

export default function Contact() {
  const { github, linkedin, writing, resume } = site.links;

  return (
    <Chapter
      id="contact"
      number="07"
      label="Contact"
      heading="Good systems begin with good conversations."
      journey={
        // Wider rail (x=85 aligns with x=40 of the 6rem rail): the wander
        // straightens, turns once, and resolves into a horizontal line.
        <JourneySegment
          className="right-8 w-96"
          d="M 85 0 L 85 36 C 85 52, 76 58, 60 58 L 8 58"
          nodes={[{ x: 8, y: 58 }]}
        />
      }
    >
      <Reveal>
        <div className="max-w-prose">
          <p className="text-base leading-[1.8] text-ink-soft">
            If something here resonated — a project, a decision, a way of
            thinking — the simplest next step is to write.
          </p>
          <ul className="mt-10 border-b border-line">
            <ContactRow label="Email" href={`mailto:${site.email}`} value={site.email} />
            <ContactRow
              label={github.label}
              href={github.href}
              value={github.label}
            />
            <ContactRow
              label={linkedin.label}
              href={linkedin.href}
              value={linkedin.label}
            />
            <ContactRow
              label={writing.label}
              href={writing.href}
              value={writing.label}
            />
            <ContactRow
              label={resume.label}
              href={resume.href}
              value={resume.label}
            />
          </ul>
        </div>
      </Reveal>
    </Chapter>
  );
}
