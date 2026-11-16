import type { Metadata } from "next";
import JourneyLine from "@/components/JourneyLine";
import StatusBadge, { type FeatureStatus } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "How this website works",
  description:
    "The architecture of oguzhanural.com: a Next.js portfolio with a planned grounded AI assistant, and the safety, cost, and privacy decisions behind it.",
};

function SectionHeading({
  id,
  status,
  children,
}: {
  id: string;
  status?: FeatureStatus;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      className="mt-16 flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-2xl tracking-tight scroll-mt-8"
    >
      {children}
      {status ? <StatusBadge status={status} /> : null}
    </h2>
  );
}

function DiagramBox({
  title,
  detail,
  status,
}: {
  title: string;
  detail: string;
  status: FeatureStatus;
}) {
  return (
    <div className="border border-line-strong bg-paper px-4 py-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-mono text-[0.8125rem] tracking-[0.08em]">{title}</span>
        <StatusBadge status={status} />
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p>
    </div>
  );
}

const contents = [
  { id: "architecture", label: "Architecture overview" },
  { id: "opening", label: "Scroll-driven opening" },
  { id: "request-flow", label: "Request flow" },
  { id: "knowledge", label: "Curated knowledge source" },
  { id: "grounding", label: "AI grounding" },
  { id: "hallucination", label: "Hallucination boundaries" },
  { id: "rate-limiting", label: "Rate limiting" },
  { id: "cost", label: "Cost controls" },
  { id: "privacy", label: "Privacy" },
  { id: "handoff", label: "Human handoff" },
  { id: "deployment", label: "Deployment" },
  { id: "future", label: "Future improvements" },
];

function DiagramArrow() {
  return (
    <div aria-hidden="true" className="mx-auto h-6 w-px bg-line-strong" />
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-content px-6 pt-16 md:px-10 md:pt-24">
      <header className="max-w-prose">
        <p className="flex items-center gap-3 font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
          How this website works
        </p>
        <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3.25rem)] leading-[1.1] tracking-tight text-balance">
          The website as a system.
        </h1>
        <p className="mt-6 text-base leading-[1.8] text-ink-soft">
          This site is built the way I would build any product: with an
          explainable architecture and honest labels on what exists versus what
          is still planned. Every feature below is marked{" "}
          <StatusBadge status="implemented" />, <StatusBadge status="planned" />{" "}
          or <StatusBadge status="future" />.
        </p>
      </header>

      <JourneyLine className="my-12 h-5 w-48 text-accent/50" />

      <div className="xl:grid xl:grid-cols-[minmax(0,42rem)_1fr] xl:gap-x-20">
        <nav
          aria-label="Contents"
          className="mb-14 xl:sticky xl:top-10 xl:col-start-2 xl:row-start-1 xl:mb-0 xl:max-w-56 xl:self-start"
        >
          <h2 className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
            Contents
          </h2>
          <ol className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-1">
            {contents.map((entry) => (
              <li key={entry.id}>
                <a
                  href={`#${entry.id}`}
                  className="font-mono text-[0.8125rem] leading-snug text-muted transition-colors duration-[var(--duration-fast)] hover:text-accent"
                >
                  {entry.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-prose xl:col-start-1 xl:row-start-1 xl:[&>h2:first-of-type]:mt-0">
        <SectionHeading id="architecture">Architecture overview</SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          The foundation is a statically-rendered Next.js application (App
          Router, React Server Components, Tailwind CSS). Almost everything is
          plain HTML and CSS generated at build time; JavaScript is limited to
          a few progressive enhancements — the scroll reveal, the homepage
          opening, the reading wheel on{" "}
          <span className="font-mono text-[0.875em]">/reading</span>, and the
          conversation shell on <span className="font-mono text-[0.875em]">/ask</span>.
          The AI layer, when it arrives, will be a single server-side API route
          in the same application. No database, no CMS, no analytics.
        </p>

        <figure className="mt-8" aria-label="Architecture diagram">
          <div className="overflow-x-auto">
            <div className="min-w-72 space-y-0">
              <DiagramBox
                title="Visitor’s browser"
                detail="Static pages, small amount of client JavaScript."
                status="implemented"
              />
              <DiagramArrow />
              <DiagramBox
                title="Next.js application"
                detail="App Router, server components, static-first rendering."
                status="implemented"
              />
              <DiagramArrow />
              <DiagramBox
                title="POST /api/ask"
                detail="Server route: validation, rate limiting, budget checks."
                status="planned"
              />
              <DiagramArrow />
              <DiagramBox
                title="Grounding layer"
                detail="Curated content files assembled into the prompt context."
                status="planned"
              />
              <DiagramArrow />
              <DiagramBox
                title="LLM provider"
                detail="One outbound call per message, capped output length."
                status="planned"
              />
            </div>
          </div>
          <figcaption className="mt-3 font-mono text-xs tracking-[0.08em] text-muted">
            Fig. 01 — request path for the assistant. Everything above the API
            route already runs today.
          </figcaption>
        </figure>

        <SectionHeading id="opening" status="implemented">
          Scroll-driven opening
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          The homepage opens on a painted loom and travels through a doorway
          to a desk as you scroll. The server sends a complete static hero:
          the loom picture with the name, role, and links. Where scripting and
          motion are allowed, CSS pins that stage for a little over two
          screens of scrolling, and a small controller maps the scroll
          position to one progress value that selects the scene.
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-accent/70">
          <li>Three still images and one four-second clip. The clip never plays; it stays paused and is moved to the frame that matches the scroll position, so scrolling back runs the scene in reverse.</li>
          <li>The clip is fetched once, after the first picture, and held in memory so any frame can be reached. If it is slow or missing, a still stands in for it.</li>
          <li>Scrolling stays native. The picture follows the scrollbar with a short, bounded ease, and links that jump past the stage skip the sequence.</li>
          <li>With reduced motion or without JavaScript, the page keeps the static hero. There is no scroll library and no WebGL.</li>
        </ul>

        <SectionHeading id="request-flow" status="planned">
          Request flow
        </SectionHeading>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-ink-soft marker:font-mono marker:text-[0.8125rem] marker:text-muted">
          <li>A visitor sends a question from the <span className="font-mono text-[0.875em]">/ask</span> interface.</li>
          <li>The server validates the message: length limits, conversation-length limits, basic abuse filtering.</li>
          <li>Rate limits and the monthly budget are checked before any model is called.</li>
          <li>Relevant sections of the curated portfolio content are selected and assembled into the prompt.</li>
          <li>The model responds under strict instructions to stay inside that material.</li>
          <li>The answer is streamed back. Nothing about the visitor is persisted beyond short-lived operational logs.</li>
        </ol>

        <SectionHeading id="knowledge" status="implemented">
          Curated knowledge source
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          All portfolio content — profile, projects, engineering principles,
          suggested questions — lives in structured, version-controlled files
          under <span className="font-mono text-[0.875em]">src/content/</span>. The pages you are reading render from
          those files, and the assistant will draw from the same source. One
          body of content, reviewed by a human, used everywhere. There is no
          vector store; the corpus is small enough to curate by hand.
        </p>

        <SectionHeading id="grounding" status="planned">
          AI grounding
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          The assistant will not answer from the model’s general knowledge of
          the world. Its prompt will contain the curated content plus explicit
          instructions: represent Oğuzhan accurately, cite only what the
          material supports, and say “I don’t know” rather than improvise.
        </p>

        <SectionHeading id="hallucination" status="planned">
          Hallucination boundaries
        </SectionHeading>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-accent/70">
          <li>No invented employers, dates, metrics, or credentials — if it is not in the curated content, it is not in the answer.</li>
          <li>No speculation about salary, availability, or private matters; those are redirected to email.</li>
          <li>Off-topic requests (general coding help, opinions on other people) are declined politely.</li>
          <li>The assistant always identifies itself as an AI assistant, never as Oğuzhan.</li>
        </ul>

        <SectionHeading id="rate-limiting" status="planned">
          Rate limiting & abuse protection
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          Per-visitor and global rate limits, message-length caps, and a
          bounded conversation length. Suspicious traffic degrades gracefully
          to a static “please email instead” response rather than an error
          wall.
        </p>

        <SectionHeading id="cost" status="planned">
          Token & cost controls
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          A personal site should have a boring bill. The design caps output
          tokens per reply, truncates conversation history sent to the model,
          and enforces a hard monthly budget — when it is reached, the
          assistant pauses for the month and says so honestly.
        </p>

        <SectionHeading id="privacy" status="planned">
          Privacy & data retention
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          No accounts, no tracking pixels, no analytics. The one third-party
          request is on <span className="font-mono text-[0.875em]">/reading</span>, where book covers are loaded
          from Open Library. Today the{" "}
          <span className="font-mono text-[0.875em]">/ask</span> page has no backend at all — messages never leave the
          browser. Once live, conversations will be processed to generate the
          reply and retained at most briefly for operational debugging, with
          the exact retention window documented here before launch.
        </p>

        <SectionHeading id="handoff" status="future">
          Human handoff
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          Some conversations should end with a person. A future iteration will
          let a visitor leave a message the assistant forwards to Oğuzhan by
          email — an explicit, consent-based handoff, not silent monitoring of
          the conversation.
        </p>

        <SectionHeading id="deployment" status="implemented">
          Deployment
        </SectionHeading>
        <p className="mt-4 leading-[1.8] text-ink-soft">
          A standard Next.js build with no special infrastructure: static
          output where possible, server rendering only where needed. The
          repository is deployable to any Node.js-capable host.{" "}
          <span className="todo-note">Document the actual hosting provider and CI/CD setup.</span>
        </p>

        <SectionHeading id="future">Future improvements</SectionHeading>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-accent/70">
          <li>Connect the assistant to a language model behind the guardrails above. <StatusBadge status="planned" /></li>
          <li>Full case-study pages for each project. <StatusBadge status="planned" /></li>
          <li>Streaming responses with visible grounding references. <StatusBadge status="future" /></li>
          <li>Human handoff to email. <StatusBadge status="future" /></li>
          <li>Typography upgrade to the selected Adobe Fonts pairing. <StatusBadge status="planned" /></li>
        </ul>
        </article>
      </div>
    </div>
  );
}
