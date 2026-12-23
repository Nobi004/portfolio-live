// Renders the one-page ATS-readable resume from src/content/profile.json.
// Usage: npm run build-resume [-- --html-out <file.html>]
// Writes public/resume/resume.pdf. Not run by `next build`.
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const profilePath = path.join(root, "src", "content", "profile.json");
const outDir = path.join(root, "public", "resume");
const pdfPath = path.join(outDir, "resume.pdf");

const args = process.argv.slice(2);
const htmlOutIdx = args.indexOf("--html-out");
const htmlOut = htmlOutIdx >= 0 ? path.resolve(args[htmlOutIdx + 1]) : null;

const profile = JSON.parse(await readFile(profilePath, "utf8"));

// En dashes are written as hyphens: Chromium's PDF text map extracts U+2013 as garbage in some tools.
const esc = (value) =>
  String(value)
    .replace(/\u2013/g, "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const NAME = "Md. Mahmudun Nobi";
const TITLE = "AI Engineer / Forward Deployed Engineer";
const CONTACT = [
  { text: "mdmnb435@gmail.com", href: "mailto:mdmnb435@gmail.com" },
  { text: "Dhaka, Bangladesh (UTC+6)" },
  { text: "github.com/Nobi004", href: "https://github.com/Nobi004" },
  { text: "linkedin.com/in/nobi004", href: "https://linkedin.com/in/nobi004" },
  { text: "mahamudunnobi.vercel.app", href: "https://mahamudunnobi.vercel.app" },
];

// Resume-style summary (no first person), then the owner-approved availability line.
const SUMMARY =
  "AI engineer based in Dhaka, Bangladesh, building LLM systems end to end: agents, retrieval-augmented generation, document AI, and the backend and deployment around them. Has run client delivery from first call to handoff.";

const PUBLICATIONS = [
  {
    title:
      "An Interpretable Attention-Guided Hybrid Framework for Power Line Insulator Fault Detection",
    venue: "IEEE ICEESI 2026",
    role: "First author",
    doi: "10.1109/iceesi68020.2026.11583598",
  },
  {
    title:
      "WBFVD: A UNet-Based Deep Learning Model for True-to-Color Image Colorization of White-Background Fruits & Vegetables Dataset",
    venue: "IEEE NCIM 2025",
    role: "Co-author",
    doi: "10.1109/ncim65934.2025.11160093",
  },
];

const contactHtml = CONTACT.map((item) =>
  item.href
    ? `<a href="${esc(item.href)}">${esc(item.text)}</a>`
    : esc(item.text),
).join(' <span class="sep">|</span> ');

const experienceHtml = profile.experience
  .map((job) => {
    const heading = job.org ? `${job.title}, ${job.org}` : job.title;
    const points = job.points
      .map((p) => `<li>${esc(p.text)}</li>`)
      .join("");
    return `<div class="job">
  <div class="row"><span class="strong">${esc(heading)}</span><span class="dates">${esc(job.dates)}</span></div>
  <div class="place">${esc(job.place)}</div>
  <ul>${points}</ul>
</div>`;
  })
  .join("\n");

const publicationsHtml = PUBLICATIONS.map(
  (pub) => `<div class="pub">
  <div>${esc(pub.title)}</div>
  <div class="place">${esc(pub.venue)}. ${esc(pub.role)}. DOI: <a href="https://doi.org/${esc(pub.doi)}">${esc(pub.doi)}</a></div>
</div>`,
).join("\n");

const skillsHtml = profile.skills
  .map(
    (s) => `<p class="skill"><span class="strong">${esc(s.group)}:</span> ${esc(s.items)}</p>`,
  )
  .join("\n");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(NAME)} - Resume</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  html, body { background: #fff; color: #000; }
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9.5pt;
    line-height: 1.32;
  }
  a { color: #000; text-decoration: underline; }
  h1 { font-size: 19pt; margin: 0; line-height: 1.1; }
  .title { font-size: 11pt; margin: 2pt 0 0; }
  .contact { font-size: 8.8pt; margin: 4pt 0 0; }
  .sep { color: #000; }
  h2 {
    font-size: 10pt;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 9pt 0 4pt;
    padding-bottom: 1.5pt;
    border-bottom: 0.6pt solid #000;
  }
  p { margin: 0; }
  .strong { font-weight: bold; }
  .row { display: flex; justify-content: space-between; gap: 8pt; }
  .dates { white-space: nowrap; }
  .place { font-style: italic; }
  .job { margin-bottom: 5pt; }
  ul { margin: 2pt 0 0; padding-left: 14pt; }
  li { margin: 0 0 1.5pt; }
  .pub { margin-bottom: 4pt; }
  .skill { margin-bottom: 2pt; }
  .edu { margin: 0; }
</style>
</head>
<body>
<header>
  <h1>${esc(NAME)}</h1>
  <p class="title">${esc(TITLE)}</p>
  <p class="contact">${contactHtml}</p>
</header>
<main>
  <section>
    <h2>Summary</h2>
    <p>${esc(SUMMARY)} ${esc(profile.availability)}</p>
  </section>
  <section>
    <h2>Experience</h2>
    ${experienceHtml}
  </section>
  <section>
    <h2>Publications</h2>
    ${publicationsHtml}
  </section>
  <section>
    <h2>Skills</h2>
    ${skillsHtml}
  </section>
  <section>
    <h2>Education</h2>
    <p class="edu">${esc(profile.education)}</p>
  </section>
</main>
</body>
</html>
`;

if (htmlOut) {
  await mkdir(path.dirname(htmlOut), { recursive: true });
  await writeFile(htmlOut, html, "utf8");
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: "14mm", right: "15mm", bottom: "14mm", left: "15mm" },
  });
} finally {
  await browser.close();
}

// Count page objects in the PDF without adding a parser dependency.
const pdfBytes = await readFile(pdfPath);
const pdfText = pdfBytes.toString("latin1");
const pageCount = (pdfText.match(/\/Type\s*\/Page\b/g) || []).length;
if (pageCount !== 1) {
  console.error(`resume.pdf has ${pageCount} pages; expected exactly 1. Trim content in profile.json or the layout.`);
  process.exit(1);
}
console.log(`Wrote ${path.relative(root, pdfPath)} (${pageCount} page, ${pdfBytes.length} bytes).`);
