import Link from "next/link";
import { profile } from "@/content/profile";
import { site, type ExternalLink } from "@/content/site";

function FooterLink({ link }: { link: ExternalLink }) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-mono text-[0.8125rem] text-muted transition-colors duration-[var(--duration-fast)] hover:text-accent"
    >
      {link.label}
    </a>
  );
}

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-section border-t border-line">
      <div className="mx-auto max-w-content px-6 py-12 md:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-6">
          <div>
            <p className="font-display text-lg tracking-tight">{site.name}</p>
            <p className="mt-1 max-w-prose text-sm text-muted">
              {profile.title}. This website is itself a project —{" "}
              <Link
                href="/how-it-works"
                className="underline decoration-line-strong underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent hover:decoration-accent"
              >
                here is how it works
              </Link>
              .
            </p>
          </div>
          <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <li>
              <a
                href={`mailto:${site.email}`}
                className="font-mono text-[0.8125rem] text-muted transition-colors duration-[var(--duration-fast)] hover:text-accent"
              >
                Email
              </a>
            </li>
            <li>
              <FooterLink link={site.links.github} />
            </li>
            <li>
              <FooterLink link={site.links.linkedin} />
            </li>
            <li>
              <FooterLink link={site.links.writing} />
            </li>
          </ul>
        </div>
        <p className="mt-10 font-mono text-xs tracking-[0.08em] text-muted">
          © {year} {site.name}
        </p>
      </div>
    </footer>
  );
}
