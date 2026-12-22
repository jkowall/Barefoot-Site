/**
 * Proves that a browser holding the old planner at barefootdive.app ends up on this site.
 * One server plays both roles at one address: first the old planner with a caching worker like the
 * one vite-plugin-pwa built, then the built site in dist/, with the headers from _headers.
 */
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { expect, test, type Page } from "@playwright/test";
import { dist, headersFor, serveSite } from "./site";

const oldPage = `<!doctype html><title>Barefoot Dive</title><h1>Old planner</h1><script src="/old.js"></script>`;
// Like vite-plugin-pwa's autoUpdate, the old page reloads itself when a new worker takes over.
const oldScript = `
const updating = Boolean(navigator.serviceWorker.controller);
navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((registration) => {
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker.addEventListener("statechange", () => { if (updating && worker.state === "activated") location.reload(); });
  });
});`;
const oldWorker = `
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open("workbox-precache-v2").then((c) => c.addAll(["/", "/old.js"]))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => e.respondWith((async () => {
  const cached = await caches.match(e.request.mode === "navigate" ? "/" : e.request);
  if (e.request.url.endsWith("?slow")) await new Promise((done) => setTimeout(done, 1000));
  return cached || fetch(e.request);
})()));`;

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
    serveSite(path, response);
  });
  await new Promise<void>((resolve) => server.listen(0, "localhost", resolve));
  origin = `http://localhost:${String((server.address() as AddressInfo).port)}`;
});

test.afterEach(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

/** The old planner's own storage keys. */
const savedKeys = ["barefoot-dive:saved-plans", "barefoot-dive:tank-bank"];

/** Reads back what useOldPlanner saved. */
function savedData(page: Page): Promise<(string | null)[]> {
  return page.evaluate(async (keys) => {
    const record = await new Promise<string | null>((resolve) => {
      const request = indexedDB.open("old-planner");
      request.onerror = () => { resolve(null); };
      request.onsuccess = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("records")) { db.close(); resolve(null); return; }
        const get = db.transaction("records").objectStore("records").get("record");
        get.onsuccess = () => { db.close(); resolve((get.result as string | undefined) ?? null); };
      };
    });
    return [...keys.map((key) => localStorage.getItem(key)), record];
  }, savedKeys);
}

/** Visits the old planner until its worker controls the page, and leaves a saved record. */
async function useOldPlanner(page: Page): Promise<void> {
  await page.goto(origin);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.evaluate(async (keys) => {
    for (const key of keys) localStorage.setItem(key, "saved");
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open("old-planner", 1);
      request.onupgradeneeded = () => { request.result.createObjectStore("records").put("saved", "record"); };
      request.onsuccess = () => { request.result.close(); resolve(); };
      request.onerror = () => { reject(new Error("IndexedDB did not open")); };
    });
  }, savedKeys);
  expect(await page.evaluate(() => caches.keys())).toEqual(["workbox-precache-v2"]);
}

async function expectRetired(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Dive planning/);
  await expect.poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
  expect(await page.evaluate(() => caches.keys())).toEqual([]);
  expect(await savedData(page)).toEqual(["saved", "saved", "saved"]);
}

test("a returning visitor gets the site, and saved data stays", async ({ page }) => {
  await useOldPlanner(page);
  await page.goto("about:blank");
  siteIsLive = true;
  await page.goto(origin);
  await expectRetired(page);
  await page.reload();
  await expectRetired(page);
  expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
});

test("a window on an old address with a fragment moves to the home page, once", async ({ page }) => {
  await useOldPlanner(page);
  await page.goto(`${origin}/plan/saved?id=1#result`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Old planner");
  siteIsLive = true;
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }).catch(() => undefined);
  await expectRetired(page);
  await expect(page).toHaveURL(`${origin}/`);
  let loads = 0;
  page.on("load", () => { loads += 1; });
  // Longer than the worker waits before it looks again, so a second move would show.
  await page.waitForTimeout(3000);
  expect(loads).toBe(0);
});

test("diagnose", async ({ page, context }, info) => {
  test.setTimeout(60000);
  await useOldPlanner(page);
  const loading = await context.newPage();
  siteIsLive = true;
  const load = loading.goto(`${origin}/?slow`, { waitUntil: "commit" }).catch(() => undefined);
  await page.waitForTimeout(200);
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }).catch(() => undefined);
  await load;
  const h = (p: Page): Promise<string> => Promise.race([p.evaluate(() => document.querySelector("h1")?.textContent?.slice(0, 5) ?? "none").catch((e: unknown) => "E:" + String(e).slice(0, 60)), new Promise<string>((r) => setTimeout(() => { r("blocked"); }, 400))]);
  await page.waitForTimeout(5000);
  const before = [await h(page), await h(loading)];
  if (before.every((x) => x === "Dive ")) { console.log("DIAG clean"); return; }
  const st = (p: Page): Promise<string> => Promise.race([p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? `i:${r.installing?.state ?? "-"} w:${r.waiting?.state ?? "-"} a:${r.active?.state ?? "-"}` : "noreg"; }).catch(() => "E"), new Promise<string>((r) => setTimeout(() => { r("blocked"); }, 400))]);
  const log: string[] = [`before ${before.join("|")} ${await st(page)} ${await st(loading)}`];
  const mode = info.repeatEachIndex % 2 ? "newtab" : "reload";
  const t = Date.now(); const at = (): string => String(Date.now() - t);
  let extra = page;
  if (mode === "newtab") { extra = await context.newPage(); }
  for (const [n, p] of [["page", page], ["load", loading], ...(extra === page ? [] : [["new", extra]])] as [string, Page][]) {
    p.on("framenavigated", (f) => log.push(`${at()} ${n} nav ${f.url().slice(-8)}`));
    p.on("requestfailed", (r) => log.push(`${at()} ${n} fail ${r.failure()?.errorText ?? ""}`));
  }
  void (mode === "newtab" ? extra.goto(origin, { timeout: 25000 }) : page.reload({ timeout: 25000 })).then(() => log.push(`${at()} resolved`), (e: unknown) => log.push(`${at()} ERR ${String(e).split("\n")[0] ?? ""}`));
  let last = "";
  while (Date.now() - t < 27000) {
    const now = `${await h(page)}|${await h(loading)}|${extra === page ? "" : await h(extra)} ${await st(loading)}`;
    if (now !== last) { log.push(`${at()} ${now}`); last = now; }
    if (now.startsWith("Dive |Dive |") && (extra === page || now.startsWith("Dive |Dive |Dive "))) break;
    await new Promise((r) => setTimeout(r, 300));
  }
  // Would one more load have worked?
  if (!last.startsWith("Dive |Dive ")) { await page.goto(origin, { waitUntil: "commit", timeout: 5000 }).catch((e: unknown) => log.push(`again ERR ${String(e).split("\n")[0] ?? ""}`)); await page.waitForTimeout(3000); log.push(`again ${await h(page)}|${await h(loading)}`); }
  console.log("DIAG", mode, JSON.stringify(log));
});
