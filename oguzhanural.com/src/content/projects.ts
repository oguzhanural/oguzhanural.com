/**
 * Selected work. Fields that only Oğuzhan can confirm carry `todo` values
 * instead of invented copy — components render those as visible markers.
 * Optional fields are left out, and their rows are not rendered, until the
 * facts are confirmed: no project dates are shown at the moment because the
 * exact months have not been supplied.
 */
export type ProjectField =
  | { kind: "text"; text: string }
  | { kind: "todo"; hint: string };

/** A link is listed only once its destination exists. */
export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  /** Project dates. Omit until exact months are confirmed. */
  timeframe?: ProjectField;
  summary: ProjectField;
  problem: ProjectField;
  role: ProjectField;
  decisions: ProjectField[];
  status: ProjectField;
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "kognitan-qr",
    index: "01",
    title: "Kognitan QR",
    summary: {
      kind: "text",
      text: "Kognitan QR started as one customer’s request for QR-based attendance and became a mobile-first, multi-tenant workforce product: QR attendance, field-duty tracking, leave management, attendance corrections, and payroll-ready timesheets.",
    },
    problem: {
      kind: "text",
      text: "Attendance tracking traditionally leans on dedicated card readers or biometric terminals: hardware to buy, install, and maintain at every entry point. QR check-in replaces the terminal with something every employee already carries. The work began as one customer’s request; instead of a one-off tool for one company, it was designed as a product that many organisations can share, which makes keeping each organisation’s people, roles, and records apart the central engineering problem.",
    },
    role: {
      kind: "text",
      text: "Co-founder and software engineer at Kognitan. I designed the architecture, a modular monolith in one repository with NestJS, TypeScript, PostgreSQL, and Drizzle ORM behind a Next.js web app and a Flutter mobile app, and built its authentication, authorization, and tenant provisioning.",
    },
    decisions: [
      {
        kind: "text",
        text: "The tenant is derived from the authenticated user on the server. A request cannot name the organisation it wants to act on, so tenant scope is never a value the client supplies.",
      },
      {
        kind: "text",
        text: "Every API is protected by an explicit permission, checked through reusable access guards over tenant-scoped roles, so access is decided in one place instead of endpoint by endpoint.",
      },
      {
        kind: "text",
        text: "Tenant isolation is covered by tests that run against a real PostgreSQL database, so the boundary is checked where it is enforced rather than against a mock.",
      },
      {
        kind: "text",
        text: "QR-based check-in replaces dedicated attendance terminals, trading specialised hardware for a software-level trust problem that can be controlled and improved over time.",
      },
    ],
    status: {
      kind: "text",
      text: "I built this as co-founder and software engineer at Kognitan, a role that ran from December 2025 to September 2026. The product was designed for release beyond the first customer; its current rollout is not described here.",
    },
    links: [],
  },
  {
    slug: "zumre",
    index: "02",
    title: "Zümre",
    summary: {
      kind: "text",
      text: "Zümre is an operations and reporting platform for an education organisation whose educators work in different cities. Educators manage their classes, students, attendance, and recurring reports through individual accounts, while administrators open reporting periods, review submitted material, and follow activity across the organisation from one dashboard.",
    },
    problem: {
      kind: "text",
      text: "Weekly, monthly, and annual reporting, attendance, student information, and photo-supported workshop reports were spread across separate tools and files, sent in by educators in different cities. Central administrators needed one reliable view of what was happening: which trainings were delivered, how many students participated, and whether educators had completed the work expected from them.",
    },
    role: {
      kind: "text",
      text: "I conceived the product and led a four-engineer team from client discovery and requirements through delivery; the initial release shipped in three months. I owned technical planning, reviews, releases, and customer communication, and wrote the majority of the API.",
    },
    decisions: [
      {
        kind: "text",
        text: "Attendance history survives student reordering. Before release, changing the order of students in a class turned out to put existing attendance records at risk. Attendance now points at a stable student identity, and a reorder is applied as a single transaction, so changing the order cannot detach or mix records that already exist.",
      },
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
        text: "Reports and uploaded material are attached to explicit users, report types, and reporting periods so submissions can be reviewed without different educators overwriting or mixing one another’s work.",
      },
    ],
    status: {
      kind: "text",
      text: "Released to the customer after the three-month initial delivery. The organisation it was built for operates across roughly two-thirds of Türkiye; that describes the customer’s reach, not measured use of Zümre, and no usage figures are published here.",
    },
    links: [],
  },
];
