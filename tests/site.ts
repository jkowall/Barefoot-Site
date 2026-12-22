/** Serves the built site in dist/ the way Cloudflare does, with the headers from _headers. */
import { existsSync, readFileSync, statSync } from "node:fs";
import type { ServerResponse } from "node:http";
import { extname, join } from "node:path";

export const dist = join(import.meta.dirname, "..", "dist");
const types: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".woff2": "font/woff2", ".avif": "image/avif", ".webp": "image/webp",
};

/** The headers _headers gives a path, minus the two that need HTTPS. */
export function headersFor(path: string): Record<string, string> {
  const headers: Record<string, string> = {};
  let applies = false;
  for (const line of readFileSync(join(dist, "_headers"), "utf8").split("\n")) {
    if (/^\S/.test(line)) applies = line.trim() === "/*" || line.trim() === path;
    const match = /^\s+([^:]+):\s*(.*)$/.exec(line);
    if (applies && match?.[1] && match[2]) headers[match[1]] = match[2];
  }
  delete headers["Strict-Transport-Security"];
  const csp = headers["Content-Security-Policy"];
  if (csp) headers["Content-Security-Policy"] = csp.replace("upgrade-insecure-requests;", "");
  return headers;
}

/** Answers with the file at a path, or with the not-found page. */
export function serveSite(path: string, response: ServerResponse): void {
  const file = join(dist, path.endsWith("/") ? `${path}index.html` : path);
  const found = existsSync(file) && statSync(file).isFile();
  const served = found ? file : join(dist, "404.html");
  response.writeHead(found ? 200 : 404, { ...headersFor(path), "Content-Type": types[extname(served)] ?? "application/octet-stream" }).end(readFileSync(served));
}
