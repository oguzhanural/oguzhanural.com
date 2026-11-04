export type NavItem = {
  label: string;
  href: string;
};

export type ExternalLink = {
  label: string;
  href: string;
};

export const site = {
  name: "Oğuzhan Ural",
  domain: "oguzhanural.com",
  url: "https://oguzhanural.com",
  title: "Oğuzhan Ural — Software Engineer",
  description:
    "Software engineer building reliable backend systems and thoughtful digital products. Explore selected work, engineering decisions, and an AI-assisted portfolio experience.",
  email: "oguzhnural@gmail.com",
  nav: [
    { label: "Work", href: "/#work" },
    { label: "Ask", href: "/ask" },
    { label: "How it works", href: "/how-it-works" },
    { label: "Contact", href: "/#contact" },
  ] satisfies NavItem[],
  links: {
    github: {
      label: "GitHub",
      href: "https://github.com/oguzhanural",
    },
    linkedin: {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/oguzhanural",
    },
    writing: {
      label: "Writing",
      href: "https://medium.com/@oguzhanural",
    },
    resume: {
      label: "Résumé",
      href: "/resume-oguzhan-ural.pdf",
    },
  } satisfies Record<string, ExternalLink>,
} as const;
