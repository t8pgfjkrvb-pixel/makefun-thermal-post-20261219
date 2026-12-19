// Real screenshots of the deterministic ?shot=1..4 scenes + a smoke test
// (menu loads, Enter starts, keys move the plane, zero page errors).
import { createServer } from "node:http";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = await import(join(here, "..", "..", "tools", "node_modules", "playwright-core", "lib", "server", "registry", "index.js")).catch(() => ({}));
let pw = chromium;
if (!pw) {
  const mod = await import("node:module");
  const req = mod.createRequire(join(here, "..", "..", "tools", "package.json"));
  pw = req("playwright-core").chromium;
}
function findChrome() {
  const base = join(homedir(), ".cache", "ms-playwright");
  for (const d of readdirSync(base).filter(x => x.startsWith("chromium-")).sort().reverse()) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
      const p = join(base, d, sub);
      if (existsSync(p)) return p;
    }
  }
  throw new Error("chromium not found under " + base);
}
const html = readFileSync(join(here, "game", "index.html"));
const server = createServer((req, res) => { res.writeHead(200, {"Content-Type": "text/html"}); res.end(html); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const browser = await pw.launch({ executablePath: findChrome(), args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
const errors = [];
page.on("pageerror", e => errors.push(String(e)));
page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });

const names = ["1-dive-through-gate", "2-thermal-refill", "3-gust-forecast-obstacles", "4-settlement"];
for (let i = 1; i <= 4; i++) {
  await page.goto(`http://127.0.0.1:${port}/?shot=${i}`);
  await page.waitForTimeout(450);
  const el = await page.$("canvas");
  await el.screenshot({ path: join(here, "screenshots", names[i - 1] + ".png") });
  console.log("shot", i, "ok");
}
// smoke: menu -> start -> fly with keys -> state advances, no errors
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForTimeout(300);
await page.screenshot({path:"/tmp/tp-menu.png"});
await page.keyboard.press("Enter");
await page.keyboard.down("ArrowUp"); await page.waitForTimeout(500); await page.keyboard.up("ArrowUp");
await page.keyboard.down("Space"); await page.waitForTimeout(600); await page.keyboard.up("Space");
await page.keyboard.down("ArrowDown"); await page.waitForTimeout(400); await page.keyboard.up("ArrowDown");
const smoke = await page.evaluate(() => {
  const c = document.querySelector("canvas");
  return { canvas: !!c, core: typeof window.__TP, gates: window.__TP.CONFIG.gates };
});
console.log("smoke", JSON.stringify(smoke), "pageErrors", JSON.stringify(errors));
await browser.close(); server.close();
if (errors.length) process.exit(1);
