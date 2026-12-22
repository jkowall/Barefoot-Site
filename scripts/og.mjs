// Makes the 1200 x 630 image that appears when a page is shared, one per page, in public/og.
// The text is the page's own <h1>, read from dist, so run `npm run build` first, then `npm run og`.
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
const out = join(root, "public", "og");
const require = createRequire(import.meta.url);
const data = (type, path) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const font = data("font/woff2", require.resolve("@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2"));
const cave = data("image/jpeg", join(root, "src", "assets", "hero-wide.jpg"));

const css = `
@font-face { font-family: "Barlow Condensed"; font-weight: 600; src: url(${font}); }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0e2d42; color: #fbf8f0; font: 600 34px/1.1 "Barlow Condensed"; }
.cave { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: right; mask-image: linear-gradient(to right, transparent 25%, #000 65%); }
.badge { position: absolute; right: 70px; top: 85px; height: 460px; }
.text { position: absolute; left: 70px; top: 0; bottom: 0; width: 580px; display: flex; flex-direction: column; justify-content: center; gap: 28px; }
h1 { font-size: 88px; line-height: 1; text-wrap: balance; }
p { color: #e3b873; }`;

mkdirSync(out, { recursive: true });
const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of readdirSync(dist, { recursive: true }).map(String).filter((name) => name.endsWith("index.html"))) {
  const slug = dirname(file) === "." ? "home" : dirname(file);
  const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(join(dist, file), "utf8"))?.[1]?.trim();
  if (!heading) throw new Error(`${file}: no <h1>`);
  const own = join(root, "src", "assets", "badges", `${slug}.png`);
  const badge = data("image/png", existsSync(own) ? own : join(root, "src", "assets", "badges", "family.png"));
  await page.setContent(`<!doctype html><html lang="en"><style>${css}</style>
    <img class="cave" alt="" src="${cave}"><img class="badge" alt="" src="${badge}">
    <div class="text"><h1>${heading}</h1><p>barefootdive.app</p></div></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, `${slug}.jpg`), type: "jpeg", quality: 82 });
}
await browser.close();
