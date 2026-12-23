export const siteName = "Md. Mahmudun Nobi — AI Engineer";

export const siteDescription =
  "AI Engineer with forward-deployed experience: agents, RAG and document AI, from client discovery to deployment.";

// Set NEXT_PUBLIC_SITE_URL at deploy time (e.g. https://nobi.dev). Localhost fallback is dev-only.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
