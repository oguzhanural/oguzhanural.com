import Link from "next/link";
import JourneySegment from "@/components/JourneySegment";
import Reveal from "@/components/Reveal";
import { aiQuestions } from "@/content/ai-questions";

/** Full-width editorial invitation to the AI assistant — not a widget. */
export default function AskInvitation() {
  return (
    <section id="ask" className="relative pt-section">
      <JourneySegment d="M 40 0 L 40 100" nodes={[{ x: 40, y: 0 }]} />
      <div className="bg-paper-raised">
        <div className="mx-auto max-w-content px-6 py-20 md:px-10 md:py-28">
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
              <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
              <span>05 · Ask Oğuzhan’s AI</span>
            </p>
            <h2 className="mt-6 max-w-[22ch] font-display text-[clamp(1.9rem,4.5vw,3rem)] leading-[1.12] tracking-tight text-balance">
              There is more than a résumé can hold.
            </h2>
            <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-14">
              <div className="max-w-prose space-y-5 text-base leading-[1.8] text-ink-soft">
                <p>
                  An AI assistant, grounded in the material on this site, will
                  answer questions about the projects, the technical decisions
                  behind them, how Oğuzhan works, and what he is interested in
                  building next.
                </p>
                <p className="text-sm text-muted">
                  The conversation interface is ready today; the assistant
                  behind it is still being built and is not yet connected.
                </p>
                <p>
                  <Link
                    href="/ask"
                    className="inline-block border border-accent px-5 py-2.5 font-mono text-[0.8125rem] tracking-[0.08em] text-accent transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-paper"
                  >
                    Open the conversation <span aria-hidden="true">→</span>
                  </Link>
                </p>
              </div>
              <div>
                <h3 className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                  Things worth asking
                </h3>
                <ul className="mt-4 space-y-3">
                  {aiQuestions.map((question) => (
                    <li key={question}>
                      <Link
                        href={{ pathname: "/ask", query: { q: question } }}
                        className="group flex items-baseline gap-3 border-b border-line pb-3 text-[0.9375rem] leading-relaxed text-ink-soft transition-colors duration-[var(--duration-fast)] hover:text-accent"
                      >
                        <span aria-hidden="true" className="font-mono text-muted transition-colors duration-[var(--duration-fast)] group-hover:text-accent">
                          ?
                        </span>
                        {question}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
