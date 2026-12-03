/**
 * Fire UI · visual check harness
 * Drives headless Edge/Chrome over the DevTools protocol using only Node built-ins.
 *
 *   node scripts/shot.mjs <url> <out.png> [--w=1440] [--h=1020] [--dpr=1] [--wait=1500]
 *                        [--before="expr"] [--key=ArrowDown] [--eval="expr"] [--scroll=800] [--mobile]
 *
 * Prints console errors, failed requests and the result of --eval.
 */
import { spawn } from "node:child_process";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";

const args = process.argv.slice(2);
const url = args[0];
const out = args[1];
if (!url || !out) {
  console.error("usage: node scripts/shot.mjs <url> <out.png> [--w=] [--h=] [--dpr=] [--wait=] [--eval=] [--scroll=] [--mobile]");
  process.exit(1);
}

const opt = {};
for (const a of args.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] === undefined ? true : m[2];
}

const width = Number(opt.w || 1440);
const height = Number(opt.h || 1020);
const dpr = Number(opt.dpr || 1);
const waitMs = Number(opt.wait || 1600);

const BINARIES = [
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];

const { existsSync } = await import("node:fs");
const bin = BINARIES.find((b) => existsSync(b));
if (!bin) {
  console.error("No Chromium-based browser found.");
  process.exit(1);
}

const port = 9333 + Math.floor(Math.random() * 300);
const profile = path.join(os.tmpdir(), "fire-ui-shot-" + Date.now());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const child = spawn(
  bin,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--hide-scrollbars",
    "--disable-extensions",
    "--mute-audio",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { stdio: "ignore" }
);

async function waitForDevtools() {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (res.ok) return await res.json();
    } catch {}
    await sleep(120);
  }
  throw new Error("DevTools endpoint never came up");
}

let ws;
let id = 0;
const pending = new Map();
const events = [];

function send(method, params = {}, sessionId) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params, sessionId }));
  return new Promise((resolve, reject) => {
    pending.set(msgId, { resolve, reject });
    setTimeout(() => {
      if (pending.has(msgId)) {
        pending.delete(msgId);
        reject(new Error("CDP timeout: " + method));
      }
    }, 20000).unref();
  });
}

const consoleErrors = [];
const failedRequests = [];
const reqUrls = new Map();

try {
  await waitForDevtools();
  const target = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })
  ).json();

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      return;
    }
    events.push(msg);
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
    }
    if (msg.method === "Runtime.exceptionThrown") {
      consoleErrors.push(msg.params.exceptionDetails.exception?.description || "exception");
    }
    if (msg.method === "Network.loadingFailed") {
      failedRequests.push(
        msg.params.errorText + " " + (reqUrls.get(msg.params.requestId) || msg.params.requestId)
      );
    }
    if (msg.method === "Network.requestWillBeSent") {
      reqUrls.set(msg.params.requestId, msg.params.request.url);
      if (msg.params.redirectResponse) {
        reqUrls.set(msg.params.requestId + ":redirect", msg.params.redirectResponse.url);
      }
    }
  };

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  if (opt.reduce) {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  }
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: dpr,
    mobile: Boolean(opt.mobile),
  });
  if (opt.mobile) {
    await send("Emulation.setTouchEmulationEnabled", { enabled: true });
    await send("Emulation.setUserAgentOverride", {
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    });
  }

  await send("Page.navigate", { url });
  await sleep(waitMs);

  if (opt.scroll) {
    await send("Runtime.evaluate", {
      expression: `window.scrollTo({top:${Number(opt.scroll)},behavior:'instant'})`,
    });
    await sleep(900);
  }

  // health report
  const report = await send("Runtime.evaluate", {
    expression: `(function(){
      var s = document.styleSheets, n = 0, rules = 0, bad = [];
      for (var i=0;i<s.length;i++){
        n++;
        try { rules += s[i].cssRules.length; } catch(e){ bad.push(s[i].href||'inline'); }
      }
      var btn = document.querySelector('.fire-btn, .fire-glass, body');
      var cs = btn ? getComputedStyle(btn) : null;
      return JSON.stringify({
        sheets: n, rules: rules, unreadable: bad,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        bodyFont: getComputedStyle(document.body).fontFamily.slice(0,40),
        sampleRadius: cs ? cs.borderRadius : null,
        docHeight: document.documentElement.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth
      });
    })()`,
    returnByValue: true,
  });
  console.log("health:", report.result.value);

  async function evaluate(expression) {
    const r = await send("Runtime.evaluate", {
      expression: String(expression),
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value ?? r.result.description;
  }

  if (opt.before) await evaluate(opt.before);
  if (opt.key) {
    const codes = { Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
    const key = String(opt.key);
    if (!Object.hasOwn(codes, key)) throw new Error(`Unsupported smoke-test key: ${key}`);
    for (const type of ["rawKeyDown", "keyUp"]) {
      await send("Input.dispatchKeyEvent", { type, key, code: key, windowsVirtualKeyCode: codes[key] });
    }
  }
  if (opt.eval) console.log("eval:", JSON.stringify(await evaluate(opt.eval)));

  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: Boolean(opt.full),
  });

  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, Buffer.from(shot.data, "base64"));

  if (consoleErrors.length) console.log("console errors:\n  " + consoleErrors.join("\n  "));
  if (failedRequests.length) console.log("failed requests:\n  " + failedRequests.join("\n  "));
  if (consoleErrors.length || failedRequests.length) process.exitCode = 1;
  console.log("saved " + out);
} catch (err) {
  console.error("shot failed:", err.message);
  process.exitCode = 1;
} finally {
  try {
    ws && ws.close();
  } catch {}
  child.kill();
  await sleep(200);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
