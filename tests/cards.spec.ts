/** The printed cards outlive a deploy, so their codes must match the addresses in apps.ts. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import QRCode from "qrcode";
import { apps } from "../src/data/apps";

for (const app of apps) {
  test(`the QR code for ${app.name} opens ${app.url}`, async () => {
    const saved = readFileSync(join(import.meta.dirname, "..", "public", "cards", `${app.slug}-qr.svg`), "utf8");
    expect(saved).toBe(await QRCode.toString(app.url, { type: "svg", errorCorrectionLevel: "Q", margin: 4 }));
  });
}
