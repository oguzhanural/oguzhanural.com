"use client";

import { useEffect, useRef, useState } from "react";

type Message = {
  id: number;
  author: "visitor" | "assistant";
  text: string;
};

const MOCK_REPLY =
  "The assistant is not connected to a language model yet — this page is the finished interface for a system still being built. When it goes live, answers will be grounded in curated material about Oğuzhan's projects and working style. Until then, email is the reliable channel.";

export default function AskShell({
  suggestions,
  initial,
}: {
  suggestions: string[];
  initial: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState(initial);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(0);

  function send() {
    const text = input.trim();
    if (!text) return;
    const id = nextId.current;
    nextId.current += 2;
    setMessages((prev) => [
      ...prev,
      { id, author: "visitor", text },
      { id: id + 1, author: "assistant", text: MOCK_REPLY },
    ]);
    setInput("");
    inputRef.current?.focus();
  }

  function pickSuggestion(question: string) {
    setInput(question);
    inputRef.current?.focus();
  }

  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  return (
    <section className="chat" data-empty={!messages.length}>
      <header>
        <span>Oğuzhan’s assistant</span>
        <button
          onClick={() => {
            setMessages([]);
            pickSuggestion("");
          }}
        >
          ＋ New chat
        </button>
      </header>
      {!messages.length && (
        <div className="greeting">
          <div className="signal" aria-hidden="true">
            {Array.from({ length: 25 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    8 +
                    38 *
                      Math.pow(Math.cos((i - 12) * 0.37), 2) *
                      (1 - Math.abs(i - 12) / 14),
                  animationDelay: -i * 0.14 + "s",
                }}
              />
            ))}
          </div>
          <h1>What would you like to know?</h1>
          <p>Explore Oğuzhan’s projects, decisions and engineering practice.</p>
        </div>
      )}
      <div ref={log} role="log" aria-label="Conversation">
        {messages.map((m) => (
          <div key={m.id} className={m.author}>
            {m.author === "assistant" && <b>OU ✧</b>}
            {m.text}
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          aria-label="Your question"
          ref={inputRef}
          value={input}
          rows={2}
          placeholder="Ask about Oğuzhan…"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button aria-label="Send message" disabled={!input.trim()}>
          ↑
        </button>
      </form>
      {!messages.length && (
        <div className="prompts">
          {suggestions.map((q) => (
            <button key={q} onClick={() => pickSuggestion(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      <p>Local preview · AI is offline · Messages stay in this tab</p>
    </section>
  );
}
