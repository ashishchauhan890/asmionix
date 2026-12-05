// node screenshot.mjs <url> [label]
// Saves to "./temporary screenshots/screenshot-N[-label].png" (auto-incremented, never overwritten).
// Optional env: SHOT_W (default 1440), SHOT_H (default 900), SHOT_Y (scroll position in px),
//               SHOT_FULL=1 (full page), PUPPETEER_DIR (folder whose node_modules has puppeteer-core),
//               CHROME_PATH (browser executable).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [url = 'http://localhost:3000', label] = process.argv.slice(2);
const req = createRequire(join(resolve(process.env.PUPPETEER_DIR || '.'), 'noop.js'));
let puppeteer;
try { puppeteer = req('puppeteer-core'); } catch { puppeteer = req('puppeteer'); }

const chromes = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = chromes.find((p) => existsSync(p));

const outDir = resolve('temporary screenshots');
mkdirSync(outDir, { recursive: true });
const nums = readdirSync(outDir).map((f) => +(f.match(/^screenshot-(\d+)/)?.[1] ?? 0));
const n = Math.max(0, ...nums) + 1;
const out = join(outDir, `screenshot-${n}${label ? '-' + label : ''}.png`);

const browser = await puppeteer.launch({ headless: true, executablePath, args: ['--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: +(process.env.SHOT_W || 1440), height: +(process.env.SHOT_H || 900) });
await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));
if (process.env.SHOT_Y) {
  await page.evaluate((y) => (window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y)), +process.env.SHOT_Y);
  await new Promise((r) => setTimeout(r, 1200));
}
await page.screenshot({ path: out, fullPage: process.env.SHOT_FULL === '1' });
await browser.close();
console.log(out);
