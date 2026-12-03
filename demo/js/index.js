/* Fire UI demo · index wiring (vanilla, no build step) */
(function () {
  "use strict";

  var FireUI = window.FireUI;
  var docEl = document.documentElement;

  /* ---------------- theme ---------------- */
  var toggle = document.getElementById("theme-toggle");
  var STORE = "fire-ui:theme";

  function applyScheme(scheme) {
    docEl.setAttribute("data-fire-scheme", scheme);
    if (toggle) {
      toggle.innerHTML =
        '<svg><use href="#i-' + (scheme === "dark" ? "moon" : "sun") + '" /></svg>' +
        '<span class="fire-tooltip" data-pos="top">Appearance</span>';
      toggle.setAttribute(
        "aria-label",
        scheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", scheme === "dark" ? "#07080b" : "#f2f3f7");
  }

  var stored = null;
  try {
    stored = localStorage.getItem(STORE);
  } catch (e) {}
  applyScheme(stored === "light" ? "light" : "dark");

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = docEl.getAttribute("data-fire-scheme") === "dark" ? "light" : "dark";
      applyScheme(next);
      try {
        localStorage.setItem(STORE, next);
      } catch (e) {}
      FireUI.refresh(document);
      FireUI.toast({ message: next === "dark" ? "Dark appearance" : "Light appearance" });
    });
  }

  /* ---------------- element switcher ---------------- */
  var dots = Array.prototype.slice.call(document.querySelectorAll(".switcher__dot"));
  var tiles = Array.prototype.slice.call(document.querySelectorAll(".tile[data-el]"));

  function setElement(name, silent) {
    docEl.setAttribute("data-fire-element", name);
    dots.forEach(function (d) {
      d.setAttribute("aria-pressed", d.dataset.el === name ? "true" : "false");
    });
    if (!silent) FireUI.toast({ message: "Element · " + name });
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      setElement(dot.dataset.el);
    });
  });

  tiles.forEach(function (tile) {
    tile.addEventListener("click", function () {
      setElement(tile.dataset.el);
      window.scrollTo({ top: 0, behavior: FireUI.reduceMotion ? "instant" : "smooth" });
    });
  });

  /* ---------------- player ---------------- */
  var playBtn = document.getElementById("play-btn");
  var playing = false;
  var equalizer = document.querySelectorAll(".player__eq i");
  equalizer.forEach(function (bar) { bar.style.animationPlayState = "paused"; });
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      playing = !playing;
      playBtn.innerHTML =
        '<svg><use href="#i-' + (playing ? "pause" : "play") + '" /></svg>';
      playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
      equalizer.forEach(function (bar) { bar.style.animationPlayState = playing ? "running" : "paused"; });
    });
  }

  /* ---------------- playground ---------------- */
  var preview = document.getElementById("play-preview");
  var codeOut = document.getElementById("code-out");
  var state = { radius: 30, blur: 42, sheen: 0.16, element: "ember", variant: "" };

  function paintCode() {
    if (!codeOut) return;
    codeOut.innerHTML =
      '<i>/* live · scoped to the preview */</i>\n' +
      '<b>[data-fire-element="' +
      state.element +
      '"]</b> .fire-glass' +
      (state.variant ? ".fire-glass--" + state.variant : "") +
      " {\n" +
      "  --fire-radius-card: <b>" +
      state.radius +
      "px</b>;\n" +
      "  --fire-glass-blur: <b>" +
      state.blur +
      "px</b>;\n" +
      "  --fire-sheen-strength: <b>" +
      state.sheen.toFixed(2) +
      "</b>;\n" +
      "}";
  }

  function paintPreview() {
    if (!preview) return;
    preview.style.setProperty("--fire-radius-card", state.radius + "px");
    preview.style.setProperty("--fire-glass-blur", state.blur + "px");
    preview.style.setProperty("--fire-sheen-strength", state.sheen);
    preview.setAttribute("data-fire-element", state.element);
    paintCode();
  }

  function bindSlider(id, labelId, key, scale, format) {
    var input = document.getElementById(id);
    var label = document.getElementById(labelId);
    if (!input) return;
    input.addEventListener("input", function () {
      var raw = parseFloat(input.value);
      state[key] = scale ? raw / scale : raw;
      if (label) label.textContent = format(raw);
      paintPreview();
    });
  }

  bindSlider("s-radius", "v-radius", "radius", 0, function (v) {
    return v + "px";
  });
  bindSlider("s-blur", "v-blur", "blur", 0, function (v) {
    return v + "px";
  });
  bindSlider("s-sheen", "v-sheen", "sheen", 100, function (v) {
    return (v / 100).toFixed(2);
  });

  var elementControl = document.getElementById("s-element");
  if (elementControl) {
    elementControl.addEventListener("fire:change", function (e) {
      state.element = e.detail.value;
      var out = document.getElementById("v-element");
      if (out) out.textContent = e.detail.value;
      paintPreview();
    });
  }

  // variant segmented (inside the preview)
  var variantControl = preview ? preview.querySelector(".fire-segmented") : null;
  if (variantControl) {
    variantControl.addEventListener("fire:change", function (e) {
      var map = { Glass: "", Tinted: "tinted", Molten: "molten" };
      state.variant = map[e.detail.value] != null ? map[e.detail.value] : "";
      preview.classList.remove("fire-glass--tinted", "fire-glass--molten");
      if (state.variant) preview.classList.add("fire-glass--" + state.variant);
      paintCode();
    });
  }

  // shader toggle
  var shaderToggle = preview ? preview.querySelector(".fire-switch input") : null;
  if (shaderToggle) {
    shaderToggle.addEventListener("change", function () {
      var field = preview.querySelector(".preview-field");
      if (field) field.hidden = !shaderToggle.checked;
    });
  }

  paintPreview();

  /* ---------------- copy clone ---------------- */
  var copyBtn = document.getElementById("copy-clone");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = "git clone https://github.com/isaiahagi/fire-ui";
      var done = function () {
        FireUI.toast({ message: "Command copied", variant: "success" });
        copyBtn.innerHTML = '<svg><use href="#i-check" /></svg>';
        setTimeout(function () {
          copyBtn.innerHTML = '<svg><use href="#i-copy" /></svg>';
        }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, unavailable);
      } else {
        unavailable();
      }
      function unavailable() { FireUI.toast("Clipboard unavailable. Select and copy the command."); }
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  var revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "-8% 0px -6% 0px", threshold: 0.08 }
    );
    revealNodes.forEach(function (n) {
      io.observe(n);
    });
  } else {
    revealNodes.forEach(function (n) {
      n.classList.add("is-in");
    });
  }

  /* ---------------- dock hide on scroll ---------------- */
  var dockWrap = document.getElementById("dock-wrap");
  var lastY = window.scrollY;
  window.addEventListener(
    "scroll",
    function () {
      if (!dockWrap) return;
      var y = window.scrollY;
      var goingDown = y > lastY && y > 320;
      dockWrap.setAttribute("data-hidden", goingDown ? "true" : "false");
      lastY = y;
    },
    { passive: true }
  );

  /* ---------------- "/" focuses search ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
    var input = document.querySelector(".fire-search input");
    if (!input) return;
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (/INPUT|TEXTAREA/.test(tag)) return;
    e.preventDefault();
    input.focus();
  });

  FireUI.refresh(document);
})();
