# Brief: design system and layouts (gui-designer)

**Goal:** turn the skeleton into the family's visual home, in the badge palette of navy, teal, sand, and rope gold.

**Own:** `src/styles/`, `src/layouts/`, `src/components/`, and the markup in `src/pages/`.
**Do not touch:** `src/data/apps.ts`, `public/_headers`, configuration, and `scripts/`.

**Do**
- Set the type scale, spacing, color tokens, and focus styles. Text contrast is at least 4.5:1 and control boundaries 3:1.
- Lay out the home page: a hero with a calm area for text, the three app cards, room for the "one dive, three apps" diagram, and latest releases. Leave no visible placeholder where art is missing.
- Lay out the app page: what it does, who it is for, screenshots, platforms, offline use, data, and links.
- Give the header and footer room for the rest of the version 1 pages. Link only pages that exist.
- Keep the message for old home-screen icons readable in `display-mode: standalone`.

**Accept:** `npm run check` passes; no horizontal scroll at 375 px; targets are at least 44 px; screenshots at 375, 768, and 1280 px.
