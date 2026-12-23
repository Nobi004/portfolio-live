import Image from "next/image";
import Link from "next/link";
import { DeliverySteps } from "@/components/content/delivery-steps";
import { getAllPublishedProjectMeta } from "@/lib/projects";
import { getAllPublishedResearchMeta } from "@/lib/research";
import { getAllPublishedArticleMeta } from "@/lib/writing";

const PROJECT_ORDER = ["careeros", "driftgate", "aura"] as const;

const PROOF_STRIP = [
  { label: "14-person client delivery team", href: "/about" },
  { label: "Live product: CareerOS", href: "/projects/careeros" },
  { label: "First-author IEEE paper", href: "/research/insulator-fault-detection" },
  { label: "Open-source LLM eval CLI: Driftgate", href: "/projects/driftgate" },
] as const;

export default async function HomePage() {
  const [projects, research, articles] = await Promise.all([
    getAllPublishedProjectMeta(),
    getAllPublishedResearchMeta(),
    getAllPublishedArticleMeta(),
  ]);
  const hasWriting = articles.length > 0;
  const orderedProjects = PROJECT_ORDER.flatMap((slug) => {
    const project = projects.find((p) => p.slug === slug);
    return project ? [project] : [];
  });

  return (
    <div className="home">
      <section className="hero home-hero" aria-labelledby="hero-heading">
        <p className="hero-kicker mono">Md. Mahmudun Nobi / AI Engineer</p>
        <h1 id="hero-heading">I build AI systems and get them working for real clients.</h1>
        <p className="hero-sub">
          AI engineer with forward-deployed experience: I have run client discovery calls, scoped
          the work, led a 14-person delivery team, and built the agents, RAG and document AI
          myself.
        </p>
        <p className="hero-actions">
          <a href="/resume" className="button button-primary">
            Download resume
          </a>
          <Link href="/projects" className="button">
            See the work
          </Link>
          <a href="mailto:mdmnb435@gmail.com" className="button">
            Email me
          </a>
        </p>
        <p className="hero-note">
          Dhaka, Bangladesh (UTC+6) · Open to remote AI Engineer and Forward Deployed Engineer
          roles and to onsite or hybrid roles in Dhaka
        </p>
        <nav className="proof-strip" aria-label="Proof points">
          <ul>
            {PROOF_STRIP.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section className="home-section" aria-labelledby="projects-heading">
        <h2 id="projects-heading">Featured work</h2>
        <ul className="home-projects">
          {orderedProjects.map((p) => (
            <li key={p.slug} className="home-project">
              <h3>
                <Link href={`/projects/${p.slug}`}>{p.title}</Link>
              </h3>
              <p>{p.outcome ?? p.tagline}</p>
              {p.image ? (
                <div className="home-project-image">
                  <Image
                    src={p.image}
                    alt={`Screenshot of ${p.title}`}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                  />
                </div>
              ) : null}
              <ul className="stack-list" aria-label="Stack">
                {p.stack.slice(0, 4).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/projects">All projects</Link>
        </p>
      </section>

      <section className="home-section" aria-labelledby="deliver-heading">
        <h2 id="deliver-heading">How I deliver</h2>
        <DeliverySteps />
      </section>

      <section className="home-section" aria-labelledby="research-heading">
        <h2 id="research-heading">Research</h2>
        <ul className="entry-list">
          {research.map((entry) => (
            <li key={entry.slug}>
              <h3>
                <Link href={`/research/${entry.slug}`}>{entry.title}</Link>
              </h3>
              <p className="entry-meta">
                {[entry.venue, entry.year].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/research">All research</Link>
        </p>
      </section>

      <section className="home-section home-contact" aria-labelledby="contact-heading">
        <h2 id="contact-heading">Contact</h2>
        <ul className="contact-list">
          <li>
            Email: <a href="mailto:mdmnb435@gmail.com">mdmnb435@gmail.com</a>
          </li>
          <li>
            GitHub: <a href="https://github.com/Nobi004">github.com/Nobi004</a>
          </li>
          <li>
            LinkedIn: <a href="https://www.linkedin.com/in/nobi004/">linkedin.com/in/nobi004</a>
          </li>
          <li>
            Resume: <a href="/resume">Download resume</a>
          </li>
          {hasWriting ? (
            <li>
              Writing: <Link href="/writing">Writing archive</Link>
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
