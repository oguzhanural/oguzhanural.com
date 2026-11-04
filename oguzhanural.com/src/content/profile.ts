/** Approved biography content, shared by the site and future assistant. */
export type StoryBlock = { type: "text"; text: string };

export const profile = {
  name: "Oğuzhan Ural",
  role: "Software engineer building reliable systems and thoughtful digital products.",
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
        text: "Today I am the founder of Kognitan, a name I created to give my freelance and collaborative product work a professional identity. It is a home for the work I build independently; it is not the limit of where I want to go. I am actively looking for a full-time software engineering role where I can become part of a larger team and help build products used by hundreds of thousands — or millions — of people. My current focus is backend systems, architecture, authentication and authorization, cloud deployment, production reliability, and learning how to use AI as a serious engineering tool rather than a shortcut.",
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
      "Areas holding my attention right now — not a skills inventory, just where the work is pointed.",
    workflow:
      "I actively use AI tools and models including ChatGPT, Claude, Claude Code, Codex, Cursor, and Gemini for different parts of research, implementation, review, and learning. I am also beginning to evaluate open-source models as part of that workflow.",
    focus: [
      "Production-ready backend architecture",
      "Authentication and authorization",
      "Cloud deployment and CI/CD",
      "AI-assisted product experiences",
    ],
  },
} as const;
