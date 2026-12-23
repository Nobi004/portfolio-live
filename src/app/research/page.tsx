import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { PageShell } from "@/components/layout/page-shell";
import { formatCitation } from "@/lib/citation";
import { getAllPublishedResearchMeta } from "@/lib/research";

export default async function ResearchPage() {
  const entries = await getAllPublishedResearchMeta();
  return (
    <PageShell>
      <PageHero kicker="Md. Mahmudun Nobi" title="Research" />
      <ul className="entry-card-grid">
        {entries.map((e) => {
          const citation = formatCitation(e.venue, e.year);
          return (
            <li key={e.slug} className="entry-card surface">
              <Link href={`/research/${e.slug}`}>
                <h2>{e.title}</h2>
              </Link>
              <p>{e.tagline}</p>
              <p className="entry-meta">
                Status: {e.status}
                {citation ? ` · ${citation}` : ""}
              </p>
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}
