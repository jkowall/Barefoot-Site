# Barefoot Site

The website for the Barefoot dive apps: Barefoot Planner, Barefoot Blender, and Barefoot Choptima. It is planned for https://barefootdive.app and is not live there yet. That address still serves the planner.

Built with [Astro](https://astro.build/) as static HTML, with no JavaScript in the pages.

## Development

```sh
npm install
npm run dev
npm run check
npm run check:deploy
```

`npm run check` type-checks, builds, and then checks the built pages for scripts, inline styles, broken internal links, and the required notices. `check:deploy` is a dry run and deploys nothing.

App facts live in `src/data/apps.ts`. Read [AGENTS.md](AGENTS.md) before changing anything.

## License

Copyright 2026 Jonah Kowall. Licensed under the [Apache License 2.0](LICENSE).
