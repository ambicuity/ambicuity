// Renders every SVG (final, motion-settled frame) to PNG for visual review in CI.
// npm i --no-save playwright && npx playwright install chromium && node scripts/snapshot.mjs
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import { chromium } from 'playwright';
const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets'), out = path.join(root, 'snapshots');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const motion of ['reduce', 'no-preference']) {
  const page = await browser.newPage({ reducedMotion: motion });
  for (const f of fs.readdirSync(assets).filter(f => f.endsWith('.svg'))) {
    await page.goto(url.pathToFileURL(path.join(assets, f)).href);
    if (motion === 'no-preference') await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(out, `${f.replace('.svg', '')}-${motion}.png`), omitBackground: true });
  }
  await page.close();
}
await browser.close();
console.log('snapshots →', out);
