// axe on every page, in light and dark. One browser is enough: it reads the same page in all of them
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';
import { open, slugs } from './pages.js';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.skip(({ browserName }) => browserName !== 'chromium');

for (const theme of ['light', 'dark']) for (const slug of slugs) test(`${slug}, ${theme}`, async ({ page }) => {
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await open(page, slug);
  await page.waitForTimeout(500);
  for (const frame of page.frames()) await frame.evaluate(axe);
  const found = await page.evaluate(async () => (await window.axe.run(document)).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', ')}`));
  expect(found).toEqual([]);
});
