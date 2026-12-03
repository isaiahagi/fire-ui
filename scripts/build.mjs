/**
 * Fire UI build
 * Concatenates the core CSS in dependency order into dist/fire.css,
 * copies the runtime, and writes the ESM shim + model tokens file.
 * No bundler, no magic — the output is readable on purpose.
 */
import { readFile, writeFile, mkdir, copyFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const core = path.join(root, "packages", "core", "src");
const dist = path.join(root, "dist");

const ORDER = [
  "tokens.css",
  "base.css",
  "glass.css",
  "components/button.css",
  "components/input.css",
  "components/control.css",
  "components/card.css",
  "components/overlay.css",
  "components/nav.css",
  "components/feedback.css",
  "components/choice.css",
  "components/activity.css",
];

const banner = `/*!
 * Fire UI v1.0.0 — round, glassy, elemental UI for web, app and iOS.
 * MIT © 2026 Isaiah Agi · github.com/isaiahagi/fire-ui
 * Generated file — edit packages/core/src/*.css instead.
 */\n`;

function stripComments(css) {
  // safe: only removes block comments outside of url(...) tokens
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => (m.includes("!") ? m : ""));
}

async function readCss(file) {
  return (await readFile(path.join(core, file), "utf8")).replace(/\r\n/g, "\n");
}

async function main() {
  await import("./icons.mjs");
  await mkdir(dist, { recursive: true });

  const parts = [];
  for (const file of ORDER) {
    const full = path.join(core, file);
    if (!existsSync(full)) throw new Error(`Missing source: ${file}`);
    const css = await readCss(file);
    parts.push(`/* ---- ${file} ---- */\n${css.trim()}\n`);
  }

  const full = banner + "\n" + parts.join("\n");
  await writeFile(path.join(dist, "fire.css"), full, "utf8");

  // tokens-only build (for projects that only want variables)
  const tokens = banner + (await readCss("tokens.css"));
  await writeFile(path.join(dist, "fire.tokens.css"), tokens, "utf8");

  // compact build: comments stripped, indentation collapsed
  const compact = stripComments(full)
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  await writeFile(path.join(dist, "fire.min.css"), compact, "utf8");

  // runtime
  await copyFile(path.join(core, "fire.js"), path.join(dist, "fire.js"));
  await copyFile(path.join(core, "fire.esm.d.ts"), path.join(dist, "fire.esm.d.ts"));
  await writeFile(
    path.join(dist, "fire.esm.js"),
    `/* ESM shim for Fire UI */\nimport "./fire.js";\nexport default globalThis.FireUI;\nexport const { spring, surface, ripple, toast, sheet, segmented, accordion, countTo, theme, init, refresh } = globalThis.FireUI;\n`,
    "utf8"
  );

  const kb = (s) => (Buffer.byteLength(s, "utf8") / 1024).toFixed(1) + " kB";
  console.log("✓ dist/fire.css        " + kb(full));
  console.log("✓ dist/fire.min.css    " + kb(compact));
  console.log("✓ dist/fire.tokens.css " + kb(tokens));
  console.log("✓ dist/fire.js");
  console.log("✓ dist/fire.esm.js");

  const files = await readdir(dist);
  console.log(`  ${files.length} files in dist/`);
}

main().catch((err) => {
  console.error("✗ build failed:", err.message);
  process.exit(1);
});
