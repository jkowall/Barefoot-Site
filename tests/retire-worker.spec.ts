/**
 * Proves that a browser holding the old planner at barefootdive.app ends up on this site.
 * One server plays both roles at one address: first the old planner with a caching worker like the
 * one vite-plugin-pwa built, then the built site in dist/, with the headers from _headers.
 */
import { createServer, type Server } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { extname, join } from "node:path";
import { runInNewContext } from "node:vm";
import { expect, test, type Page } from "@playwright/test";

const dist = join(import.meta.dirname, "..", "dist");
const types: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".avif": "image/avif", ".webp": "image/webp",
};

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

test("a window still loading the old planner moves to the site", async ({ page, context }) => {
  await useOldPlanner(page);
  const loading = await context.newPage();
  siteIsLive = true;
  const load = loading.goto(`${origin}/?slow`, { waitUntil: "commit" }).catch(() => undefined);
  await page.waitForTimeout(200);
  await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); }).catch(() => undefined);
  await load;
  await expectRetired(page);
  await expectRetired(loading);
});

for (const step of ["caches.keys", "caches.delete", "registration.unregister", "clients.matchAll"]) {
  test(`a failure in ${step} does not stop the other steps`, async () => {
    const done: string[] = [];
    const run = (name: string, result: unknown) => () => {
      done.push(name);
      return name === step ? Promise.reject(new Error(name)) : Promise.resolve(result);
    };
    const moved: string[] = [];
    // The first window behaves like Safari before 16, where navigate() is not supported.
    const windows = [
      { id: "a", navigate: () => { throw new Error("NotSupportedError"); } },
      { id: "b", navigate: (url: string) => { moved.push(url); return Promise.resolve(null); } },
    ];
    const listeners: Record<string, (event: { waitUntil: (work: Promise<unknown>) => void }) => void> = {};
    runInNewContext(readFileSync(join(dist, "sw.js"), "utf8"), {
      caches: { keys: run("caches.keys", ["one", "two"]), delete: run("caches.delete", true) },
      self: {
        addEventListener: (type: string, listener: (typeof listeners)[string]) => { listeners[type] = listener; },
        registration: { unregister: run("registration.unregister", true) },
        clients: { matchAll: run("clients.matchAll", windows) },
      },
      setTimeout: (resolve: () => void) => setTimeout(resolve, 0),
    });
    let work: Promise<unknown> = Promise.reject(new Error("the worker has no activate step"));
    work.catch(() => undefined);
    listeners["activate"]?.({ waitUntil: (promise) => { work = promise; } });
    await work;
    expect(done).toEqual(expect.arrayContaining(["registration.unregister", "clients.matchAll"]));
    if (step !== "clients.matchAll") expect(moved).toEqual(["/"]);
  });
}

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
