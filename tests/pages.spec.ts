/** Checks every built page in a real browser, under the site's own headers. */
import { readdirSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dist, serveSite } from "./site";

const pages = readdirSync(dist, { recursive: true })
  .map((name) => String(name).replaceAll("\\", "/"))
  .filter((name) => name.endsWith(".html"))
  .map((name) => `/${name.replace(/index\.html$/, "")}`);

let server: Server;
let origin: string;

test.beforeAll(async () => {
  server = createServer((request, response) => { serveSite(new URL(request.url ?? "/", "http://localhost").pathname, response); });
  await new Promise<void>((resolve) => server.listen(0, "localhost", resolve));
  origin = `http://localhost:${String((server.address() as AddressInfo).port)}`;
});

test.afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

for (const path of pages) {
  test(`${path} loads cleanly, fits every width, and is accessible`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${String(response.status())} ${response.url()}`); });
    page.on("request", (request) => { if (!request.url().startsWith(origin)) errors.push(`outside request: ${request.url()}`); });

    for (const width of [375, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(origin + path);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `sideways scroll at ${String(width)} px`).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`), `at ${String(width)} px`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("the menu reaches every main page on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(origin);
  const link = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" });
  await expect(link).toBeHidden();
  await page.getByText("Menu", { exact: true }).click();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((violation) => violation.id)).toEqual([]);
  await link.click();
  await expect(page.getByRole("heading", { level: 1, name: "About Jonah Kowall" })).toBeVisible();
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const response = await page.goto(`${origin}/no-such-page/`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
});

test("only an installed copy says that the planner has moved", async ({ page }) => {
  const message = page.getByRole("complementary", { name: "Barefoot Planner has moved" });
  await page.goto(origin);
  await expect(message).toBeHidden();
  // Playwright cannot open an installed app, so this makes its media query match.
  await page.route("**/*.css", async (route) => {
    const response = await route.fetch();
    const css = await response.text();
    expect(css).toMatch(/\(display-mode: ?standalone\)/);
    await route.fulfill({ response, body: css.replace(/\(display-mode: ?standalone\)/, "(min-width: 0)") });
  });
  await page.goto(`${origin}/?installed`);
  await expect(message).toBeVisible();
  await expect(message.getByRole("link")).toHaveAttribute("href", "https://planner.barefootdive.app/");
});

test("the home page stays under 500 KB on a phone", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "One browser is enough to add up the files.");
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 3 });
  await page.goto(origin);
  for (const image of await page.locator("img").all()) await image.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  const bytes = await page.evaluate(() => performance.getEntries().reduce((sum, entry) => sum + (entry instanceof PerformanceResourceTiming ? entry.encodedBodySize : 0), 0));
  expect(bytes).toBeGreaterThan(50_000);
  expect(bytes).toBeLessThan(500 * 1024);
  await page.close();
});
