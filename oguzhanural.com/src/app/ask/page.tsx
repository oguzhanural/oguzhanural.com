import type { Metadata } from "next";
import { Suspense } from "react";
import AskShell from "@/components/ask/AskShell";
import JourneyLine from "@/components/JourneyLine";
import { aiQuestions } from "@/content/ai-questions";

export const metadata: Metadata = {
  title: "Ask",
  description:
    "Ask Oğuzhan Ural's AI assistant about his projects, technical decisions, working style, and engineering interests.",
};

export default function AskPage() {
  return (
    <div className="mx-auto max-w-content px-6 pt-16 md:px-10 md:pt-24">
      <header className="max-w-prose">
        <p className="flex items-center gap-3 font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
          Ask Oğuzhan’s AI
        </p>
        <h1 className="mt-6 font-display text-[clamp(2rem,5vw,3.25rem)] leading-[1.1] tracking-tight text-balance">
          A conversation, on the record.
        </h1>
        <p className="mt-6 text-base leading-[1.8] text-ink-soft">
          You are talking with Oğuzhan’s AI assistant — not with Oğuzhan
          himself. It exists to answer questions about his projects, the
          technical decisions behind them, how he works, and what he is
          interested in building.
        </p>
      </header>

      <JourneyLine className="my-12 h-5 w-48 text-accent/50" />

      <Suspense fallback={null}>
        <AskShell suggestions={[...aiQuestions]} />
      </Suspense>
    </div>
  );
}
