<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Portfolio project rules

Read `PORTFOLIO_PLAN.md` and the relevant documents under `docs/` before changes. The existing application is the starting point; do not scaffold over it. The planning pass adds documentation only. Implement subsequent phases when requested.

- Preserve the generated Next.js rules above. Follow the installed framework documentation, not assumptions about earlier releases.
- Keep pages and MDX rendering on the server by default; use small client components for interaction.
- Maintain the existing `src/app`, `src/content`, `src/lib`, and `src/components` organization. Validate content metadata with Zod and keep slugs consistent.
- Never invent employment, authorship, publication status, adoption, benchmarks, project ownership, or shipped capabilities. Existing copy is not proof. Track unresolved claims in `docs/CONTENT_REQUIREMENTS.md`.
- Distinguish implemented features, experiments, and planned work. Publish only approved public material; use anonymized evidence for restricted work.
- Draft content must be excluded from production routes, listings, metadata, structured data, and sitemaps once publication gating is implemented. A `DRAFT:` string alone does not prevent publication.
- Favor editorial typography, readable diagrams, restrained interactions, and accessible dark/light themes. Avoid decorative AI imagery, skill percentages, invented counters, and autoplay media.
- Keep contact and resume access direct. Do not add authentication, a database, a chatbot, or a contact backend without a task that requires it.
- For application changes, run `npm run typecheck`, `npm run lint`, and `npm run build`; report actual results. Add focused tests for meaningful behavior such as publication gating and invalid slugs. Documentation-only changes need document/link checks, not application tests.
- Verify responsive layouts, keyboard navigation, focus, reduced motion, and both themes for visual changes. Do not claim accessibility or performance scores without measurements.
- Never commit secrets or enable analytics that captures contact content. Do not push or deploy as part of a local documentation task; the README reports automatic deployment from `main`.
