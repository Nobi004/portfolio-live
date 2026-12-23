// Screenshot and health proof for the portfolio.
// Usage: node scripts/proof.mjs <outDir> [baseUrl] [route ...]
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const DEFAULT_BASE = "http://localhost:3100";
const DEFAULT_ROUTES = [
  "/",
  "/projects",
  "/projects/aura",
  "/projects/careeros",
  "/research",
  "/about",
  "/contact",
];
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
];
const SCHEMES = ["light", "dark"];

const [, , outArg, ...rest] = process.argv;
if (!outArg) {
  console.error("Usage: node scripts/proof.mjs <outDir> [baseUrl] [route ...]");
  process.exit(1);
}

let baseUrl = DEFAULT_BASE;
let routes = rest;
if (routes.length && /^https?:\/\//.test(routes[0])) {
  baseUrl = routes.shift().replace(/\/$/, "");
}
if (routes.length === 0) routes = DEFAULT_ROUTES;

const outDir = path.resolve(outArg);
await mkdir(outDir, { recursive: true });

const slugFor = (route) =>
  route === "/" ? "home" : route.replace(/^\//, "").replace(/\/+/g, "-");

const browser = await chromium.launch();
const records = [];

try {
  for (const route of routes) {
    const slug = slugFor(route);
    for (const viewport of VIEWPORTS) {
      for (const scheme of SCHEMES) {
        const label = `${slug}-${viewport.width}-${scheme}`;
        const context = await browser.newContext({
          viewport,
          colorScheme: scheme,
        });
        await context.addInitScript((value) => {
          try {
            window.localStorage.setItem("theme", value);
          } catch {}
        }, scheme);

        const page = await context.newPage();
        const consoleErrors = [];
        const failedRequests = [];
        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        });
        page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));
        page.on("response", (res) => {
          if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
        });
        page.on("requestfailed", (req) => {
          failedRequests.push(`failed ${req.failure()?.errorText ?? "unknown"} ${req.url()}`);
        });

        const url = `${baseUrl}${route}`;
        let status = null;
        let error = null;
        const record = {
          route,
          slug,
          width: viewport.width,
          scheme,
          url,
          status: null,
          consoleErrors,
          failedRequests,
          horizontalOverflow: null,
          pageScreens: null,
          h1: null,
          files: {},
        };

        try {
          const response = await page.goto(url, { waitUntil: "load", timeout: 60000 });
          status = response ? response.status() : null;
          record.status = status;
          await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
          await page.waitForTimeout(1500);

          const metrics = await page.evaluate(() => {
            const doc = document.documentElement;
            const vh = window.innerHeight;
            const overflow = doc.scrollWidth > doc.clientWidth;
            const pageScreens = Number((doc.scrollHeight / vh).toFixed(2));

            const h1 = document.querySelector("h1");
            let h1Info = null;
            if (h1) {
              const rect = h1.getBoundingClientRect();
              const own = getComputedStyle(h1);
              let effectiveOpacity = 1;
              let node = h1;
              while (node) {
                effectiveOpacity *= Number(getComputedStyle(node).opacity);
                node = node.parentElement;
              }
              const displayed =
                own.display !== "none" &&
                own.visibility !== "hidden" &&
                rect.width > 0 &&
                rect.height > 0;
              h1Info = {
                text: (h1.textContent || "").trim().slice(0, 120),
                opacity: own.opacity,
                effectiveOpacity: Number(effectiveOpacity.toFixed(3)),
                visible: displayed && effectiveOpacity >= 0.99,
              };
            }
            return { overflow, pageScreens, h1: h1Info };
          });

          record.horizontalOverflow = metrics.overflow;
          record.pageScreens = metrics.pageScreens;
          record.h1 = metrics.h1;

          const foldName = `${label}-fold.png`;
          const fullName = `${label}-full.png`;
          await page.screenshot({ path: path.join(outDir, foldName), fullPage: false });
          await page.screenshot({ path: path.join(outDir, fullName), fullPage: true });
          record.files = { fold: foldName, full: fullName };
        } catch (err) {
          error = err.message;
          record.error = error;
        }

        records.push(record);
        await context.close();

        const h1Text = record.h1 ? (record.h1.visible ? "h1:ok" : "h1:HIDDEN") : "h1:none";
        const line = [
          label.padEnd(28),
          `status=${record.status ?? "ERR"}`,
          `consoleErr=${consoleErrors.length}`,
          `failed=${failedRequests.length}`,
          `overflow=${record.horizontalOverflow ?? "?"}`,
          `screens=${record.pageScreens ?? "?"}`,
          h1Text,
          error ? `ERROR: ${error.split("\n")[0]}` : "",
        ].join("  ");
        console.log(line);
      }
    }
  }
} finally {
  await browser.close();
}

const report = {
  generatedAt: new Date().toISOString(),
  baseUrl,
  routes,
  captures: records,
};
await writeFile(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
console.log(`\nWrote ${path.join(outDir, "report.json")} (${records.length} captures)`);
