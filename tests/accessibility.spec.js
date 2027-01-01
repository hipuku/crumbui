// axe on every page, in light and dark. One browser is enough: it reads the same page in all of them
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';
import { measure } from '../scripts/measure.mjs';
import { open, slugs } from './pages.js';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
test.skip(({ browserName }) => browserName !== 'chromium');

for (const theme of ['light', 'dark']) for (const slug of ['', 'installation', 'tokens', 'accessibility', 'ai-agents', 'changelog', ...slugs]) test(`${slug || 'homepage'}, ${theme}`, async ({ page }) => {
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await open(page, slug);
  // On the homepage, each section is hidden until someone gets to it
  if (!slug) { await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } }); await expect(page.locator('[data-enter]')).toHaveCount(0); }
  await page.waitForTimeout(500);
  for (const frame of page.frames()) await frame.evaluate(axe);
  const found = await page.evaluate(async () => (await window.axe.run(document)).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', ')}`));
  expect(found).toEqual([]);
});

// The results on each page are the ones measured now. If this fails and the change is right, run `node scripts/measure.mjs`
const measured = JSON.parse(readFileSync(new URL('../site/measured.json', import.meta.url), 'utf8'));
for (const slug of slugs) test(`${slug}: the results on its page are true`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { problems, where, ...rest } = await measure(page, slug);
  expect(problems, String(where)).toEqual([]);
  // Words are a few pixels wider or narrower on another computer, so a width can be up to 4 off. A height can't
  const was = measured[slug]; if (rest.press && was.press && Math.abs(rest.press[0] - was.press[0]) <= 4) rest.press[0] = was.press[0];
  expect({ problems: 0, ...rest }).toEqual(was);
});
