import type { Metadata } from "next";
import ReadingRoom from "@/components/reading/ReadingRoom";
import { books } from "@/content/reading";

export const metadata: Metadata = {
  title: "Reading",
  description:
    "Books Oğuzhan Ural is reading, has finished, or plans to read, mostly on distributed systems and running software in production.",
};

export default function ReadingPage() {
  return (
    <div className="pt-12 md:pt-16">
      <header className="mx-auto max-w-content px-6 md:px-10">
        <p className="flex items-center gap-3 font-mono text-[0.8125rem] tracking-[0.14em] text-muted uppercase">
          <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
          Reading
        </p>
        <h1 className="mt-5 font-display text-[clamp(2rem,5vw,3.25rem)] leading-[1.1] tracking-tight text-balance">
          The books behind the work.
        </h1>
        <p className="mt-4 max-w-prose text-base leading-[1.8] text-ink-soft">
          What I am reading, what I have finished, and what is next. Turn the
          wheel or switch to the list, and open a book for the details.
        </p>
      </header>

      <ReadingRoom books={books} />
    </div>
  );
}
