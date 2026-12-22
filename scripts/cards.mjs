// Makes the printable cards for /shops/: one 4 x 6 inch PDF and one QR code (SVG) per app, in
// public/cards. Run `npm run cards` after an app's name, summary, address, or notice changes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import QRCode from "qrcode";
import { apps } from "../src/data/apps.ts";

const root = join(import.meta.dirname, "..");
const out = join(root, "public", "cards");
const require = createRequire(import.meta.url);
const data = (type, path) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const font = (family, file, weight) =>
  `@font-face { font-family: "${family}"; font-weight: ${weight}; src: url(${data("font/woff2", require.resolve(file))}); }`;
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const css = `
${font("Barlow Condensed", "@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2", 600)}
${font("IBM Plex Sans", "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", 400)}
${font("IBM Plex Sans", "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", 600)}
@page { size: 4in 6in; margin: 0; }
* { box-sizing: border-box; margin: 0; }
body { display: flex; flex-direction: column; align-items: center; width: 4in; height: 6in; padding: 0.3in; color: #0e2d42; font: 400 10.5pt/1.4 "IBM Plex Sans"; text-align: center; text-wrap: balance; }
.badge { height: 1.55in; }
h1 { margin-top: 0.1in; font: 600 25pt/1 "Barlow Condensed"; }
p { margin-top: 0.07in; }
.qr { width: 2in; height: 2in; margin-top: auto; }
.url { font-weight: 600; }
.notice { margin-top: auto; font-size: 7.5pt; line-height: 1.35; }`;

mkdirSync(out, { recursive: true });
const executablePath = process.env.PLAYWRIGHT_CHROME_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
for (const app of apps) {
  // Level Q still scans with a quarter of the code damaged. The margin is the quiet zone scanners need.
  const qr = await QRCode.toString(app.url, { type: "svg", errorCorrectionLevel: "Q", margin: 4 });
  writeFileSync(join(out, `${app.slug}-qr.svg`), qr);
  await page.setContent(`<!doctype html><html lang="en"><title>${app.name}</title><style>${css}</style>
    <img class="badge" alt="" src="${data("image/png", join(root, "src", "assets", "badges", `${app.slug}.png`))}">
    <h1>${escape(app.name)}</h1>
    <p>${escape(app.summary)}</p>
    <img class="qr" alt="" src="data:image/svg+xml;base64,${Buffer.from(qr).toString("base64")}">
    <p class="url">${new URL(app.url).host}</p>
    <p class="notice">${escape(app.notice ?? "")}</p></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: join(out, `${app.slug}-card.pdf`), preferCSSPageSize: true, printBackground: true });
}
await browser.close();
