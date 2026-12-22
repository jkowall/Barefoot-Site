// Copies the newest released sections of the three apps' changelogs into src/content/news, so that a
// build never depends on the network. Run `npm run sync:news` after an app is released.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RELEASES_PER_APP = 4;
const apps = { planner: "Barefoot-Planner", blender: "Barefoot-Blender", choptima: "Barefoot-Choptima" };
const out = join(import.meta.dirname, "..", "src", "content", "news");

const files = new Map();
for (const [app, repo] of Object.entries(apps)) {
  const response = await fetch(`https://raw.githubusercontent.com/jkowall/${repo}/main/CHANGELOG.md`);
  if (!response.ok) throw new Error(`${repo}: HTTP ${response.status}`);
  const blob = `https://github.com/jkowall/${repo}/blob/main/`;
  const releases = [...(await response.text()).matchAll(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |^\[[^\]]+\]: |(?![\s\S]))/gm)];
  if (!releases.length) throw new Error(`${repo}: no released sections found`);
  for (const [, version, date, body] of releases.slice(0, RELEASES_PER_APP)) {
    const text = body
      .trim()
      .replace(/\]\((?!https?:|#)([^)]+)\)/g, `](${blob}$1)`)
      // The site uses no em dashes. This is the only change made to the apps' wording.
      .replace(/\s*—\s*/g, ", ");
    files.set(`${app}-${version}.md`, `---\napp: ${app}\nversion: "${version}"\ndate: ${date}\n---\n\n${text}\n`);
  }
}

mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) if (!files.has(name)) rmSync(join(out, name));
for (const [name, text] of files) writeFileSync(join(out, name), text);
console.log([...files.keys()].join("\n"));
