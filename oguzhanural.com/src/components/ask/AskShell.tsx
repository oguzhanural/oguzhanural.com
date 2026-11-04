"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

type Message = {
  id: number;
  author: "visitor" | "assistant";
  text: string;
};

const MOCK_REPLY =
  "The assistant is not connected to a language model yet — this page is the finished interface for a system still being built. When it goes live, answers will be grounded in curated material about Oğuzhan's projects and working style. Until then, email is the reliable channel.";

/**
 * Static conversation surface. All interaction is local: sending a message
 * appends it and a fixed reply explaining that no model is connected.
 * Layout is a flex column — transcript grows, composer stays attached
 * at the bottom of the frame.
 */
export default function AskShell({ suggestions }: { suggestions: string[] }) {
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(() => searchParams.get("q") ?? "");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(0);

  function send() {
    const text = input.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, author: "visitor", text },
      { id: nextId.current++, author: "assistant", text: MOCK_REPLY },
    ]);
    setInput("");
    inputRef.current?.focus();
  }

  function pickSuggestion(question: string) {
    setInput(question);
    inputRef.current?.focus();
  }

  return (
    <>
      <section
        aria-label="Conversation with Oğuzhan’s AI assistant"
        className="mx-auto flex w-full max-w-[60rem] flex-col border border-line bg-paper-raised/60 min-h-[26rem] md:min-h-[clamp(34rem,68svh,42rem)]"
      >
        <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-b border-line px-5 py-3.5 md:px-7">
          <p className="font-mono text-xs tracking-[0.14em] text-ink-soft uppercase">
            Oğuzhan’s AI assistant
            <span className="ml-3 normal-case tracking-normal text-muted">
              — an assistant, not Oğuzhan himself
            </span>
          </p>
          <p className="flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-muted">
            <span
              aria-hidden="true"
              className="inline-block size-1.5 rounded-full border border-accent"
            />
            Not yet connected
          </p>
        </header>

        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation transcript"
          className="flex-grow px-5 py-7 md:px-7 md:py-8"
        >
          {messages.length === 0 ? (
            <div className="flex h-full max-w-prose flex-col justify-center">
              <p className="font-display text-xl italic leading-relaxed text-muted">
                A blank page is not empty. It is waiting.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Ask about the projects, the technical decisions behind them,
                how Oğuzhan works, or what he is interested in building. Right
                now every message receives the same honest placeholder reply.
              </p>
            </div>
          ) : (
            <ul className="space-y-7">
              {messages.map((message) => (
                <li key={message.id} className="max-w-prose">
                  <p className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
                    {message.author === "visitor" ? "You" : "Assistant"}
                  </p>
                  <p
                    className={`mt-2 text-[0.9375rem] leading-[1.8] ${
                      message.author === "assistant"
                        ? "border-l-2 border-accent/50 pl-4 text-ink-soft"
                        : "text-ink"
                    }`}
                  >
                    {message.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {messages.length === 0 ? (
          <div className="px-5 pb-7 md:px-7">
            <h2 className="font-mono text-xs tracking-[0.14em] text-muted uppercase">
              Try asking
            </h2>
            <ul className="mt-4 grid gap-x-10 gap-y-3 md:grid-cols-2">
              {suggestions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => pickSuggestion(question)}
                    className="w-full border-b border-line pb-3 text-left text-sm leading-relaxed text-ink-soft transition-colors duration-[var(--duration-fast)] hover:text-accent"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <form
          className="mt-auto border-t border-line px-5 py-4 md:px-7"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <label htmlFor="ask-input" className="sr-only">
            Your question
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              id="ask-input"
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              rows={2}
              placeholder="Ask about a project, a decision, a way of working…"
              className="w-full resize-none border border-line bg-paper px-4 py-3 text-[0.9375rem] leading-relaxed placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 border border-accent px-6 py-3 font-mono text-[0.8125rem] tracking-[0.08em] text-accent transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-paper disabled:cursor-not-allowed disabled:border-line disabled:text-muted"
              disabled={!input.trim()}
            >
              Send
            </button>
          </div>
        </form>
      </section>

      <p className="mx-auto mt-5 w-full max-w-[60rem] text-xs leading-relaxed text-muted">
        Privacy — nothing you type here is sent or stored anywhere; this
        interface has no backend yet. When the assistant goes live, how
        conversations are handled and retained will be documented on{" "}
        <a
          href="/how-it-works"
          className="underline decoration-line-strong underline-offset-2 hover:text-accent"
        >
          How this website works
        </a>
        .
      </p>
    </>
  );
}
