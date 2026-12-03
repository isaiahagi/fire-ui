/**
 * Tiny static server for the demo — no dependencies.
 *   npm run dev  →  http://localhost:4173
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 4173);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".swift": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url || "/").split("?")[0]);
    if (url === "/") {
      res.writeHead(302, { location: "/demo/" });
      res.end();
      return;
    }
    const publicFiles = new Set(["/README.md", "/SKILL.md", "/LICENSE"]);
    const normalized = path.posix.normalize(url.replaceAll("\\", "/"));
    if (!/^\/(?:brand|demo|dist|skills)\//.test(normalized) && !publicFiles.has(normalized)) {
      res.writeHead(404);
      res.end();
      return;
    }
    let target = path.join(root, normalized);

    let info = await stat(target).catch(() => null);
    if (info && info.isDirectory()) {
      target = path.join(target, "index.html");
      info = await stat(target).catch(() => null);
    }
    if (!info) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("404 — " + url);
      return;
    }

    const body = await readFile(target);
    res.writeHead(200, {
      "content-type": TYPES[path.extname(target)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(body);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain" });
    res.end("Could not serve this request.");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Fire UI demo → http://127.0.0.1:${server.address().port}`);
});
