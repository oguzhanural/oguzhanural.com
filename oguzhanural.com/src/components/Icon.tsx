import { site } from "@/content/site";
const icons = {
  mail: "M2 5h20v14H2z M2 6l10 8 10-8",
  file: "M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h4",
  book: "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15",
  chat: "M4 4h16v13H9l-5 4z M8 9h8 M8 12h5",
  code: "M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16",
};
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
export function MailLink() {
  return (
    <a
      className="mail-link"
      aria-label="Email Oğuzhan"
      title={site.email}
      href={"mailto:" + site.email}
    >
      <Icon name="mail" />
    </a>
  );
}
