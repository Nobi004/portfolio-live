import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { PageShell } from "@/components/layout/page-shell";
import { DeliverySteps } from "@/components/content/delivery-steps";
import profile from "@/content/profile.json";

type Job = {
  title: string;
  org: string;
  place: string;
  dates: string;
  points: Array<{ text: string; link?: string }>;
};

const experience = profile.experience as Job[];

export const metadata: Metadata = {
  title: "About",
  description: profile.summary,
};

export default function AboutPage() {
  return (
    <PageShell>
      <PageHero kicker="Md. Mahmudun Nobi" title="About" />
      <article className="prose-stock">
        <div className="portrait about-photo">
          <Image
            src="/portrait.webp"
            alt="Portrait of Md. Mahmudun Nobi"
            width={960}
            height={960}
            sizes="(min-width: 640px) 260px, 180px"
          />
        </div>
        <p>{profile.summary}</p>
        <p>
          <strong>{profile.availability}</strong> <Link href="/contact">Get in touch</Link>.
        </p>

        <h2>Experience</h2>
        <ul className="entry-list">
          {experience.map((job) => (
            <li key={`${job.title}-${job.dates}`}>
              <h3>
                {job.title}
                {job.org ? `, ${job.org}` : ""}
              </h3>
              <p className="entry-meta">
                {job.place} · {job.dates}
              </p>
              <ul>
                {job.points.map((point) => (
                  <li key={point.text}>
                    {point.text}
                    {point.link ? (
                      <>
                        {" "}
                        <Link href={point.link}>Case study</Link>
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <h2>How I deliver</h2>
        <DeliverySteps />

        <h2>Skills</h2>
        <ul>
          {profile.skills.map((s) => (
            <li key={s.group}>
              <strong>{s.group}:</strong> {s.items}
            </li>
          ))}
        </ul>

        <h2>Education</h2>
        <p>{profile.education}</p>

        <h2>Publications</h2>
        <ul>
          <li>
            <Link href="/research/insulator-fault-detection">
              An Interpretable Attention-Guided Hybrid Framework for Power Line Insulator Fault
              Detection
            </Link>{" "}
            (IEEE ICEESI 2026, first author)
          </li>
          <li>
            <Link href="/research/wbfvd-colorization">
              WBFVD: a UNet-based model for true-to-color colorization of a white-background fruits
              and vegetables dataset
            </Link>{" "}
            (IEEE NCIM 2025, co-author)
          </li>
        </ul>

        <p>
          Public code: <a href="https://github.com/Nobi004">github.com/Nobi004</a>.
        </p>
      </article>
    </PageShell>
  );
}
