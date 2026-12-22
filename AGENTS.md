# AGENTS.md: Barefoot Site development guide

Rules for AI assistants working on this repository. Read this file from disk first, then the files your task touches.

## What this is

The website for the Barefoot family of dive apps, at barefootdive.app and www. It is a static Astro site on Cloudflare Workers Static Assets, Worker `barefoot-site`.

| App | Address | Repository |
| --- | --- | --- |
| Barefoot Planner (was Barefoot Dive) | planner.barefootdive.app | Barefoot-Planner |
| Barefoot Blender | trimix-blender.com | Barefoot-Blender |
| Barefoot Choptima | choptima.barefootdive.app | Barefoot-Choptima |

## Content rules

1. Describe only shipped features. Check every claim against the app's README and CHANGELOG. `src/data/apps.ts` is the single source for app facts.
2. Make no safety, validation, or accuracy claims.
3. The Choptima card and page carry, verbatim: "not affiliated with or endorsed by Dive Rite; the manufacturer's current checklist is authoritative."
4. The planner card and page carry, verbatim: "Formerly Barefoot Dive at barefootdive.app. Saved plans and Tank Bank entries from the old address were not carried over."
5. Link to a store only where the listing is live. Today that is Blender on the App Store.
6. Nothing may imply that John Bentley endorses an app beyond what he has agreed to. He agreed to be featured, as the owner confirmed on 2026-12-21. That covers `/inspiration/`, `/learn/`, and the home page section. He also agreed to the photo from his own website on `/inspiration/`, as the owner confirmed on 2026-12-22. Any other photo of him, and his video thumbnails, still need his approval. State facts about him only from his own site and channel.
7. Do not invent facts about Jonah. The bio uses only what the owner supplies.
8. No equipment maker's logo or product photo, and no generated likeness of a real person.
9. Do not use em dashes in copy or documentation.

## Technical rules

- No client JavaScript, no third-party requests, and no embeds. The one exception is Cloudflare Web Analytics, which Cloudflare adds on the live domain, the CSP allows, and `/privacy/` describes.
- `src/content/news/` is copied from the apps' changelogs by `npm run sync:news`. Run it after an app is released, and never edit the files by hand.
- The CSP in `public/_headers` blocks inline styles. Never add a `<style>` element, a `style=` attribute (SVGs included), or Astro's image `layout` option. Use `widths` and `sizes`. Keep `build.inlineStylesheets: "never"`.
- `npm run cards` makes the printable cards in `public/cards/`. Run it when an app's name, summary, address, or notice changes.
- `npm run og` makes the share images in `public/og/` from the built pages. Run it after a build when a page is added or its heading changes.
- Fonts are bundled from npm, never loaded from another host.
- Every page has a canonical link to the apex, because www serves the same pages. Do not redirect www: a browser refuses a redirect when it updates a service worker.
- `public/sw.js` retires the old planner's service worker. Never remove or redirect it, or let it be cached, for at least 12 months after cutover. The site registers no service worker of its own.
- Never read or delete the old planner's saved data.
- `wrangler.jsonc` holds the barefootdive.app and www routes. A deploy with a route takes that domain from any other Worker. Cloudflare builds and deploys every push to `main`, so a merge is live within minutes.
- Images ship as AVIF and WebP with fixed dimensions and alt text. The phone home page stays under 500 KB.
- Motion is CSS only and stops under `prefers-reduced-motion`.

## Design

- Tokens are at the top of `src/styles/global.css`. Take every color from them.
- Navy sections hold the apps and their buttons. Paper sections hold the reading. The rope from the badge closes each navy section.
- A reading page opens with `src/components/PageHero.astro`: its heading beside one of the engraved scenes. None of the art shows a rebreather.
- The main pages are in the header, or in its menu below 64rem. The footer holds only the minor pages. Each link appears in one place, not both.
- Headings use Barlow Condensed, close to the badge's lower lettering. Text uses IBM Plex Sans.
- The Barefoot Dive badge (`src/assets/badges/family.png`) stands for the family. Each app's own badge (`src/data/badges.ts`) is on its home page card, its page, `/shops/`, and the printed cards. The owner asked for large logos. The badge is unreadable below about 48 px, so the browser tab uses the plain shield in `public/favicon.svg`.
- Screenshots are real captures with example data, listed in `src/data/images.ts` with their alt text. Recapture them when an app's screens change, and never edit what they show.

## Verification

- Every change: `npm run check`.
- Headers, CSP, or Wrangler configuration: also `npm run check:deploy`.
- Pages, styles, `public/sw.js`, `public/_headers`, or any script: also `npm test`, after a build. Set `PLAYWRIGHT_CHROME_EXECUTABLE` to use an installed Chrome.
- Layout: look at 375, 768, and 1280 px.

## Agents

Definitions are in `.claude/agents/` with full model IDs, so an alias cannot fall back to another model. The lead is the main session on `claude-opus-5-6`.

| Agent | Work | Model | Effort |
| --- | --- | --- | --- |
| gui-designer | Design system, layouts, diagrams, screenshots, images | `claude-opus-5-6` | high |
| implementer | `sw.js` and its test, headers, CSP, Astro and Wrangler configuration | `claude-opus-5-6` | high |
| copywriter | Page copy | `claude-opus-5-6` | medium |
| spec-builder | CI, browser tests, news sync | `claude-sonnet-5-6` | medium |
| docs-writer | Documentation and changelog | `claude-sonnet-5-6` | low |
| mechanic | File copies and mechanical edits | `claude-haiku-5-5` | low |

- Badge and hero art, and the independent review, run in Codex on `gpt-6.3-astra`. The reviewer is read-only and never judges its own art.
- At most two child agents run at once, with one writer per file group. Child agents do not spawn agents.
- Work starts from a brief in `documentation/briefs/`. The pull request that implements a brief deletes it.
- Reviewers do not fix their own findings.

## Boundaries

- Creating or renaming a repository, pushing, opening pull requests, Cloudflare changes, and deploys each need the owner's go-ahead. Child agents never commit or push.
- `private/` is git-ignored and holds the build plan. Never commit it or quote it in a public file.
- The owner has final say on art, copy, and the bio.
