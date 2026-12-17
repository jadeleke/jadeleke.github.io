// Render the version-controlled sharing artwork. Requires Playwright and Edge.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    const svg = fs.readFileSync(path.join(root, 'assets/social-card.svg'), 'utf8');
    await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await page.locator('svg').screenshot({ path: path.join(root, 'assets/social-card.png') });
    console.log('Rendered current sharing artwork at1200x630.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
