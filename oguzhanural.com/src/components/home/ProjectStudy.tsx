import Reveal from "@/components/Reveal";
import TodoNote from "@/components/TodoNote";
import type { Project, ProjectField, ProjectLink } from "@/content/projects";

function Field({ field }: { field: ProjectField }) {
  if (field.kind === "todo") {
    return <TodoNote hint={field.hint} />;
  }
  return <span>{field.text}</span>;
}

function StudyLink({ link }: { link: ProjectLink }) {
  return (
    <a
      href={link.href}
      className="font-mono text-[0.8125rem] text-accent underline decoration-accent/40 underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent-deep"
    >
      {link.label} <span aria-hidden="true">→</span>
    </a>
  );
}

/** One project rendered as a compact editorial case study, not a card. */
export default function ProjectStudy({ project }: { project: Project }) {
  const rows: Array<{ term: string; field: ProjectField }> = [
    { term: "Problem", field: project.problem },
    { term: "Role", field: project.role },
    { term: "Status", field: project.status },
  ];

  return (
    <Reveal>
      <article
        aria-labelledby={`project-${project.slug}`}
        className="border-t border-line py-12 md:py-16"
      >
        <div className="grid gap-8 md:grid-cols-[minmax(0,17rem)_1fr] md:gap-14">
          <header>
            <p className="font-mono text-[0.8125rem] tracking-[0.14em] text-muted">
              {project.index}
            </p>
            <h3
              id={`project-${project.slug}`}
              className="mt-3 font-display text-2xl leading-snug tracking-tight text-balance md:text-[1.75rem]"
            >
              {project.title}
            </h3>
            {project.timeframe ? (
              <p className="mt-3 font-mono text-[0.8125rem] text-muted">
                <Field field={project.timeframe} />
              </p>
            ) : null}
          </header>

          <div className="max-w-prose">
            <p className="text-base leading-[1.8] text-ink-soft md:text-lg">
              <Field field={project.summary} />
            </p>

            <p>Co-founder · Software engineer</p>
            <details>
              <summary>Engineering decisions</summary>
              <dl className="mt-8 space-y-5 border-l border-line pl-5">
                {rows.map(({ term, field }) => (
                  <div key={term}>
                    <dt className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                      {term}
                    </dt>
                    <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">
                      <Field field={field} />
                    </dd>
                  </div>
                ))}
                <div>
                  <dt className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                    Selected decisions
                  </dt>
                  <dd className="mt-1.5">
                    <ul className="space-y-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">
                      {project.decisions.map((decision, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 block size-1 shrink-0 rounded-full bg-accent/70"
                          />
                          <Field field={decision} />
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </details>

            {project.links.length > 0 ? (
              <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
                {project.links.map((link) => (
                  <StudyLink key={link.label} link={link} />
                ))}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
