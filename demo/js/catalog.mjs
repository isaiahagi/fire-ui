import { filterRecipes, recipes } from "./recipes.mjs";

const ui = document.querySelector("#catalog-ui");
const search = document.querySelector("#recipe-search");
const category = document.querySelector("#recipe-category");
const list = document.querySelector("#recipe-list");
const preview = document.querySelector("#recipe-preview");
const source = document.querySelector("#recipe-source");
const mode = document.querySelector("#source-mode");
const copyStatus = document.querySelector("#copy-status");
let current;
let rendered;
let copyAttempt = 0;
const visible = new Map();

for (const name of ["All", ...new Set(recipes.map((item) => item.category))]) {
  category.add(new Option(name, name));
}

function paintSource() {
  const format = mode.querySelector("input:checked").value;
  source.value = current[format];
  document.querySelector("#copy-label").textContent = format === "html" ? "Copy HTML" : "Copy prompt";
  copyStatus.textContent = "";
  copyAttempt++;
}

function renderRecipe(recipe) {
  current = recipe;
  for (const [id, link] of visible) {
    if (id === recipe.id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  if (rendered === recipe) return;
  rendered = recipe;
  document.querySelector("#recipe-tag").textContent = recipe.category;
  document.querySelector("#recipe-title").textContent = recipe.name;
  document.querySelector("#recipe-description").textContent = recipe.description;
  document.querySelector("#recipe-dependency").textContent = recipe.dependency;
  preview.dataset.fireElement = recipe.material;
  const body = document.createElement("div");
  body.innerHTML = recipe.html; // Only trusted snippets from recipes.mjs; never URL or search input.
  preview.replaceChildren(body);
  window.FireUI?.refresh(preview);
  paintSource();
}

function paintResults() {
  const results = filterRecipes({ query: search.value, category: category.value });
  visible.clear();
  const items = results.map((recipe) => {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${recipe.id}`;
    link.textContent = recipe.name;
    item.append(link);
    visible.set(recipe.id, link);
    return item;
  });
  list.replaceChildren(...items);
  document.querySelector("#recipe-count").textContent =
    results.length ? `${results.length} ${results.length === 1 ? "component" : "components"}` : "No matches. Try another search.";
  const requested = recipes.find((recipe) => `#${recipe.id}` === location.hash);
  if (results.length) renderRecipe((requested && visible.has(requested.id) && requested) || results[0]);
  else for (const link of visible.values()) link.removeAttribute("aria-current");
}

list.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  renderRecipe(recipes.find((item) => `#${item.id}` === link.hash));
});
window.addEventListener("popstate", () => {
  search.value = "";
  category.value = "All";
  paintResults();
});
search.addEventListener("input", paintResults);
category.addEventListener("change", paintResults);
mode.addEventListener("change", paintSource);
document.querySelector("#recipe-copy").addEventListener("click", async () => {
  const attempt = ++copyAttempt;
  try {
    await navigator.clipboard.writeText(source.value);
    if (attempt === copyAttempt) copyStatus.textContent = "Copied.";
  } catch {
    if (attempt !== copyAttempt) return;
    source.focus();
    source.select();
    copyStatus.textContent = "Text selected. Copy it with your browser or keyboard shortcut.";
  }
});
paintResults();
ui.hidden = false;
