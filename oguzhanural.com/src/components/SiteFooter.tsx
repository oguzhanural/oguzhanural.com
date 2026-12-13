import Link from "next/link";
import { site } from "@/content/site";
import { Icon, MailLink } from "./Icon";
export default function SiteFooter() {
  return (
    <footer className="atlas">
      <div>
        <Link href="/" className="signature">
          Oğuzhan Ural
        </Link>
        <p>Senior Software Engineer</p>
        <MailLink />
      </div>
      <nav aria-label="Portfolio">
        <h2>Portfolio</h2>
        <Link href="/#becoming">My story</Link>
        <Link href="/#work">Selected work</Link>
        <Link href="/#principles">Principles</Link>
        <Link href="/#currently">Currently</Link>
      </nav>
      <nav aria-label="Explore">
        <h2>Explore</h2>
        <Link href="/reading">
          <Icon name="book" />
          Reading
        </Link>
        <Link href="/ask">
          <Icon name="chat" />
          Ask
        </Link>
        <Link href="/how-it-works">
          <Icon name="code" />
          How it works
        </Link>
      </nav>
      <nav aria-label="Connect">
        <h2>Connect</h2>
        {Object.values(site.links).map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="copyright">
        © {new Date().getFullYear()} {site.name}
        <a href="#main">Back to top</a>
      </div>
    </footer>
  );
}
