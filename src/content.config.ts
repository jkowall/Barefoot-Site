import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Written by scripts/sync-news.mjs from the apps' changelogs. Do not edit the files by hand. */
const news = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/news" }),
  schema: z.object({
    app: z.enum(["planner", "blender", "choptima"]),
    version: z.string(),
    date: z.coerce.date(),
  }),
});

export const collections = { news };
