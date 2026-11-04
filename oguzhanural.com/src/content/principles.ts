export type Principle = {
  title: string;
  body: string;
};

export const principles: Principle[] = [
  {
    title: "Clarity before complexity",
    body: "Complexity is sometimes necessary, but it should be earned. If a design cannot be explained simply, it usually is not finished yet.",
  },
  {
    title: "Security is part of the design",
    body: "Authentication, authorization, and data boundaries belong in the first sketch, not in a hardening sprint before release.",
  },
  {
    title: "Production changes the problem",
    body: "Real traffic, real data, and real failure modes rewrite assumptions. Systems should be built expecting to be corrected by reality.",
  },
  {
    title: "Architecture should be explainable",
    body: "If I cannot walk someone through a system on a whiteboard, the system — not the audience — has the problem.",
  },
  {
    title: "Tools should serve the problem",
    body: "Frameworks and libraries are means, not identity. The interesting question is never which tool, but why this one, here.",
  },
];
