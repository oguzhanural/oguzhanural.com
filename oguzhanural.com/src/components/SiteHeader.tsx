import Link from "next/link";
import { site } from "@/content/site";

/**
 * Quiet top navigation. No JavaScript: the few links simply wrap
 * on narrow screens instead of hiding behind a menu button.
 */
export default function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-content flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-6 py-5 md:px-10">
        <Link
          href="/"
          className="font-display text-lg tracking-tight transition-colors duration-[var(--duration-fast)] hover:text-accent"
        >
          {site.name}
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-1">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="font-mono text-sm tracking-[0.03em] text-ink-soft underline-offset-4 transition-colors duration-[var(--duration-fast)] hover:text-accent hover:underline hover:decoration-accent/50"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
