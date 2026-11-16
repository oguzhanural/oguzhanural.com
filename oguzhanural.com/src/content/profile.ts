/** Approved biography content, shared by the site and future assistant. */
export type StoryBlock = { type: "text"; text: string };

export const profile = {
  name: "Oğuzhan Ural",
  title: "Senior Software Engineer",
  role: "I build web and mobile products, with a focus on backend systems and production reliability.",
  poeticLine: "Some paths are drawn with a ruler. This one was drawn by hand.",
  story: {
    label: "Becoming",
    heading: "I did not arrive here in a straight line.",
    blocks: [
      {
        type: "text",
        text: "Every engineer has a version of the story where the plan works on the first attempt. This is not that story, and I have stopped wishing it were. The detours are where most of the learning happened.",
      },
      {
        type: "text",
        text: "My interest in computer engineering began before I understood what the job actually was. When I was in third grade, a friend just one year older told me he wanted to become a computer engineer. I remember deciding that I wanted the same. The reason became clearer much later; the direction came first.",
      },
      {
        type: "text",
        text: "What stayed constant was the practice: build something, watch it break, understand why, build it better. Somewhere along the way, uncertainty stopped feeling like an interruption of the work and became part of its texture.",
      },
      {
        type: "text",
        text: "When I entered university, my first year was an English preparatory year. Even then, I would go to the computer labs where I knew I would later take classes and join software events there. That curiosity eventually led me to become one of the founders of the university’s free software community. I cared about what happened outside the syllabus as much as what happened inside it. There were difficult semesters and uneven stretches, as there are for most students. Progress did not happen with my hands in my pockets.",
      },
      {
        type: "text",
        text: "The habit that started in that free software community, building things nobody had assigned, carried into work. Between 2021 and 2023 I founded, built, launched, and sold an independent SaaS product, doing the engineering, the delivery, and the customer conversations myself. From December 2025 to September 2026 I was co-founder and software engineer at Kognitan, where most of what I learned sits in two products: Kognitan QR, a multi-tenant workforce product that began as one customer’s request, and Zümre, an operations platform for educators working in different cities.",
      },
      {
        type: "text",
        text: "I am looking for a full-time software engineering role where I can become part of a larger team and help build products used by hundreds of thousands — or millions — of people. My attention is on backend systems, distributed systems, and production reliability, and on learning how to use AI as a serious engineering tool rather than a shortcut.",
      },
      {
        type: "text",
        text: "The line is not straight. It is, however, still moving.",
      },
    ] satisfies StoryBlock[],
  },
  currently: {
    label: "Currently",
    intro:
      "Three areas I am studying and practising through hands-on projects right now. This is where the work is pointed, not a skills inventory.",
    workflow:
      "I actively use AI tools and models including ChatGPT, Claude, Claude Code, Codex, Cursor, and Gemini for different parts of research, implementation, review, and learning. I am also beginning to evaluate open-source models as part of that workflow.",
    focus: [
      {
        area: "Distributed systems",
        detail:
          "Queues, event delivery, and change data capture, practised on AWS with ECS, Fargate, Lambda, and SQS, plus Svix and Debezium.",
      },
      {
        area: "Observability",
        detail:
          "Instrumenting services with OpenTelemetry and reading them through Prometheus, Grafana, Datadog, and CloudWatch.",
      },
      {
        area: "Reliability",
        detail: "Load testing, incident response, and safe rollout practices.",
      },
    ],
    reading: {
      label: "Reading",
      href: "/reading",
      note: "The books behind this study are on the reading list.",
    },
  },
} as const;
