/**
 * Selected work. Fields that only Oğuzhan can confirm carry `todo` values
 * instead of invented copy — components render those as visible markers.
 */
export type ProjectField =
  | { kind: "text"; text: string }
  | { kind: "todo"; hint: string };

export type ProjectLink = {
  label: string;
  /** null renders as a clearly marked pending link, not a dead anchor. */
  href: string | null;
  status?: string;
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  timeframe: ProjectField;
  summary: ProjectField;
  problem: ProjectField;
  role: ProjectField;
  decisions: ProjectField[];
  status: ProjectField;
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "qr-pdks",
    index: "01",
    title: "QR PDKS",
    timeframe: { kind: "text", text: "December 2025 — Present" },
    summary: {
      kind: "text",
      text: "QR PDKS is a multi-tenant workforce attendance product built around QR-based check-in, tenant-scoped access, and a production-minded backend foundation. It is designed to remove the need for dedicated attendance hardware while keeping identity, authorization, and operational boundaries explicit.",
    },
    problem: {
      kind: "text",
      text: "Attendance tracking traditionally leans on dedicated card readers or biometric terminals: hardware to buy, install, and maintain at every entry point. QR PDKS replaces the terminal with something every employee already carries.",
    },
    role: {
      kind: "text",
      text: "Project lead and full-stack software engineer. I plan the roadmap and tasks, coordinate technical and product decisions with the team, contribute directly to implementation, and built the team’s working integrations across Linear, Slack, and GitHub.",
    },
    decisions: [
      {
        kind: "text",
        text: "QR-based check-in replaces dedicated attendance terminals, trading specialised hardware for a software-level trust problem that can be controlled and improved over time.",
      },
      {
        kind: "text",
        text: "Tenant scope and authorization are treated as application boundaries rather than values supplied by the client, keeping organisation-level data isolation explicit throughout the backend.",
      },
      {
        kind: "text",
        text: "Delivery is organised around small tasks, branch-per-task development, automated verification, code review, and manual API validation before merge so architectural changes remain reviewable and reversible.",
      },
    ],
    status: {
      kind: "text",
      text: "In active development, with the product being delivered incrementally through small, reviewed, and tested stages. The team is currently preparing for its first customer rollout.",
    },
    links: [
      { label: "Case study", href: null, status: "in progress" },
    ],
  },
  {
    slug: "zumre",
    index: "02",
    title: "Zümre",
    timeframe: { kind: "todo", hint: "Confirm Zümre project dates" },
    summary: {
      kind: "text",
      text: "Zümre is a production operations and reporting platform for educators working across multiple cities within the same organisation. Educators manage their classes, students, attendance, and recurring reports through individual accounts, while administrators open reporting periods, review submitted material, and analyse organisation-wide activity from a central dashboard.",
    },
    problem: {
      kind: "text",
      text: "Weekly, monthly, and annual reporting, attendance, student information, and other operational responsibilities were spread across separate tools and files. Central administrators needed one reliable view of what was happening across cities: which trainings were delivered, how many students participated, and whether educators had completed the work expected from them.",
    },
    role: {
      kind: "text",
      text: "I conceived and planned the product, formed the development team, led the technical and architectural direction, contributed directly to implementation, and coordinated delivery through Linear, Slack, and GitHub.",
    },
    decisions: [
      {
        kind: "text",
        text: "Each educator works through an individual account with clear ownership boundaries around their classes, students, attendance, and operational data.",
      },
      {
        kind: "text",
        text: "Reporting periods are opened centrally by administrators, giving weekly, monthly, and annual responsibilities a defined lifecycle instead of relying on ad-hoc file sharing.",
      },
      {
        kind: "text",
        text: "The admin experience consolidates cross-city attendance, training, reporting, and completion data into a single operational view for management.",
      },
      {
        kind: "text",
        text: "Reports and uploaded material are attached to explicit users, report types, and reporting periods so submissions can be reviewed without different educators overwriting or mixing one another’s work.",
      },
    ],
    status: {
      kind: "text",
      text: "In production and actively used by educators and administrators across multiple cities.",
    },
    links: [
      { label: "Case study", href: null, status: "in progress" },
    ],
  },
];
