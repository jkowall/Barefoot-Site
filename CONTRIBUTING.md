# Contributing

Read [AGENTS.md](AGENTS.md) before you change anything. Its rules bind people and AI assistants alike.

- **Report a wrong fact, broken link, or layout fault** with the [issue forms](https://github.com/jkowall/Barefoot-Site/issues/new/choose). Issues are public, so leave out personal information.
- **Report a problem in an app** in that app's repository. The issue forms link to each one.
- **Report a security problem** privately, as [SECURITY.md](SECURITY.md) explains.
- **Send a pull request** for a fix. For anything larger, open an issue first so the approach is agreed before you build it.

## Set up and check

You need Node 24 (the version is in `.node-version`) and npm.

```bash
npm install
npm run dev
npm run check
```

## Commits and pull requests

- Keep the change focused.
- Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md) for anything a visitor would notice.
- Write plain text without em dashes.
- Sign every commit (`git commit -S`). GitHub explains [how to set up signing](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits).
- The owner reviews and merges, and has final say on text and art.

## License and conduct

The project is licensed under the [Apache License 2.0](LICENSE). Under section 5 of that license, a contribution you submit is licensed under the same terms, unless you state otherwise. Everyone follows the [code of conduct](CODE_OF_CONDUCT.md).
