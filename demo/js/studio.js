const root = document.documentElement;
const card = document.querySelector("#studio-card");
const palette = document.querySelector("#studio-theme");
const blur = document.querySelector("#studio-blur");
palette.addEventListener("change", () => FireUI.theme(root, { element: palette.value }));
blur.addEventListener("input", () => FireUI.theme(card, { glass: blur.valueAsNumber }));
