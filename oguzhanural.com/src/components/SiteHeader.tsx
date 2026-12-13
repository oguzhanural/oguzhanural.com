import Link from "next/link";
import { site } from "@/content/site";

/**
 * Quiet top navigation. No JavaScript: the few links simply wrap
 * on narrow screens instead of hiding behind a menu button.
 */
function NavigationLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const className =
    "font-mono text-sm tracking-[0.03em] text-ink-soft underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent hover:underline hover:decoration-accent/50";
  // Native document fragments also work when the current URL already has this hash.
  return href.startsWith("/#") ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
export default function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-content flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-6 py-5 md:px-10">
        <Link
          href="/"
          className="font-display text-lg tracking-tight transition-colors duration-[var(--duration-fast)] hover:text-accent"
        >
          <span aria-label={site.name} className="font-bold tracking-[-.09em]">
            OU
          </span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
            {site.nav.map((item) => (
              <li key={item.href}>
                <NavigationLink href={item.href}>{item.label}</NavigationLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
