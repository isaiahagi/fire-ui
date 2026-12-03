import FireUI, { type ElementTheme } from "../../dist/fire.esm.js";

export function applyMaterial(element: ElementTheme) {
  FireUI.theme(document.documentElement, { element, shape: "round" });
  FireUI.toast({ message: `Material set to ${element}`, variant: "success" });
}
