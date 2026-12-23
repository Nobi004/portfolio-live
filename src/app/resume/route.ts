import { existsSync } from "node:fs";
import { notFound, redirect } from "next/navigation";
import path from "node:path";

export function GET() {
  const filePath = path.join(process.cwd(), "public", "resume", "resume.pdf");
  if (!existsSync(filePath)) {
    // No approved resume published yet: honest 404, not a placeholder file.
    notFound();
  }
  redirect("/resume/resume.pdf");
}
