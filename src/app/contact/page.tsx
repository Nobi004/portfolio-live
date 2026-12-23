import { PageHero } from "@/components/layout/page-hero";
import { PageShell } from "@/components/layout/page-shell";

export default function ContactPage() {
  return (
    <PageShell>
      <PageHero kicker="Md. Mahmudun Nobi" title="Contact" />
      <article className="prose-stock">
        <p>The fastest way to reach me is by email.</p>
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
        </ul>
      </article>
    </PageShell>
  );
}
