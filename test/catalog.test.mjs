import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import { recipes, filterRecipes } from "../demo/js/recipes.mjs";

test("each recipe has a stable unique link, HTML, prompt and dependencies", () => {
  const ids = new Set();
  for (const recipe of recipes) {
    assert.match(recipe.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.ok(!ids.has(recipe.id), recipe.id);
    ids.add(recipe.id);
    for (const field of ["name", "category", "description", "dependency", "prompt"]) {
      assert.ok(recipe[field].trim(), `${recipe.id}: ${field}`);
    }
    assert.match(recipe.html, /^<\w/);
    assert.doesNotMatch(recipe.html, /<script\b|\bon\w+\s*=/i);
    assert.doesNotMatch(recipe.html, /href="#i-/); // Copied markup must not rely on the demo sprite.
  }
});

test("catalog search combines case-insensitive words with the category", () => {
  assert.deepEqual(filterRecipes(), recipes);
  assert.deepEqual(filterRecipes({ query: "  SWITCH aurora  ", category: "Controls" }).map((item) => item.id), ["settings-switch"]);
  assert.deepEqual(filterRecipes({ query: "switch", category: "Surfaces" }), []);
  assert.deepEqual(filterRecipes({ query: "no-such-component" }), []);
});

test("catalog dependencies resolve to classes in the shipped CSS", async () => {
  const css = await readFile(new URL("../dist/fire.css", import.meta.url), "utf8");
  for (const recipe of recipes) {
    for (const [, classes] of recipe.html.matchAll(/class="([^"]+)"/g)) {
      for (const className of classes.split(/\s+/)) {
        assert.match(css, new RegExp(`\\.${className}(?![\\w-])`), `${recipe.id}: ${className}`);
      }
    }
  }
});
