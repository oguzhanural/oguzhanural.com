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
  title: "Oğuzhan Ural — Senior Software Engineer",
  description:
    "Senior Software Engineer building web and mobile products, with a focus on backend systems and production reliability. Selected work and the engineering decisions behind it.",
  email: "developer@oguzhanural.com",
  nav: [
    { label: "Work", href: "/#work" },
    { label: "Reading", href: "/reading" },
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
