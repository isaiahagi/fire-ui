import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

// Only files meant for the website. No git metadata, dev scripts, or credentials.
const files = [
  "LICENSE", "README.md", "SKILL.md",
  "brand/fire-ui.svg", "docs/design-research.md", "docs/roadmap.md", "docs/publishing.md",
  "skills/fire-ui/SKILL.md", "skills/fire-ui/references/recipes.md",
  "demo/index.html", "demo/catalog.html", "demo/app.html", "demo/ios.html",
  "demo/demo.css", "demo/catalog.css", "demo/LUCIDE-LICENSE.md",
  "demo/js/index.js", "demo/js/sprite.js", "demo/js/studio.js", "demo/js/ios.js",
  "demo/js/recipes.mjs", "demo/js/catalog.mjs",
  "dist/fire.css", "dist/fire.min.css", "dist/fire.tokens.css",
  "dist/fire.js", "dist/fire.esm.js", "dist/fire.esm.d.ts",
  "examples/typescript/theme.ts", "examples/typescript/tsconfig.json",
  "examples/swiftui/FirePaletteView.swift",
];

export async function exportSite(out) {
  await mkdir(out, { recursive: true });
  for (const name of files) {
    const target = path.join(out, name);
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(path.join(root, name), target);
  }
  await writeFile(path.join(out, ".nojekyll"), "");
  await writeFile(path.join(out, "index.html"), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=demo/">
  <title>Fire UI</title>
</head>
<body><p><a href="demo/">Open Fire UI</a> or <a href="demo/catalog.html">browse the catalog</a>.</p></body>
</html>
`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = path.join(root, "build", "pages");
  await rm(out, { recursive: true, force: true });
  await exportSite(out);
  console.log("Exported site to build/pages/");
}
