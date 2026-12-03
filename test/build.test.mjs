import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import FireUI from "../dist/fire.esm.js";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

test("runtime imports without a browser; theme scopes CSS to its target", () => {
  const attrs = new Map();
  const styles = new Map();
  FireUI.theme({ setAttribute: attrs.set.bind(attrs), style: { setProperty: styles.set.bind(styles) } }, { element: "tide", radius: 32, glass: 26 });
  assert.equal(attrs.get("data-fire-element"), "tide");
  assert.equal(styles.get("--fire-radius-card"), "32px");
  assert.equal(styles.get("--fire-glass-blur"), "26px");
});

test("demo icon references resolve to bundled Lucide symbols", async () => {
  const sprite = await read("demo/js/sprite.js");
  for (const page of ["index.html", "app.html", "ios.html"]) {
    for (const [, name] of (await read(`demo/${page}`)).matchAll(/href="#i-([\w]+)"/g)) {
      assert.ok(sprite.includes(`id=\\"i-${name}\\"`), `${page}: missing icon ${name}`);
    }
  }
});

test("installable skill includes its linked recipes", async () => {
  const skill = await read("skills/fire-ui/SKILL.md");
  assert.match(skill, /^---\r?\nname: fire-ui\r?\ndescription:/);
  assert.match(await read("skills/fire-ui/references/recipes.md"), /prefers-reduced-motion/);
});

test("generated CSS uses consistent LF line endings", async () => {
  for (const file of ["fire.css", "fire.min.css", "fire.tokens.css"]) {
    assert.doesNotMatch(await read(`dist/${file}`), /\r/, file);
  }
});
