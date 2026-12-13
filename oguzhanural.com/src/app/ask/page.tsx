import type { Metadata } from "next";

import AskShell from "@/components/ask/AskShell";

import { aiQuestions } from "@/content/ai-questions";

export const metadata: Metadata = {
  title: "Ask",
  description:
    "Ask Oğuzhan Ural's AI assistant about his projects, technical decisions, working style, and engineering interests.",
};

export default async function AskPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  return (
    <AskShell
      initial={typeof q === "string" ? q : ""}
      suggestions={[...aiQuestions]}
    />
  );
}
