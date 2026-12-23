import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { getPublishedProjectMeta } from "@/lib/projects";

// No generateStaticParams while no project is published: Cache Components
// rejects empty static-param lists. This route renders on demand and returns
// 404 for unpublished or unknown slugs. Re-add static params once the first
// case study is published.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const meta = await getPublishedProjectMeta((await params).slug);
    // The root layout template appends "— Md. Mahmudun Nobi".
    return { title: meta.title, description: meta.summary };
  } catch {
    return { title: "Project not found" };
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  let meta;
  try {
    meta = await getPublishedProjectMeta(slug);
  } catch {
    notFound();
  }
  const mod = await import(`@/content/projects/${slug}.mdx`);
  const Post = mod.default as (props: { components?: Record<string, ReactNode> }) => ReactNode;
  return (
    <PageShell>
    <article className="prose-stock">
      <div className="case-header">
      <p className="entry-meta">
        Case study · <span className="status-chip">{meta.status}</span>
      </p>
      <h1>{meta.title}</h1>
      <p>{meta.tagline}</p>
      <p>Role: {meta.role}</p>
      <p>Stack: {meta.stack.join(", ")}</p>
      {(meta.github || meta.demo) && (
        <ul className="case-links" aria-label="Project links">
          {meta.github && (
            <li>
              <a href={meta.github}>Source repository</a>
            </li>
          )}
          {meta.demo && (
            <li>
              <a href={meta.demo}>Live demo</a>
            </li>
          )}
        </ul>
      )}
      </div>
      <Post />
    </article>
    </PageShell>
  );
}
