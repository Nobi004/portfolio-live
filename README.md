# portfolio-live

Personal engineering portfolio — **Md. Mahmudun Nobi, AI Engineer (Agentic Systems & AI Architecture).**

Live: **https://mahamudunnobi.vercel.app**

Built with Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + MDX (`@next/mdx`) + Zod-typed content + Shiki. Deployed on Vercel from `main` (auto-deploy on push).

## Structure

- `src/app/` — routes: `/`, `/projects`, `/research`, `/writing`, `/about`, `/contact`, `/resume` (+ `[slug]` detail pages, `/sitemap.xml`, `/robots.txt`, OG image)
- `src/content/{projects,research,writing}/` — MDX case studies, research entries, articles (each exports zod-validated `metadata`)
- `src/lib/` — typed content loaders (`projects.ts`, `research.ts`, `writing.ts`) + site config (`site.ts`)
- `src/components/` — layout, diagrams, SEO primitives
- `docs/superpowers/plans/` — phased implementation plans

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run typecheck
npm run lint
npm run build    # full gate: typecheck + lint + build must pass
```

CI (`.github/workflows/ci.yml`) runs typecheck, lint, and build on every push/PR.

## Configuration

- `NEXT_PUBLIC_SITE_URL` — canonical site URL (production env is set in Vercel; defaults to `http://localhost:3000` for local dev). Used by metadata, sitemap, robots, and JSON-LD.

## Checks and scripts

- `npm run test` — Vitest unit tests for the assistant (parsing, validation, rate limiting, links).
- `npm run check-content` — fails if a published entry (`published: true`) in `src/content/` contains `DRAFT:`, `TODO` or placeholder contact text. Drafts may carry markers.
- `npm run proof` — headless screenshots and health checks of key routes at 375 and 1280 px in light and dark themes. Usage: `node scripts/proof.mjs <outDir> [baseUrl] [route ...]`; the default base URL is `http://localhost:3100`.
- `npm run build-resume` — renders `public/resume/resume.pdf` from `src/content/profile.json`. Not run by `next build`.
- Assistant regression suite — `.driftgate/suite.yaml` holds 13 Driftgate v0.2.0 cases for `/api/ask`, checked with deterministic assertions only. Start the production server first (`npm run build && npm start -p 3100`). Results can differ between runs; see `proof/F10/`.

## Content status

Unpublished entries (`published: false`, including the draft article `evaluate-agentic-ai`) are left out of listings, detail pages and the sitemap. Claims that still need owner confirmation, including the CareerOS "designed and built" wording, the resume PDF and the Driftgate role wording, are tracked in `docs/CONTENT_REQUIREMENTS.md`.
