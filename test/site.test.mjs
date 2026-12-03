import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { exportSite } from "../scripts/export-site.mjs";

test("Pages export includes subpath-safe links and excludes project internals", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "fire-ui-export-"));
  try {
    await exportSite(dir);
    assert.ok((await stat(path.join(dir, ".nojekyll"))).isFile());
    for (const page of ["index.html", "demo/index.html", "demo/catalog.html", "demo/app.html", "demo/ios.html", "demo/demo.css"]) {
      const text = await readFile(path.join(dir, page), "utf8");
      for (const [, href] of text.matchAll(/(?:href="|src="|url\(")([^"#]+)"/g)) {
        if (/^(?:https?:\/\/|data:)/.test(href)) continue;
        const url = new URL(href, `https://example.test/fire-ui/${page}`);
        assert.ok(url.pathname.startsWith("/fire-ui/"), `${page}: ${href} escaped the Pages subpath`);
        await stat(path.join(dir, decodeURIComponent(url.pathname.slice("/fire-ui/".length))));
      }
    }
    await assert.rejects(stat(path.join(dir, "package.json")), { code: "ENOENT" });
    await assert.rejects(stat(path.join(dir, "scripts")), { code: "ENOENT" });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
