import { names, binary } from "@/content/ocean";
import type { Metadata } from "next";
import SystemFilm from "@/components/system/SystemFilm";
import "./system.css";
import StatusBadge, { type FeatureStatus } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "How this website works",
  description:
    "The architecture of oguzhanural.com: a Next.js portfolio with a planned grounded AI assistant, and the safety, cost, and privacy decisions behind it.",
};

function Topic({
  id,
  title,
  status,
  children,
}: {
  id: string;
  title: string;
  status?: FeatureStatus;
  children: React.ReactNode;
}) {
  return (
    <details id={id} className="system-topic">
      <summary>
        <span>{title}</span>
        {status && <StatusBadge status={status} />}
      </summary>
      <div className="system-body">{children}</div>
    </details>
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
        <span className="font-mono text-[0.8125rem] tracking-[0.08em]">
          {title}
        </span>
        <StatusBadge status={status} />
      </p>
      <p className="mt-1 text-sm leading-relaxed text-muted">{detail}</p>
    </div>
  );
}

function DiagramArrow() {
  return <div aria-hidden="true" className="mx-auto h-6 w-px bg-line-strong" />;
}

export default function HowItWorksPage() {
  return (
    <div className="system-film">
      <SystemFilm />
      <header className="system-intro">
        <div>
          <small>How it works</small>
          <h1>
            The website <br />
            as a system.
          </h1>
          <p>
            Follow a request from the browser to the code behind this portfolio,
            then into the assistant I’m building.
          </p>
          <nav aria-label="System chapters">
            <a href="#client">01 / Interface</a>
            <a href="#context">02 / Knowledge</a>
            <a href="#limits">03 / Boundaries</a>
          </nav>
        </div>
      </header>
      <section id="client" className="system-shot">
        <article>
          <small>01 / Interface</small>
          <h2>Inside the browser.</h2>
          <p>
            The page arrives as HTML. Scroll position drives the camera, and a
            small set of names supplies the digits in the ocean.
          </p>
          <Topic
            id="architecture"
            title="Architecture overview"
            status="implemented"
          >
            <p>
              Next.js renders the portfolio, reading list and this guide at
              build time. The Ask page renders on demand so a link can open with
              a question already filled in. React handles the interactive parts
              in the browser. The assistant’s server route is still planned.
            </p>
            <figure className="mt-8" aria-label="Architecture diagram">
              <div className="overflow-x-auto">
                <div className="min-w-72 space-y-0">
                  <DiagramBox
                    title="Visitor’s browser"
                    detail="HTML first. Interactive scenes load on the client."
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
                Fig. 01 — request path for the assistant. Everything above the
                API route already runs today.
              </figcaption>
            </figure>
          </Topic>
          <Topic
            id="opening"
            status="implemented"
            title="Scroll-driven opening"
          >
            <p className="mt-4 leading-[1.8] text-ink-soft">
              Each name becomes a sequence of eight-bit UTF-8 bytes. Three.js
              draws the digits on a wave surface. ScrollTrigger maps native
              scrolling to the shapes of each chapter. A static wave takes over
              when motion is disabled or WebGL is unavailable.
            </p>
            {names.map((name) => (
              <details className="py-2" key={name}>
                <summary>{name}</summary>
                <code className="break-all text-accent">{binary(name)}</code>
              </details>
            ))}
            <h3 className="mt-10 text-xl">Recording</h3>
            <p className="mt-3 text-ink-soft">
              Beethoven, Piano Sonata No. 14, I. Adagio sostenuto. Performance
              by Bernd Krüger (piano-midi.de), via{" "}
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Beethoven_Moonlight_1st_movement.ogg"
              >
                Wikimedia Commons
              </a>
              . The first 60 seconds were converted from Ogg to MP3. This
              excerpt is shared under{" "}
              <a
                className="underline"
                href="https://creativecommons.org/licenses/by-sa/2.0/de/"
              >
                CC BY-SA 2.0 Germany
              </a>
              . The illuminated keys follow estimated note attacks in the
              recording.
            </p>
          </Topic>
          <Topic id="deployment" status="implemented" title="Deployment">
            <p className="mt-4 leading-[1.8] text-ink-soft">
              The Next.js build uses static output where possible, server
              rendering only where needed. The repository is deployable to any
              Node.js-capable host. The alternative vinext build targets
              Cloudflare Workers.
            </p>
          </Topic>
        </article>
      </section>
      <section id="context" className="system-shot">
        <article>
          <small>02 / Knowledge</small>
          <h2>From question to answer.</h2>
          <p>
            The portfolio and the planned assistant share a source of facts.
            Today the chat runs locally and returns a preview message.
          </p>
          <Topic
            id="knowledge"
            status="implemented"
            title="Curated knowledge source"
          >
            <p className="mt-4 leading-[1.8] text-ink-soft">
              All portfolio content — profile, projects, engineering principles,
              suggested questions — lives in structured, version-controlled
              files under{" "}
              <span className="font-mono text-[0.875em]">src/content/</span>.
              The pages you are reading render from those files, and the
              assistant will draw from the same source. One body of content,
              reviewed by a human, used everywhere. There is no vector store;
              the corpus is small enough to curate by hand.
            </p>
          </Topic>
          <Topic id="request-flow" status="planned" title="Request flow">
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-ink-soft marker:font-mono marker:text-[0.8125rem] marker:text-muted">
              <li>
                A visitor sends a question from the{" "}
                <span className="font-mono text-[0.875em]">/ask</span>{" "}
                interface.
              </li>
              <li>
                The server validates the message: length limits,
                conversation-length limits, basic abuse filtering.
              </li>
              <li>
                Rate limits and the monthly budget are checked before any model
                is called.
              </li>
              <li>
                Relevant sections of the curated portfolio content are selected
                and assembled into the prompt.
              </li>
              <li>
                The model responds under strict instructions to stay inside that
                material.
              </li>
              <li>
                The answer is streamed back. Nothing about the visitor is
                persisted beyond short-lived operational logs.
              </li>
            </ol>
          </Topic>
          <Topic id="grounding" status="planned" title="AI grounding">
            <p className="mt-4 leading-[1.8] text-ink-soft">
              The assistant will not answer from the model’s general knowledge
              of the world. Its prompt will contain the curated content plus
              explicit instructions: represent Oğuzhan accurately, cite only
              what the material supports, and say “I don’t know” rather than
              improvise.
            </p>
          </Topic>
          <Topic
            id="hallucination"
            status="planned"
            title="Hallucination boundaries"
          >
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-accent/70">
              <li>
                No invented employers, dates, metrics, or credentials — if it is
                not in the curated content, it is not in the answer.
              </li>
              <li>
                No speculation about salary, availability, or private matters;
                those are redirected to email.
              </li>
              <li>
                Off-topic requests (general coding help, opinions on other
                people) are declined politely.
              </li>
              <li>
                The assistant always identifies itself as an AI assistant, never
                as Oğuzhan.
              </li>
            </ul>
          </Topic>
        </article>
      </section>
      <section id="limits" className="system-shot">
        <article>
          <small>03 / Boundaries</small>
          <h2>Where the system stops.</h2>
          <p>
            A real conversation needs clear limits on what the assistant can
            spend, remember and pass on to a person.
          </p>
          <Topic
            id="rate-limiting"
            status="planned"
            title="Rate limiting & abuse protection"
          >
            <p className="mt-4 leading-[1.8] text-ink-soft">
              Per-visitor and global rate limits, message-length caps, and a
              bounded conversation length. Suspicious traffic degrades
              gracefully to a static “please email instead” response rather than
              an error wall.
            </p>
          </Topic>
          <Topic id="cost" status="planned" title="Token & cost controls">
            <p className="mt-4 leading-[1.8] text-ink-soft">
              A personal site should have a boring bill. The design caps output
              tokens per reply, truncates conversation history sent to the
              model, and enforces a hard monthly budget — when it is reached,
              the assistant pauses for the month and says so honestly.
            </p>
          </Topic>
          <Topic id="privacy" status="planned" title="Privacy & data retention">
            <p className="mt-4 leading-[1.8] text-ink-soft">
              No accounts, no tracking pixels, no analytics. The one third-party
              request is on{" "}
              <span className="font-mono text-[0.875em]">/reading</span>, where
              book covers are loaded from Open Library. Today the{" "}
              <span className="font-mono text-[0.875em]">/ask</span> page has no
              backend at all — messages never leave the browser. Once live,
              conversations will be processed to generate the reply and retained
              at most briefly for operational debugging, with the exact
              retention window documented here before launch.
            </p>
          </Topic>
          <Topic id="handoff" status="future" title="Human handoff">
            <p className="mt-4 leading-[1.8] text-ink-soft">
              Some conversations should end with a person. A future iteration
              will let a visitor leave a message the assistant forwards to
              Oğuzhan by email — an explicit, consent-based handoff, not silent
              monitoring of the conversation.
            </p>
          </Topic>
          <Topic id="future" title="Future improvements">
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-accent/70">
              <li>
                Connect the assistant to a language model behind the guardrails
                above. <StatusBadge status="planned" />
              </li>
              <li>
                Full case-study pages for each project.{" "}
                <StatusBadge status="planned" />
              </li>
              <li>
                Streaming responses with visible grounding references.{" "}
                <StatusBadge status="future" />
              </li>
              <li>
                Human handoff to email. <StatusBadge status="future" />
              </li>
            </ul>
          </Topic>
        </article>
      </section>
    </div>
  );
}
