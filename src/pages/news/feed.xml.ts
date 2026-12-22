import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getReleases } from "../../data/releases";

export async function GET(context: APIContext) {
  if (!context.site) throw new Error("astro.config.mjs must set site");
  return rss({
    title: "Barefoot dive apps",
    description: "Releases of Barefoot Planner, Barefoot Blender, and Barefoot Choptima.",
    site: context.site,
    trailingSlash: false,
    items: (await getReleases()).map(({ app, version, date, anchor }) => ({
      title: `${app.name} ${version}`,
      link: `/news/#${anchor}`,
      pubDate: date,
    })),
  });
}
