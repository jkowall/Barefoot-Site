// Checks the built site against the rules in AGENTS.md: no scripts or inline styles (the CSP
// blocks them), every internal link resolves, and the owner's fixed notices are present.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const dist = join(import.meta.dirname, "..", "dist");
const PLANNER =
  "Formerly Barefoot Dive at barefootdive.app. Saved plans and Tank Bank entries from the old address were not carried over.";
const CHOPTIMA =
  "not affiliated with or endorsed by Dive Rite; the manufacturer's current checklist is authoritative.";
const required = {
  "index.html": [PLANNER, CHOPTIMA],
  "planner/index.html": [PLANNER],
  "choptima/index.html": [CHOPTIMA],
  "credits/index.html": [CHOPTIMA],
  "shops/index.html": [PLANNER, CHOPTIMA],
  "learn/index.html": [CHOPTIMA],
};

const files = readdirSync(dist, { recursive: true }).map(String);
const problems = [];
const decode = (s) => s.replaceAll("&#39;", "'").replaceAll("&amp;", "&");

for (const name of files.filter((f) => /\.(html|svg)$/.test(f))) {
  const text = readFileSync(join(dist, name), "utf8");
  for (const [label, pattern] of [
    ["<script>", /<script[\s>]/i],
    ["<style>", /<style[\s>]/i],
    ["style=", /\sstyle\s*=/i],
    ["an inline event handler", /<[^>]+\son[a-z]+\s*=/i],
  ]) {
    if (pattern.test(text)) problems.push(`${name}: contains ${label}`);
  }
  for (const [, url, anchor] of text.matchAll(/(?:href|src)="(\/[^"#?]*)(?:#([^"]+))?/g)) {
    const target = join(dist, url.endsWith("/") ? `${url}index.html` : url);
    if (!existsSync(target)) problems.push(`${name}: broken link ${url}`);
    else if (anchor && !readFileSync(target, "utf8").includes(`id="${anchor}"`)) problems.push(`${name}: no #${anchor} on ${url}`);
  }
}
for (const name of files.filter((f) => f.endsWith("index.html"))) {
  const image = /property="og:image" content="https:\/\/barefootdive\.app([^"]+)"/.exec(readFileSync(join(dist, name), "utf8"))?.[1];
  if (!image || !existsSync(join(dist, image))) problems.push(`${name}: no share image, run npm run og`);
}
for (const [name, notices] of Object.entries(required)) {
  const path = join(dist, name);
  const text = existsSync(path) ? decode(readFileSync(path, "utf8")) : "";
  for (const notice of notices) {
    if (!text.includes(notice)) problems.push(`${name}: missing notice "${notice.slice(0, 50)}..."`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${files.filter((f) => f.endsWith(".html")).length} pages in ${relative(process.cwd(), dist)} pass.`);
