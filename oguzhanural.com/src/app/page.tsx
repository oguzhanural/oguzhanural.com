// import { names } from "@/content/ocean";
import { MailLink, Icon } from "@/components/Icon";
import Leaves from "@/components/Leaves";
import Link from "next/link";
import Ocean from "@/components/Ocean";
import ProjectStudy from "@/components/home/ProjectStudy";
import { projects } from "@/content/projects";
import { profile as p } from "@/content/profile";
import { principles } from "@/content/principles";
import { site } from "@/content/site";
import { aiQuestions } from "@/content/ai-questions";

export default function Home() {
  return (
    <div className="voyage">
      <Ocean />
      <section data-scene="0" className="shore">
        <div className="prologue">
          <figure>
            <blockquote>
              “Look within. There’s a wellspring of strength in you, ready to
              rise whenever you look for it.”
            </blockquote>
            <figcaption>After Marcus Aurelius · Meditations VII.59</figcaption>
          </figure>
          {/* Archived name reveal. <div className="crests" aria-hidden="true">
            {[1, 0, 11, 4, 13].map((i) => (
              <span key={i}>{names[i]}</span>
            ))}
          </div> */}
          <div className="identity">
            <h1>{p.name}</h1>
            <p>
              I build the systems behind web and mobile products, from the APIs
              people use every day to the safeguards that keep their data intact
              when things go wrong.
            </p>
            <div className="actions">
              <a href="#work">Selected work</a>
              <a href={site.links.resume.href}>
                <Icon name="file" /> Résumé
              </a>
            </div>
          </div>
        </div>
      </section>
      <section id="becoming" data-scene="1">
        <small>01 / Becoming</small>
        <h2>{p.story.heading}</h2>
        <p>
          At every turn, I’ve kept learning, sharing what I know, and growing
          as a software engineer. Here are a few of the moments that shaped
          my life and career.
        </p>
        <details>
          <summary>Read my story</summary>
          {p.story.blocks.map((b) => (
            <p key={b.text}>{b.text}</p>
          ))}
        </details>
      </section>
      <div id="work">
        {projects.map((project, i) => (
          <section key={project.slug} data-scene={2 + i}>
            <small>02 / Selected work</small>
            <div className="actions">
              {projects.map((item) => (
                <a key={item.slug} href={"#project-" + item.slug}>
                  {item.title}
                </a>
              ))}
            </div>
            <ProjectStudy project={project} />
          </section>
        ))}
      </div>
      <section data-scene="4" id="principles">
        <small>03 / Engineering principles</small>
        {principles.map((item, i) => (
          <details name="principle" key={item.title} open={!i}>
            <summary>{item.title}</summary>
            <p>{item.body}</p>
          </details>
        ))}
      </section>
      <section data-scene="5" id="currently">
        <small>04 / Currently</small>
        {p.currently.focus.map((item, i) => (
          <details name="focus" key={item.area} open={!i}>
            <summary>{item.area}</summary>
            <p>{item.detail}</p>
          </details>
        ))}
        <details name="focus">
          <summary>AI workflow</summary>
          <p>{p.currently.workflow}</p>
        </details>
        <Link href="/reading">Reading</Link>
      </section>
      <section data-scene="6">
        <small>05 / Explore</small>
        <Link className="portal" href="/reading">
          <Leaves />
          <strong>Reading</strong>
        </Link>
      </section>
      <section data-scene="7">
        <small>06 / Conversation</small>
        <Link className="portal" id="ask" href="/ask">
          Ask
        </Link>
        <p>Local preview · AI is not connected yet.</p>
        <Link href={{ pathname: "/ask", query: { q: aiQuestions[0] } }}>
          {aiQuestions[0]}
        </Link>
      </section>
      <section data-scene="8">
        <div className="keys" aria-hidden="true">
          {Array.from({ length: 25 }, (_, i) => {
            const midi = 48 + i;
            const black = [1, 3, 6, 8, 10].includes(midi % 12);
            return (
              <i key={i} data-midi={midi} className={black ? "sharp" : ""}>
                {midi.toString(2).padStart(8, "0").repeat(6)}
              </i>
            );
          })}
        </div>
        <div className="score-title">
          <small>07 / Behind the scenes</small>
          <Link className="portal" id="colophon" href="/how-it-works">
            How it works
          </Link>
          <small>Beethoven · Moonlight Sonata · I</small>
        </div>
      </section>
      <section data-scene="9" id="contact" tabIndex={-1}>
        <small>08 / Contact</small>
        <h2>Good systems begin with good conversations.</h2>
        <MailLink />
        <div className="actions">
          {Object.values(site.links).map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
          <a href="#main">Back to top</a>
        </div>
      </section>
    </div>
  );
}
