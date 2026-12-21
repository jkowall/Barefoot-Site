# Brief: retire the old service worker (implementer)

**Why:** barefootdive.app served the planner as an offline app. Its service worker (vite-plugin-pwa, `/sw.js`) answers returning visitors from its cache, so without a replacement they never see this site.

**Own:** `public/sw.js`, its test, `public/_headers`, `astro.config.mjs`, `wrangler.jsonc`.

**Do**
- On install, skip waiting. On activate, delete every cache, unregister, then reload open windows. Handle no fetches.
- Leave `localStorage` and IndexedDB alone.
- Serve `/sw.js` with `Cache-Control: no-cache`, on both the apex and www, with no redirect.
- State in the file that it stays for at least 12 months after cutover.

**Accept:** a browser test installs a caching worker like the old one, swaps in `sw.js`, and finds no registration and no cache left, with a `localStorage` value still present. `npm run check` and `npm run check:deploy` pass. Astra reviews it.
