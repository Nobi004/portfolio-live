import { PageHero } from "@/components/layout/page-hero";
import { PageShell } from "@/components/layout/page-shell";
import { ProjectCard } from "@/components/content/project-card";
import { getAllPublishedProjectMeta, orderShowcase } from "@/lib/projects";

export default async function ProjectsPage() {
  const projects = orderShowcase(await getAllPublishedProjectMeta());
  if (projects.length === 0) {
    return (
      <PageShell>
        <PageHero kicker="Md. Mahmudun Nobi" title="Projects" />
        <p>
          Engineering case studies are under technical review and will appear here once verified. In
          the meantime, see public code at <a href="https://github.com/Nobi004">GitHub</a>.
        </p>
      </PageShell>
    );
  }
  return (
    <PageShell>
      <PageHero kicker="Md. Mahmudun Nobi" title="Projects" />
      <ul className="project-grid">
        {projects.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} headingLevel={2} />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
