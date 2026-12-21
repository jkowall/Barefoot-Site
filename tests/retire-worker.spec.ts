/**
 * Proves that a browser holding the old planner at barefootdive.app ends up on this site.
 * One server plays both roles at one address: first the old planner with a caching worker like the
 * one vite-plugin-pwa built, then the built site in dist/, with the headers from _headers.
 */
import { createServer, type Server } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { extname, join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const dist = join(import.meta.dirname, "..", "dist");
const types: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".avif": "image/avif", ".webp": "image/webp",
};

const oldPage = `<!doctype html><title>Barefoot Dive</title><h1>Old planner</h1><script src="/old.js"></script>`;
const oldScript = `navigator.serviceWorker.register("/sw.js", { scope: "/" });`;
const oldWorker = `
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open("workbox-precache-v2").then((c) => c.addAll(["/", "/old.js"]))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => e.respondWith(caches.match(e.request.mode === "navigate" ? "/" : e.request).then((r) => r || fetch(e.request))));`;

/** The headers _headers gives a path, minus the two that need HTTPS. */
function headersFor(path: string): Record<string, string> {
  const headers: Record<string, string> = {};
  let applies = false;
  for (const line of readFileSync(join(dist, "_headers"), "utf8").split("\n")) {
    if (/^\S/.test(line)) applies = line.trim() === "/*" || line.trim() === path;
    const match = /^\s+([^:]+):\s*(.*)$/.exec(line);
    if (applies && match?.[1] && match[2]) headers[match[1]] = match[2];
  }
  delete headers["Strict-Transport-Security"];
  const csp = headers["Content-Security-Policy"];
  if (csp) headers["Content-Security-Policy"] = csp.replace("upgrade-insecure-requests;", "");
  return headers;
}

let server: Server;
let origin: string;
let siteIsLive: boolean;

test.beforeEach(async () => {
  siteIsLive = false;
  server = createServer((request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (!siteIsLive) {
      const [type, body] = path === "/sw.js" ? ["text/javascript", oldWorker] : path === "/old.js" ? ["text/javascript", oldScript] : ["text/html", oldPage];
      response.writeHead(200, { "Content-Type": type }).end(body);
      return;
    }
    const file = join(dist, path.endsWith("/") ? `${path}index.html` : path);
    const found = existsSync(file) && statSync(file).isFile();
    const served = found ? file : join(dist, "404.html");
    response.writeHead(found ? 200 : 404, { ...headersFor(path), "Content-Type": types[extname(served)] ?? "application/octet-stream" }).end(readFileSync(served));
  });
  await new Promise<void>((resolve) => server.listen(0, "localhost", resolve));
  origin = `http://localhost:${String((server.address() as AddressInfo).port)}`;
});

test.afterEach(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

/** Visits the old planner until its worker controls the page, and leaves a saved record. */
async function useOldPlanner(page: Page): Promise<void> {
  await page.goto(origin);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.evaluate(() => { localStorage.setItem("barefoot-dive:plans", "saved"); });
  expect(await page.evaluate(() => caches.keys())).toEqual(["workbox-precache-v2"]);
}

async function expectRetired(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Dive planning/);
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem("barefoot-dive:plans"))).toBe("saved");
}

test("a returning visitor gets the site, and saved data stays", async ({ page }) => {
  await useOldPlanner(page);
  await page.goto("about:blank");
  siteIsLive = true;
  await page.goto(origin);
  await expectRetired(page);
  await page.reload();
  await expectRetired(page);
});

test("every window left open on the old planner moves to the site", async ({ page, context }) => {
  await useOldPlanner(page);
  const second = await context.newPage();
  await second.goto(origin);
  await expect(second.getByRole("heading", { level: 1 })).toHaveText("Old planner");
  siteIsLive = true;
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }).catch(() => undefined);
  await expectRetired(page);
  await expectRetired(second);
});

test("the site registers no service worker", async ({ page }) => {
  siteIsLive = true;
  await page.goto(origin);
  await page.goto(`${origin}/planner/`);
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});

test("sw.js is always rechecked", () => {
  expect(headersFor("/sw.js")["Cache-Control"]).toBe("no-cache");
  expect(headersFor("/")["Cache-Control"]).toBeUndefined();
});
