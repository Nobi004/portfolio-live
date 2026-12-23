import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AuraArchitecture } from "@/components/diagrams/aura-architecture";
import type { ProjectMeta } from "@/lib/projects";

// Projects without a screenshot show their existing diagram in the media area,
// so every card has the same structure and the cards line up.
const DIAGRAM_FALLBACK: Record<string, ReactNode> = {
  aura: <AuraArchitecture />,
};

export function ProjectCard({ project, headingLevel }: { project: ProjectMeta; headingLevel: 2 | 3 }) {
  const href = `/projects/${project.slug}`;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const media = project.image ? (
    <Image
      src={project.image}
      alt={`Screenshot of ${project.title}`}
      fill
      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
    />
  ) : (
    DIAGRAM_FALLBACK[project.slug] ?? null
  );

  return (
    <article className="project-card">
      <Heading className="project-card-title">
        <Link href={href}>{project.title}</Link>
      </Heading>
      <p className="project-card-outcome">{project.outcome ?? project.tagline}</p>
      <div className="project-card-media">{media}</div>
      <ul className="stack-list" aria-label={`Stack for ${project.title}`}>
        {project.stack.slice(0, 4).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="project-card-action">
        <Link href={href}>Read case study</Link>
      </p>
    </article>
  );
}
