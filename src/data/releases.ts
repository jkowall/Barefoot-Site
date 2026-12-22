import { getCollection } from "astro:content";
import { apps } from "./apps";

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

/** The releases copied by scripts/sync-news.mjs, newest first. */
export async function getReleases() {
  const entries = await getCollection("news");
  return entries
    .map((entry) => {
      const { app: slug, version, date } = entry.data;
      const app = apps.find((item) => item.slug === slug);
      if (!app) throw new Error(`No app called ${slug}`);
      return {
        entry,
        app,
        version,
        date,
        day: day.format(date),
        anchor: `${slug}-${version.replaceAll(".", "-")}`,
        changelog: `${app.repo}/blob/main/CHANGELOG.md`,
      };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime() || b.version.localeCompare(a.version, "en", { numeric: true }));
}
