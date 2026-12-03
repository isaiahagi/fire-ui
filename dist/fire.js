/*!
 * Fire UI · runtime v1.0.0
 * Zero dependencies. Works as a plain <script> (window.FireUI) or as an ESM import.
 * Everything is progressive: markup alone is already usable; JS only adds motion.
 */
(function (global, factory) {
  if (typeof module === "object" && typeof module.exports === "object") {
    module.exports = factory();
  } else {
    global.FireUI = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ======================================================================
     0 · Environment
     ====================================================================== */

  var motionQuery = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduceMotion = Boolean(motionQuery && motionQuery.matches);

  var hasHover =
    typeof matchMedia === "function" ? matchMedia("(hover: hover)").matches : true;

  function clamp(n, min, max) {
    return n < min ? min : n > max ? max : n;
  }

  function raf(fn) {
    return requestAnimationFrame(fn);
  }

  function onAnimEnd(el, cb, fallback) {
    var done = false;
    function finish(e) {
      if (done || (e && e.target !== el)) return;
      done = true;
      el.removeEventListener("animationend", finish);
      cb();
    }
    el.addEventListener("animationend", finish);
    setTimeout(finish, fallback || 700);
  }

  var uid = 0;
  function nextId(prefix) {
    uid += 1;
    return prefix + "-" + uid;
  }

  /* ======================================================================
     1 · Spring
     A real critically-damped spring integrated in JS.
     Used for anything CSS cubic-beziers can't express well
     (pointer-driven magnify, reorder, drag-release).
     ====================================================================== */

  function spring(options) {
    var cfg = Object.assign(
      { stiffness: 320, damping: 30, mass: 1, precision: 0.01, velocity: 0 },
      options
    );
    var value = cfg.from || 0;
    var target = cfg.to != null ? cfg.to : value;
    var velocity = cfg.velocity;
    var last = performance.now();
    var frame = 0;
    var running = false;
    var onUpdate = cfg.onUpdate || function () {};
    var onRest = cfg.onRest || function () {};

    function step(now) {
      var dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      // semi-implicit Euler — stable at these stiffnesses
      var force = -cfg.stiffness * (value - target);
      var damp = -cfg.damping * velocity;
      velocity += ((force + damp) / cfg.mass) * dt;
      value += velocity * dt;

      if (Math.abs(velocity) < cfg.precision && Math.abs(value - target) < cfg.precision) {
        value = target;
        running = false;
        onUpdate(value);
        onRest(value);
        return;
      }
      onUpdate(value);
      frame = raf(step);
    }

    return {
      set: function (next) {
        target = next;
        if (reduceMotion) {
          this.stop();
          value = target;
          velocity = 0;
          onUpdate(value);
          onRest(value);
          return;
        }
        if (!running) {
          running = true;
          last = performance.now();
          frame = raf(step);
        }
      },
      stop: function () {
        running = false;
        cancelAnimationFrame(frame);
      },
      get value() {
        return value;
      },
    };
  }

  /* ======================================================================
     2 · Animated element surfaces
     Domain-warped value-noise field, rendered at low resolution and
     upscaled under a heavy blur. Looks like heat / water, costs ~1ms.
     ====================================================================== */

  var PALETTES = {
    fire: [
      [0.0, [26, 6, 4]],
      [0.28, [104, 22, 10]],
      [0.52, [206, 62, 18]],
      [0.74, [255, 128, 42]],
      [0.9, [255, 198, 120]],
      [1.0, [255, 246, 226]],
    ],
    water: [
      [0.0, [2, 14, 26]],
      [0.3, [4, 48, 78]],
      [0.55, [10, 106, 178]],
      [0.76, [58, 196, 240]],
      [0.92, [168, 236, 255]],
      [1.0, [240, 253, 255]],
    ],
    aurora: [
      [0.0, [8, 6, 18]],
      [0.3, [46, 26, 92]],
      [0.55, [118, 70, 210]],
      [0.72, [58, 206, 190]],
      [0.88, [176, 240, 232]],
      [1.0, [244, 250, 255]],
    ],
    ember: [
      [0.0, [10, 8, 12]],
      [0.4, [52, 40, 44]],
      [0.7, [140, 106, 96]],
      [0.88, [222, 186, 164]],
      [1.0, [255, 240, 232]],
    ],
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function palette(pal, t) {
    t = clamp(t, 0, 1);
    for (var i = 1; i < pal.length; i++) {
      if (t <= pal[i][0]) {
        var a = pal[i - 1];
        var b = pal[i];
        var f = (t - a[0]) / (b[0] - a[0] || 1);
        return [
          lerp(a[1][0], b[1][0], f),
          lerp(a[1][1], b[1][1], f),
          lerp(a[1][2], b[1][2], f),
        ];
      }
    }
    return pal[pal.length - 1][1];
  }

  // deterministic hash → [0,1)
  function hash(x, y, z) {
    var h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function fade(t) {
    return t * t * (3 - 2 * t);
  }

  function valueNoise(x, y, z) {
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    var xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);

    var c000 = hash(xi, yi, zi), c100 = hash(xi + 1, yi, zi);
    var c010 = hash(xi, yi + 1, zi), c110 = hash(xi + 1, yi + 1, zi);
    var c001 = hash(xi, yi, zi + 1), c101 = hash(xi + 1, yi, zi + 1);
    var c011 = hash(xi, yi + 1, zi + 1), c111 = hash(xi + 1, yi + 1, zi + 1);

    var x00 = lerp(c000, c100, xf), x10 = lerp(c010, c110, xf);
    var x01 = lerp(c001, c101, xf), x11 = lerp(c011, c111, xf);
    return lerp(lerp(x00, x10, yf), lerp(x01, x11, yf), zf);
  }

  function fbm(x, y, z, octaves) {
    var sum = 0, amp = 0.5, norm = 0;
    for (var i = 0; i < octaves; i++) {
      sum += valueNoise(x, y, z) * amp;
      norm += amp;
      x *= 2.02;
      y *= 2.02;
      z *= 1.6;
      amp *= 0.5;
    }
    return sum / norm;
  }

  var fields = new Set();

  function Surface(canvas, options) {
    var opts = Object.assign(
      {
        mode: "fire",
        speed: 0.22,
        scale: 2.6,
        contrast: 1.15,
        hot: 1,
        resolution: 108,
      },
      options
    );

    this.canvas = canvas;
    this.opts = opts;
    this.ctx = canvas.getContext("2d", { alpha: false });
    if (!this.ctx) return;
    this.palette = PALETTES[opts.mode] || PALETTES.fire;
    this.visible = true;
    this.running = false;
    this.time = Math.random() * 100;
    this.frame = 0;
    this.last = 0;

    this.resize();
    this.bind();
  }

  Surface.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var aspect = rect.height > 0 ? rect.width / rect.height : 1;
    var w = Math.round(clamp(this.opts.resolution, 24, 200));
    var h = Math.round(clamp(w / (aspect || 1), 18, 200));
    if (!this.image || this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.image = this.ctx.createImageData(w, h);
    }
    this.w = w;
    this.h = h;
  };

  Surface.prototype.bind = function () {
    var self = this;

    if (typeof ResizeObserver === "function") {
      this.ro = new ResizeObserver(function () {
        self.resize();
        if (!self.running) self.render();
      });
      this.ro.observe(this.canvas);
    }

    if (typeof IntersectionObserver === "function") {
      this.io = new IntersectionObserver(
        function (entries) {
          self.visible = entries[0].isIntersecting;
          if (self.visible) self.start();
          else self.stop();
        },
        { rootMargin: "120px" }
      );
      this.io.observe(this.canvas);
    } else {
      this.start();
    }
  };

  Surface.prototype.render = function (dt) {
    var w = this.w, h = this.h, ctx = this.ctx, img = this.image;
    if (!img) return;

    var o = this.opts;
    var t = this.time;
    var s = o.scale;
    var data = img.data;
    var i = 0;
    var heatBias = o.mode === "fire" || o.mode === "ember" ? 0.34 : 0.12;

    for (var y = 0; y < h; y++) {
      var yn = y / h;
      for (var x = 0; x < w; x++) {
        var xn = x / w;

        // domain warp — the thing that makes it read as fluid, not clouds
        var wx = fbm(xn * s + 11.3, yn * s * 1.4, t * 0.6, 2);
        var wy = fbm(xn * s * 1.3 + 4.1, yn * s - 7.7, t * 0.45 + 20, 2);

        var v = fbm(
          xn * s * 1.5 + wx * 1.8,
          yn * s * 1.1 + wy * 1.8 - t * 0.12,
          t,
          3
        );

        // vertical heat gradient: brighter at the base for fire, top for water
        var bias = o.mode === "water" ? 1 - yn : o.mode === "aurora" ? 0.5 : yn;
        v = clamp((v - 0.5) * o.contrast + 0.5 + bias * heatBias * o.hot, 0, 1);
        v = v * v * 0.55 + v * 0.45; // slight S-curve, kills muddy midtones

        var c = palette(this.palette, v);
        data[i++] = c[0];
        data[i++] = c[1];
        data[i++] = c[2];
        data[i++] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  };

  Surface.prototype.tick = function (now) {
    if (!this.running) return;
    if (!this.canvas.isConnected) {
      this.destroy();
      return;
    }
    var dt = (now - this.last) / 1000;

    // 30fps is plenty under a 18px blur — and keeps phones cool
    if (dt >= 1 / 30) {
      this.last = now;
      this.time += Math.min(dt, 0.1) * this.opts.speed * 10;
      this.render(dt);
    }
    this.frame = raf(this.tick.bind(this));
  };

  Surface.prototype.start = function () {
    if (reduceMotion) {
      if (!this.painted) {
        this.render(0);
        this.painted = true;
      }
      return;
    }
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.frame = raf(this.tick.bind(this));
  };

  Surface.prototype.stop = function () {
    this.running = false;
    cancelAnimationFrame(this.frame);
  };

  Surface.prototype.destroy = function () {
    this.stop();
    this.ro?.disconnect();
    this.io?.disconnect();
    fields.delete(this);
    delete this.canvas.__fireSurface;
  };

  motionQuery?.addEventListener("change", function (event) {
    reduceMotion = event.matches;
    fields.forEach(function (field) {
      if (reduceMotion) field.stop();
      else if (field.visible) field.start();
    });
  });

  function surface(canvas, options) {
    if (!canvas || !canvas.getContext) return null;
    if (canvas.__fireSurface) return canvas.__fireSurface;
    var inst = new Surface(canvas, options);
    if (!inst.ctx) return null;
    canvas.__fireSurface = inst;
    fields.add(inst);
    inst.start();
    return inst;
  }

  /* ======================================================================
     3 · Ripple (pointer water)
     ====================================================================== */

  function ripple(host, clientX, clientY) {
    if (reduceMotion) return;
    var rect = host.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) * 1.6;
    var ring = document.createElement("span");
    ring.className = "fire-ripple-ring";
    ring.style.width = size + "px";
    ring.style.height = size + "px";
    ring.style.left = clientX - rect.left - size / 2 + "px";
    ring.style.top = clientY - rect.top - size / 2 + "px";
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.appendChild(ring);
    setTimeout(function () {
      ring.remove();
    }, 1200);
  }

  /* ======================================================================
     4 · Glass sheen — pointer tracking
     ====================================================================== */

  function sheen(el) {
    var pending = false;
    var mx = 0.5, my = 0;

    function paint() {
      pending = false;
      el.style.setProperty("--fire-mx", (mx * 100).toFixed(1) + "%");
      el.style.setProperty("--fire-my", (my * 100).toFixed(1) + "%");
    }

    el.addEventListener(
      "pointermove",
      function (e) {
        var r = el.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width;
        my = (e.clientY - r.top) / r.height;
        if (!pending) {
          pending = true;
          raf(paint);
        }
      },
      { passive: true }
    );

    el.addEventListener("pointerleave", function () {
      mx = 0.5;
      my = 0;
      if (!pending) {
        pending = true;
        raf(paint);
      }
    });
  }

  /* ======================================================================
     5 · Segmented control
     ====================================================================== */

  function segmented(root) {
    var buttons = Array.prototype.slice.call(
      root.querySelectorAll("button[role='tab'], button")
    ).filter(function (b) {
      return !b.classList.contains("fire-segmented__thumb");
    });
    if (!buttons.length) return;

    var thumb = root.querySelector(".fire-segmented__thumb");
    if (!thumb) {
      thumb = document.createElement("span");
      thumb.className = "fire-segmented__thumb";
      thumb.setAttribute("aria-hidden", "true");
      root.insertBefore(thumb, root.firstChild);
    }

    function select(index, emit) {
      var btn = buttons[index];
      if (!btn) return;
      buttons.forEach(function (b, i) {
        b.setAttribute("aria-selected", i === index ? "true" : "false");
        b.tabIndex = i === index ? 0 : -1;
      });
      thumb.style.setProperty("--_x", "calc(" + btn.offsetLeft + "px - var(--_pad))");
      thumb.style.setProperty("--_w", btn.offsetWidth + "px");

      if (emit) {
        root.dispatchEvent(
          new CustomEvent("fire:change", {
            detail: { index: index, value: btn.dataset.value || btn.textContent.trim() },
            bubbles: true,
          })
        );
      }
    }

    var initial = buttons.findIndex(function (b) {
      return b.getAttribute("aria-selected") === "true";
    });
    select(initial < 0 ? 0 : initial, false);

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        select(i, true);
      });
      btn.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % buttons.length;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + buttons.length) % buttons.length;
        if (next != null) {
          e.preventDefault();
          select(next, true);
          buttons[next].focus();
        }
      });
    });

    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(function () {
        var active = buttons.findIndex(function (b) {
          return b.getAttribute("aria-selected") === "true";
        });
        select(active < 0 ? 0 : active, false);
      });
      ro.observe(root);
    }
    root.__fireSegment = { select: select };
  }

  /* ======================================================================
     6 · Slider fill
     ====================================================================== */

  function slider(root) {
    var input = root.querySelector("input[type='range']");
    if (!input) return;

    function paint() {
      var min = parseFloat(input.min || 0);
      var max = parseFloat(input.max || 100);
      var val = parseFloat(input.value);
      var pct = ((val - min) / (max - min || 1)) * 100;
      root.style.setProperty("--_val", pct + "%");
      input.setAttribute("aria-valuetext", input.dataset.suffix ? val + input.dataset.suffix : String(val));
    }

    input.addEventListener("input", paint);
    paint();
  }

  /* ======================================================================
     7 · Sheets
     ====================================================================== */

  var openSheets = [];

  function getFocusable(el) {
    return Array.prototype.slice
      .call(
        el.querySelectorAll(
          "a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])"
        )
      )
      .filter(function (n) {
        return n.offsetParent !== null;
      });
  }

  function openSheet(id, trigger) {
    var panel = typeof id === "string" ? document.getElementById(id) : id;
    if (!panel) return null;
    if (panel.dataset.open === "true") return null;

    var scrim = document.createElement("div");
    scrim.className = "fire-scrim";
    scrim.setAttribute("data-fire-scrim", "");
    document.body.appendChild(scrim);

    var lastFocus = trigger || document.activeElement;
    var listeners = new AbortController();
    var signal = listeners.signal;
    var oldOverflow = document.body.style.overflow;
    panel.hidden = false;
    panel.dataset.open = "true";
    panel.removeAttribute("data-closing");
    document.body.style.overflow = "hidden";

    var focusables = getFocusable(panel);
    panel.tabIndex = -1;
    (focusables[0] || panel).focus({ preventScroll: true });

    var entry = { panel: panel, scrim: scrim, lastFocus: lastFocus };
    openSheets.push(entry);

    function close() {
      if (entry.closed) return;
      entry.closed = true;
      listeners.abort();
      panel.dataset.closing = "true";
      scrim.style.opacity = "0";
      onAnimEnd(panel, function () {
        panel.hidden = true;
        panel.dataset.open = "false";
        panel.removeAttribute("data-closing");
        panel.style.animation = "";
        panel.style.transition = "";
        panel.style.transform = "";
        scrim.remove();
        openSheets = openSheets.filter(function (s) {
          return s !== entry;
        });
        if (!openSheets.length) document.body.style.overflow = oldOverflow;
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        panel.dispatchEvent(new CustomEvent("fire:close", { bubbles: true }));
      }, 600);
    }

    scrim.addEventListener("click", close);

    var closer = panel.querySelectorAll("[data-fire-sheet-close]");
    closer.forEach(function (b) {
      b.addEventListener("click", close, { signal: signal });
    });

    panel.addEventListener(
      "keydown",
      function trap(e) {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
          return;
        }
        if (e.key !== "Tab") return;
        var nodes = getFocusable(panel);
        if (!nodes.length) return;
        var first = nodes[0];
        var last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      },
      { capture: true, signal: signal }
    );

    // swipe-to-dismiss on touch
    if ("ontouchstart" in window) {
      var startY = 0, dragging = false, currentY = 0;
      panel.addEventListener(
        "touchstart",
        function (e) {
          if (!e.target.closest(".fire-sheet__handle") || panel.classList.contains("fire-sheet--center")) return;
          startY = e.touches[0].clientY;
          dragging = true;
          currentY = 0;
          panel.style.animation = "none";
          panel.style.transition = "none";
        },
        { passive: true, signal: signal }
      );
      panel.addEventListener(
        "touchmove",
        function (e) {
          if (!dragging) return;
          currentY = Math.max(0, e.touches[0].clientY - startY);
          panel.style.transform = "translateY(" + currentY + "px)";
        },
        { passive: true, signal: signal }
      );
      panel.addEventListener("touchend", function () {
        if (!dragging) return;
        dragging = false;
        panel.style.transition = "transform 300ms cubic-bezier(0.32,0.72,0,1)";
        if (currentY > 90) {
          panel.style.transform = "translateY(102%)";
          setTimeout(close, 180);
        } else {
          panel.style.transform = "translateY(0)";
          setTimeout(function () {
            panel.style.transition = "";
            panel.style.transform = "";
          }, 320);
        }
      }, { signal: signal });
    }

    panel.dispatchEvent(new CustomEvent("fire:open", { bubbles: true }));
    return { panel: panel, close: close };
  }

  /* ======================================================================
     8 · Toast
     ====================================================================== */

  var ICONS = {
    success:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    danger:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".9" fill="currentColor" stroke="none"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".9" fill="currentColor" stroke="none"/></svg>',
  };

  function toast(options) {
    var opts = typeof options === "string" ? { message: options } : options || {};
    var host = document.querySelector(".fire-toasts");
    if (!host) {
      host = document.createElement("div");
      host.className = "fire-toasts";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }

    var variant = ["success", "danger"].includes(opts.variant) ? opts.variant : "info";
    var el = document.createElement("div");
    el.className = "fire-toast" + (variant !== "info" ? " fire-toast--" + variant : "");
    el.innerHTML = '<span class="fire-toast__icon" aria-hidden="true">' + ICONS[variant] + "</span>";
    var body = document.createElement("span");
    body.className = "fire-toast__body";
    if (opts.title) {
      var title = document.createElement("b");
      title.textContent = opts.title;
      body.append(title, " ");
    }
    body.append(String(opts.message ?? ""));
    el.append(body);
    host.appendChild(el);

    var timer = setTimeout(dismiss, opts.duration || 3200);

    function dismiss() {
      if (el.dataset.closing === "true") return;
      clearTimeout(timer);
      el.dataset.closing = "true";
      onAnimEnd(el, function () {
        el.remove();
      }, 400);
    }

    el.addEventListener("click", dismiss);
    return { dismiss: dismiss };
  }

  /* ======================================================================
     9 · Accordion
     ====================================================================== */

  function accordion(root) {
    var items = root.querySelectorAll(".fire-acc-item");
    items.forEach(function (item) {
      var trigger = item.querySelector(".fire-acc-trigger");
      if (!trigger || trigger.__fireBound) return;
      trigger.__fireBound = true;
      var panelId = trigger.getAttribute("aria-controls") || nextId("fire-acc");
      trigger.setAttribute("aria-controls", panelId);
      var panel = item.querySelector(".fire-acc-panel");
      if (panel) panel.id = panelId;
      trigger.setAttribute("aria-expanded", item.dataset.open === "true" ? "true" : "false");

      trigger.addEventListener("click", function () {
        var isOpen = item.dataset.open === "true";
        if (root.dataset.fireAccordion === "single") {
          items.forEach(function (other) {
            other.dataset.open = "false";
            var t = other.querySelector(".fire-acc-trigger");
            if (t) t.setAttribute("aria-expanded", "false");
          });
        }
        item.dataset.open = isOpen ? "false" : "true";
        trigger.setAttribute("aria-expanded", isOpen ? "false" : "true");
      });
    });
  }

  /* ======================================================================
     10 · Count-up numbers
     ====================================================================== */

  function countTo(el, value, opts) {
    var o = Object.assign({ duration: 900, decimals: 0, prefix: "", suffix: "" }, opts);
    var from = parseFloat(el.dataset.from || 0);
    var start = performance.now();

    function fmt(n) {
      return (
        o.prefix +
        n.toLocaleString(undefined, {
          minimumFractionDigits: o.decimals,
          maximumFractionDigits: o.decimals,
        }) +
        o.suffix
      );
    }

    if (reduceMotion) {
      el.textContent = fmt(value);
      return;
    }

    function frame(now) {
      var p = clamp((now - start) / o.duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(from + (value - from) * eased);
      if (p < 1) raf(frame);
      else el.dataset.from = value;
    }
    raf(frame);
  }

  function observeCounters(root) {
    if (typeof IntersectionObserver !== "function") return;
    var nodes = root.querySelectorAll("[data-fire-count]:not([data-fire-count-bound])");
    if (!nodes.length) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          io.unobserve(el);
          countTo(el, parseFloat(el.dataset.fireCount), {
            decimals: parseInt(el.dataset.fireDecimals || "0", 10),
            prefix: el.dataset.firePrefix || "",
            suffix: el.dataset.fireSuffix || "",
          });
        });
      },
      { threshold: 0.4 }
    );
    nodes.forEach(function (n) {
      n.dataset.fireCountBound = "";
      io.observe(n);
    });
  }

  /* ======================================================================
     11 · Dock magnify
     ====================================================================== */

  function dock(root) {
    var items = Array.prototype.slice.call(root.querySelectorAll(".fire-dock__item"));
    if (!items.length || reduceMotion) return;

    items.forEach(function (item) {
      item.addEventListener("pointermove", function (e) {
        var r = item.getBoundingClientRect();
        var cy = (e.clientY - r.top) / r.height;
        var falloff = clamp(1 - Math.abs(cy - 0.5) * 1.6, 0, 1);
        var scale = 1 + falloff * 0.26;
        item.style.transform =
          "scale(" + scale.toFixed(3) + ") translateY(" + (-6 * falloff).toFixed(1) + "px)";
      });
      item.addEventListener("pointerleave", function () {
        item.style.transform = "";
      });
    });
  }

  /* ======================================================================
     12 · Theme
     ====================================================================== */

  function theme(target, config) {
    var el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    if (config.element) el.setAttribute("data-fire-element", config.element);
    if (config.scheme) el.setAttribute("data-fire-scheme", config.scheme);
    if (config.shape) el.setAttribute("data-fire-shape", config.shape);
    if (config.motion === false) el.setAttribute("data-fire-motion", "off");
    if (config.glass != null) {
      el.style.setProperty("--fire-glass-blur", config.glass + "px");
    }
    if (config.radius != null) {
      el.style.setProperty("--fire-radius-card", config.radius + "px");
      el.style.setProperty("--fire-radius-control", Math.min(config.radius, 999) + "px");
    }
  }

  /* ======================================================================
     13 · Init / bind everything declaratively
     ====================================================================== */

  function bind(root) {
    var scope = root || document;

    // glass sheen
    scope.querySelectorAll(".fire-glass, .fire-card--spot, .fire-glass--shimmer").forEach(function (el) {
      if (el.__fireSheen) return;
      el.__fireSheen = true;
      if (hasHover) sheen(el);
    });

    // surfaces
    scope.querySelectorAll("canvas[data-fire-surface]").forEach(function (canvas) {
      surface(canvas, {
        mode: canvas.dataset.fireSurface || "fire",
        speed: parseFloat(canvas.dataset.fireSpeed || "0.22"),
        scale: parseFloat(canvas.dataset.fireScale || "2.6"),
        hot: parseFloat(canvas.dataset.fireHot || "1"),
      });
    });

    // segmented
    scope.querySelectorAll(".fire-segmented").forEach(function (el) {
      if (el.__fireSegment) return;
      segmented(el);
    });

    // sliders
    scope.querySelectorAll(".fire-slider").forEach(function (el) {
      if (el.__fireSlider) return;
      el.__fireSlider = true;
      slider(el);
    });

    // ripple opt-in
    scope.querySelectorAll("[data-fire-ripple]").forEach(function (el) {
      if (el.__fireRipple) return;
      el.__fireRipple = true;
      el.addEventListener("pointerdown", function (e) {
        ripple(el, e.clientX, e.clientY);
      });
    });

    // water surfaces ripple on click
    scope.querySelectorAll(".fire-surface--water").forEach(function (el) {
      if (el.__fireWater) return;
      el.__fireWater = true;
      el.addEventListener("pointerdown", function (e) {
        ripple(el, e.clientX, e.clientY);
      });
    });

    // sheet triggers
    scope.querySelectorAll("[data-fire-sheet]").forEach(function (trigger) {
      if (trigger.__fireSheet) return;
      trigger.__fireSheet = true;
      trigger.addEventListener("click", function () {
        openSheet(trigger.dataset.fireSheet, trigger);
      });
    });

    // toast triggers
    scope.querySelectorAll("[data-fire-toast]").forEach(function (trigger) {
      if (trigger.__fireToast) return;
      trigger.__fireToast = true;
      trigger.addEventListener("click", function () {
        toast({
          message: trigger.dataset.fireToast,
          variant: trigger.dataset.fireToastVariant || "info",
          duration: parseInt(trigger.dataset.fireToastDuration || "3200", 10),
        });
      });
    });

    // accordions
    scope.querySelectorAll(".fire-accordion").forEach(function (el) {
      if (el.__fireAcc) return;
      el.__fireAcc = true;
      accordion(el);
    });

    // tabs (inline)
    scope.querySelectorAll(".fire-tabs").forEach(function (tabs) {
      if (tabs.__fireTabs) return;
      tabs.__fireTabs = true;
      var buttons = tabs.querySelectorAll("button");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          buttons.forEach(function (b) {
            b.setAttribute("aria-selected", b === btn ? "true" : "false");
          });
          tabs.dispatchEvent(
            new CustomEvent("fire:tab", {
              detail: { index: Array.prototype.indexOf.call(buttons, btn), button: btn },
              bubbles: true,
            })
          );
        });
      });
    });

    // docks
    scope.querySelectorAll(".fire-dock").forEach(function (el) {
      if (el.__fireDock) return;
      el.__fireDock = true;
      dock(el);
    });

    // switches: keep [data-on] in sync for styling hooks
    scope.querySelectorAll(".fire-switch input").forEach(function (input) {
      if (input.__fireSwitch) return;
      input.__fireSwitch = true;
      var sync = function () {
        var host = input.closest(".fire-switch");
        if (host) host.dataset.on = input.checked ? "true" : "false";
      };
      input.addEventListener("change", sync);
      sync();
    });

    observeCounters(scope);
  }

  var api = {
    version: "1.0.0",
    spring: spring,
    surface: surface,
    ripple: ripple,
    toast: toast,
    sheet: openSheet,
    segmented: segmented,
    accordion: accordion,
    countTo: countTo,
    theme: theme,
    init: function (root) {
      bind(root || document);
      return api;
    },
    refresh: function (root) {
      bind(root || document);
      return api;
    },
    // escape hatch for anything custom
    palettes: PALETTES,
    get reduceMotion() { return reduceMotion; },
  };

  if (typeof document === "undefined") return api;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bind(document);
    });
  } else {
    bind(document);
  }

  // Global escape closes the top-most sheet
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !openSheets.length) return;
    var top = openSheets[openSheets.length - 1];
    var scrim = top.scrim;
    if (scrim) scrim.click();
  });

  return api;
});
