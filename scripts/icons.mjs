import { readFile, writeFile, copyFile } from "node:fs/promises";

const base = new URL("../node_modules/lucide-static/", import.meta.url);
const names = "flame droplet sparkles waves play pause prev next sun moon cloud layers search settings bell home heart activity chevronRight chevronDown arrowRight plus copy check x github compass music grid sliders phone code zap download palette more book lock mouse battery wifi".split(" ");
const aliases = { prev: "skip-back", next: "skip-forward", github: "git-fork", grid: "layout-grid", sliders: "sliders-horizontal", phone: "smartphone", more: "ellipsis" };
const symbols = await Promise.all(names.map(async (name) => {
  const filename = aliases[name] ?? name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const svg = await readFile(new URL(`icons/${filename}.svg`, base), "utf8");
  const match = svg.match(/<svg\b([\s\S]*?)>([\s\S]*?)<\/svg>/);
  if (!match) throw new Error(`Invalid Lucide icon: ${filename}`);
  const attrs = match[1].replace(/\s+(class|xmlns|width|height)="[^"]*"/g, "");
  return `<symbol id="i-${name}"${attrs}>${match[2]}</symbol>`;
}));
const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${symbols.join("")}</svg>`;
await writeFile(new URL("../demo/js/sprite.js", import.meta.url), `/* Generated from Lucide; see LUCIDE-LICENSE.md. */\ndocument.body.insertAdjacentHTML("afterbegin", ${JSON.stringify(sprite)});\n`);
await copyFile(new URL("LICENSE", base), new URL("../demo/LUCIDE-LICENSE.md", import.meta.url));
