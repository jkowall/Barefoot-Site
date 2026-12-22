# Barefoot Site

Website for Barefoot Planner, Barefoot Blender, and Barefoot Choptima, at https://barefootdive.app.

[Astro](https://astro.build/) generates static HTML with no JavaScript in the pages.

## Development

```sh
npm install
npm run dev
npm run check
npm test
npm run check:deploy
```

`npm run check` type-checks and builds the site, then checks the generated pages for scripts, inline styles, broken internal links, and required notices. `npm test` checks every page for accessibility and layout, and confirms that a browser still holding the old planner moves to the built site. It uses Chromium here, and Firefox and WebKit as well in CI. `check:deploy` is a dry run.

`npm run sync:news` copies the newest releases from the three apps' changelogs into `src/content/news`. Run it after an app is released.

App facts are in `src/data/apps.ts`. Read [AGENTS.md](AGENTS.md) before changing anything.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems as [SECURITY.md](SECURITY.md) explains.

## License

Copyright 2026 Jonah Kowall. Licensed under the [Apache License 2.0](LICENSE).
