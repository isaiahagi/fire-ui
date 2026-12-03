const canvas = document.querySelector("canvas");
const ambient = document.querySelector("#ambient");
ambient.addEventListener("change", () => { canvas.hidden = !ambient.checked; });
