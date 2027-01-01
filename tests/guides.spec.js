// The homepage, and the pages under Getting started
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { changelog, guides, asText } from '../site/guides/index.js';
import { contrast, ratios } from '../site/guides/accessibility.js';
import { values } from '../site/guides/tokens.js';
import { open, slugs } from './pages.js';

const css = readFileSync(new URL('../src/tokens.css', import.meta.url), 'utf8'), all = guides(css);
const tokens = [...new Set([...css.matchAll(/(--crumb-[\w-]+)\s*:/g)].map(m => m[1]))];

for (const g of all) test(`${g.slug} opens, with all its sections`, async ({ page }) => {
  const problems = await open(page, g.slug);
  await expect(page).toHaveTitle(`${g.title}, Crumb UI`);
  await expect(page.locator('#nav [aria-current]')).toHaveText(g.title);
  await expect(page.locator('main section[id] > div > h2')).toHaveText(g.sections.map(s => s.title));
  expect(problems).toEqual([]);
});

for (const slug of ['', ...all.map(g => g.slug)]) test(`${slug || 'the homepage'} fits a phone`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, slug);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('every token is on the Tokens page, and in its text', async ({ page }) => {
  await open(page, 'tokens');
  const text = await page.locator('main').textContent(), file = asText(all.find(g => g.slug === 'tokens'), all);
  expect(tokens.length).toBeGreaterThan(90);
  expect(tokens.filter(t => !text.includes(t))).toEqual([]);
  expect(tokens.filter(t => !file.includes(t))).toEqual([]);
});

test('every section has its own address', async ({ page }) => {
  for (const g of all) {
    await open(page, g.slug);
    for (const { id } of g.sections) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  }
  await open(page, 'installation#theme');
  await expect(page.locator('#theme')).toBeInViewport();
});

test('the script for dark mode with a setting works', async ({ browser }) => {
  const page = await (await browser.newContext({ colorScheme: 'dark' })).newPage(), script = all[0].sections.find(s => s.id === 'theme').parts[0].ways['With a setting'][1];
  await page.route('**/try', r => r.fulfill({ contentType: 'text/html', body: `<html><head>${script}</head></html>` }));
  await page.goto('http://localhost:4401/try');
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  expect(await theme()).toBe('dark');
  await page.evaluate(() => { localStorage.theme = 'light'; });
  await page.reload();
  expect(await theme()).toBe('light');
});

test('every pair of colours has enough contrast', () => {
  const list = ratios(css);
  expect(list.length).toBeGreaterThan(10);
  expect(list.filter(r => r.light < r.need || r.dark < r.need)).toEqual([]);
});

test('a secondary button shows against what is behind it, also when you point at it', () => {
  const all = values(css), faint = [];
  for (const mode of ['light', 'dark']) for (const behind of ['bg', 'surface', 'floating', 'raised']) { const ratio = contrast(all[mode].get('color-raised-hover'), all[mode].get(`color-${behind}`)); if (ratio < 1.15) faint.push(`${mode}, hover on ${behind}: ${ratio.toFixed(2)}`); }
  for (const behind of ['bg', 'surface', 'floating']) { const ratio = contrast(all.light.get('color-raised-press'), all.light.get(`color-${behind}`)); if (ratio < 1.15) faint.push(`light, pressed on ${behind}: ${ratio.toFixed(2)}`); }
  // A Card you can press has muted text on the same colour
  for (const mode of ['light', 'dark']) { const ratio = contrast(all[mode].get('color-muted'), all[mode].get('color-raised-press')); if (ratio < 4.5) faint.push(`${mode}, muted text on pressed: ${ratio.toFixed(2)}`); }
  expect(faint).toEqual([]);
});

test('the homepage links to every page', async ({ page }) => {
  const problems = await open(page, '');
  await expect(page).toHaveTitle('Crumb UI');
  await expect(page.locator('#nav')).toBeHidden();
  await expect(page.locator('main > section > h2, .home-head > h2')).toHaveText(['Getting started', 'Features', 'Components']);
  const links = await page.locator('main a').evaluateAll(a => a.map(x => x.getAttribute('href')));
  for (const slug of [...slugs, ...all.map(g => g.slug)]) expect(links).toContain(`/${slug}`);
  await page.getByRole('link', { name: 'See the components' }).click();
  await expect(page.locator('#components')).toBeInViewport();
  expect(await page.locator('main footer a').evaluateAll(a => a.map(x => x.href))).toEqual(['mailto:hello@hipuku.dev', 'https://github.com/hipuku/crumbui']);
  // The heading is only there at the top
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page.locator('main h1')).toHaveText('Installation');
  await page.locator('#logo').click();
  await expect(page.locator('main h1')).toContainText('React components for web apps');
  expect(problems).toEqual([]);
});

test('the dots cross on the Tokens page', async ({ page }) => {
  await open(page, 'tokens');
  const race = page.locator('.race').first(), dot = race.locator('i').first(), play = page.locator('#movement .crumb-button').first();
  const x = async () => (await dot.boundingBox()).x;
  await play.scrollIntoViewIfNeeded();
  const before = await x();
  await play.click();
  await expect.poll(x).toBeGreaterThan(before + 100);
});

test('search finds a page, a section and a token', async ({ page }) => {
  await open(page, 'button');
  await page.keyboard.press('ControlOrMeta+k');
  const field = page.locator('.finder input'), first = page.locator('.finder [role=option]').first();
  for (const [word, name] of [['installation', 'Installation'], ['contrast', 'Accessibility'], ['--crumb-space-16', 'Tokens']]) {
    await field.fill(word);
    await expect(first).toHaveAttribute('data-name', name);
  }
  await page.keyboard.press('Enter');
  await expect(page.locator('main h1')).toHaveText('Tokens');
  await expect(page.getByRole('rowheader', { name: '--crumb-space-16' }).or(page.locator('td, th', { hasText: /^--crumb-space-16$/ })).first()).toBeInViewport();
});

const parts = page => page.locator('.demo-part').evaluateAll(list => list.filter(n => n.offsetWidth && n.style.transform).length);
const settle = page => expect(page.locator('.demo')).toHaveAttribute('data-together', '');

// Scrolls until the heading is gone, and `more` px further. The screen comes apart from there
const past = (page, more = 80) => page.evaluate(v => scrollTo(0, document.querySelector('.hero').offsetHeight + v), more);
// Apart means more than halfway there, and still. At the start the parts are slow enough to look still
const apart = page => expect.poll(() => page.evaluate(() => { const n = document.querySelector('[data-part="colours"]'), at = n.getBoundingClientRect(), was = window.was; window.was = [at.x, at.y]; return !!document.querySelector('.demo[data-named]') && !!was && Math.hypot(at.x - was[0], at.y - was[1]) < .5; }), { timeout: 8000, intervals: [400] }).toBe(true);

for (const [width, height] of [[1440, 900], [390, 844]]) test(`the homepage’s screen is whole at first, and comes apart further down, at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  const problems = await open(page, '');
  await settle(page);
  expect(await parts(page)).toBe(0);
  // It's under the heading, and most of it is in the window
  const words = await page.locator('.hero').boundingBox(), first = await page.locator('.demo').boundingBox();
  expect(first.y).toBeGreaterThanOrEqual(words.y + words.height); expect((height - first.y) / first.height).toBeGreaterThan(.7);
  // When the heading has gone, all of it is in the window
  await past(page, 0); await page.waitForTimeout(300); await settle(page);
  const box = await page.locator('.demo').boundingBox(), bar = await page.locator('.top').boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height); expect(box.y + box.height).toBeLessThanOrEqual(height);
  await past(page); await apart(page);
  expect(await parts(page)).toBeGreaterThan(5);
  await page.evaluate(() => scrollTo(0, 0));
  await settle(page); expect(await parts(page)).toBe(0); await expect(page.locator('.hero')).toHaveCSS('opacity', '1');
  expect(problems).toEqual([]);
});

for (const [width, height] of [[1440, 900], [1280, 640], [1000, 800], [768, 1024], [390, 844]]) test(`no part is on top of another at ${width} by ${height}, when they’re apart`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  await open(page, '');
  await past(page); await apart(page);
  const found = await page.evaluate(() => {
    const all = [...document.querySelectorAll('.demo-part')].filter(n => n.offsetWidth && n.dataset.part !== 'toast');
    // A component takes up its outline and the name on top of it
    const box = n => { const r = (n.querySelector('.demo-name') || n).getBoundingClientRect(), b = (n.querySelector('.demo-name > .crumb-badge') || n).getBoundingClientRect(); return { left: Math.min(r.left, b.left), right: Math.max(r.right, b.right), top: Math.min(r.top, b.top), bottom: r.bottom }; };
    const list = all.map(n => ({ name: n.dataset.part, ...box(n) })), over = [];
    list.forEach((a, i) => list.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) over.push(`${a.name} and ${b.name}`); }));
    return { over, outside: list.filter(b => b.left < 0 || b.right > innerWidth || b.top < document.querySelector('.top').offsetHeight || b.bottom > innerHeight).map(b => b.name) };
  });
  expect(found).toEqual({ over: [], outside: [] });
});

test('each component has its name when the screen is open, and the pointers are gone', async ({ page }) => {
  await open(page, '');
  const names = page.locator('.demo-name > .crumb-badge'), kit = await page.locator('.home-tiles h3').allTextContents();
  await expect(names.first()).toHaveCSS('opacity', '0');
  await past(page); await apart(page);
  for (const n of await names.all()) if (await n.isVisible()) { await expect(n).toHaveCSS('opacity', '1'); expect(kit.map(t => t.trim())).toContain((await n.textContent()).trim()); }
  for (const n of await page.locator('.demo-pointer').all()) await expect(n).toHaveCSS('opacity', '0');
  await page.evaluate(() => scrollTo(0, 0)); await settle(page);
  await expect(names.first()).toHaveCSS('opacity', '0');
});

test('the parts move apart without stopping in between, and stay apart', async ({ page }) => {
  await open(page, '');
  await page.waitForTimeout(1200);
  const { speeds, wider, back } = await page.evaluate(async () => {
    const all = [...document.querySelectorAll('.demo-part')].filter(n => n.offsetWidth && n.dataset.part !== 'toast'), at = () => all.map(n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }), wide = l => Math.max(...l.map(b => b[0])) - Math.min(...l.map(b => b[0]));
    const speeds = [], first = wide(at()); let far = 0, was; scrollTo(0, document.querySelector('.hero').offsetHeight + 80); while (document.querySelector('.demo[data-together]')) await new Promise(requestAnimationFrame); was = at();
    for (let still = 0; still < 3;) {
      // A frame counts for 50 ms at most, as it does in the movement, so a busy computer doesn't look like a stop
      let t = 0, last = performance.now(); while (t < 90) { await new Promise(requestAnimationFrame); const n = performance.now(); t += Math.min(50, n - last); last = n; }
      const now = at(); speeds.push(now.reduce((sum, b, i) => sum + Math.hypot(b[0] - was[i][0], b[1] - was[i][1]), 0) / all.length / t * 1000); still = speeds.at(-1) < 1 ? still + 1 : 0; far = Math.max(far, wide(now)); was = now;
    }
    return { speeds: speeds.slice(0, -3), wider: wide(was) - first, back: far - wide(was) };
  });
  expect(wider).toBeGreaterThan(40); expect(back).toBeLessThan(5);
  // Slower at both ends only: from a fifth to four fifths of the way, it's never under a third of its fastest
  expect(Math.max(...speeds)).toBeGreaterThan(60); expect(Math.min(...speeds.slice(Math.ceil(speeds.length * .2), Math.floor(speeds.length * .8)))).toBeGreaterThan(Math.max(...speeds) / 3);
});

for (const [theme, other] of [['light', 'dark'], ['dark', 'light']]) test(`the screen is ${theme} like the page, then ${other}, and like the page again when it comes apart`, async ({ page }) => {
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await open(page, '');
  const screen = page.locator('.demo');
  await expect(screen).toHaveAttribute('data-theme', theme);
  await expect(screen).toHaveAttribute('data-theme', other, { timeout: 8000 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await past(page);
  await expect(screen).toHaveAttribute('data-theme', theme);
  await apart(page); await page.waitForTimeout(1500); await expect(screen).toHaveAttribute('data-theme', theme);
});

test('the headline is typed, and nothing under it moves', async ({ page }) => {
  await open(page, '');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('React components for web apps');
  const under = () => page.locator('.hero .lead').evaluate(n => n.offsetTop), first = await under();
  await expect(page.locator('.headline-word')).toHaveText('<Drawer />', { timeout: 8000 });
  expect(await under()).toBe(first);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.headline-word')).toHaveText('React components');
  await expect(page.locator('.headline-caret')).toHaveCount(0);
});

for (const y of [1200, 2600]) test(`the first view is there after a refresh ${y} px down the page`, async ({ page }) => {
  await open(page, '');
  const places = () => page.locator('.demo-part').evaluateAll(list => list.filter(n => n.offsetWidth && n.dataset.part !== 'toast').map(n => { const r = n.getBoundingClientRect(); return [n.dataset.part, Math.round((r.left + r.width / 2) / 4), Math.round((r.top + r.height / 2) / 4)].join(' '); }));
  await page.waitForTimeout(1200);
  const first = await places();
  await page.evaluate(v => scrollTo(0, v), y);
  await page.waitForTimeout(600);
  await page.reload();
  await page.waitForTimeout(1200);
  // A real scroll. The page holds its place after a refresh until someone scrolls
  await page.mouse.move(600, 500); await page.mouse.wheel(0, -4000);
  await expect.poll(places, { timeout: 6000 }).toEqual(first);
});
test('three pointers use the homepage’s screen, and nobody else can', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('.demo-pointer[data-on]')).toHaveCount(3, { timeout: 8000 });
  await expect(page.locator('.demo-talk ul')).toContainText('Use primary. It works on both.', { timeout: 10000 });
  await settle(page);
  const box = await page.locator('.demo tbody tr').first().boundingBox();
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y).closest('.demo'), [box.x + 40, box.y + 10])).toBe(false);
  await page.locator('.hero .crumb-button').last().focus(); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement.closest('.demo'))).toBe(false);
});

test('the homepage’s screen is whole and still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '');
  await settle(page);
  expect(await parts(page)).toBe(0);
  await page.waitForTimeout(3000);
  await expect(page.locator('.demo-pointer').first()).toBeHidden();
  await expect(page.locator('.demo textarea')).toHaveValue('');
  const room = await page.locator('.demo').boundingBox(), words = await page.locator('.hero').boundingBox(), next = await page.locator('#start').boundingBox();
  expect(room.y).toBeGreaterThan(words.y + words.height); expect(room.y + room.height).toBeLessThan(next.y);
});

for (const width of [1300, 390]) test(`the homepage’s tiles fill their grid at ${width}, in alphabetical order`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await open(page, '');
  const tiles = page.locator('#components .home-tile');
  expect((await tiles.evaluateAll(list => list.map(t => t.dataset.tile))).sort()).toEqual([...slugs].sort());
  await expect(page.locator('.home-picture:not([inert])')).toHaveCount(0);
  const found = await page.locator('.masonry').evaluate(grid => {
    const g = grid.getBoundingClientRect(), gap = parseFloat(getComputedStyle(grid).gap), all = [...grid.children].map(t => ({ name: t.dataset.tile, w: t.offsetWidth, h: t.offsetHeight }));
    const area = all.reduce((n, t) => n + (t.w + gap) * (t.h + gap), 0);
    const cut = [...grid.children].filter(t => t.dataset.tile !== 'drawer' && t.dataset.tile !== 'table').filter(t => { const p = t.firstChild, a = p.getBoundingClientRect(), b = p.firstElementChild.getBoundingClientRect(); return b.top < a.top - 1 || b.bottom > a.bottom + 1 || b.left < a.left - 1 || b.right > a.right + 1; }).map(t => t.dataset.tile);
    return { empty: Math.round((g.width + gap) * (g.height + gap) - area), cut };
  });
  expect(Math.abs(found.empty)).toBeLessThan(2000);   // half a pixel here and there, and never a whole tile
  expect(found.cut).toEqual([]);
});

test('each section comes in once, and stays there on the way back up', async ({ page }) => {
  test.setTimeout(60000);   // 600 frames, which a slow computer draws slowly
  const problems = await open(page, '');
  await page.waitForTimeout(1000);
  // Follows how visible each thing is, while someone scrolls down, up and down again
  const found = await page.evaluate(async () => {
    const all = [...document.querySelectorAll('#start > h2, #start .home-tile, .show-pane, .show-nav, .home-head, #components .home-tile')], was = new Map(), again = new Set(), frame = () => new Promise(requestAnimationFrame);
    const look = () => all.forEach(n => { const r = n.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const now = +getComputedStyle(n).opacity; if (now < (was.get(n) ?? 0) - .02) again.add(n.className); was.set(n, now); });
    const end = document.documentElement.scrollHeight - innerHeight, go = async (from, to) => { for (let q = 0; q <= 1; q += .008) { scrollTo(0, from + (to - from) * q); await frame(); look(); } for (let i = 0; i < 70; i++) { await frame(); look(); } };
    await go(0, end); await go(end, 0); await go(0, end);
    return { again: [...again], hidden: all.filter(n => was.get(n) !== 1).length, left: document.querySelectorAll('[data-enter]').length };
  });
  expect(found).toEqual({ again: [], hidden: 0, left: 0 });
  // The first feature builds itself once. Coming back to it doesn't start it over
  const starts = await page.evaluate(async () => {
    const title = document.querySelector('.show-word > span'), pane = document.querySelector('.show-pane'), wait = ms => new Promise(r => setTimeout(r, ms)), at = n => scrollTo(0, scrollY + pane.getBoundingClientRect().top - n);
    document.querySelector('.show-step').click(); await wait(1500); let moved = 0; const watch = new MutationObserver(() => { moved++; }); watch.observe(title, { attributes: true, attributeFilter: ['style'] });
    at(innerHeight + 200); await wait(300); at(200); await wait(700); return moved;
  });
  expect(starts).toBe(0);
  // After a refresh at the end of the page, what's above is there already
  await page.evaluate(() => scrollTo(0, document.querySelector('#components').offsetTop + 900)); await page.waitForTimeout(400); await page.reload(); await page.waitForTimeout(1200);
  await expect(page.locator('#start [data-enter]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

// Scrolls like a person does, until the part is that far from the top of the window
const scrollToPart = async (page, selector, top) => {
  await page.mouse.move(640, 400);
  for (let i = 0; i < 80; i++) { const far = await page.evaluate(([s, t]) => document.querySelector(s).getBoundingClientRect().top - t, [selector, top]); if (Math.abs(far) < 4) return; await page.mouse.wheel(0, Math.max(-400, Math.min(400, far))); await page.waitForTimeout(40); }
};
test('every feature shows what its Button does', async ({ page }) => {
  test.setTimeout(60000);
  await open(page, '');
  await expect(page.locator('.demo-main h2, .hero-run h2').first()).not.toHaveCSS('font-size', '44px');   // the large titles are only for the sections
  await scrollToPart(page, '.show', 120);
  const step = i => page.locator('.show-step').nth(i), title = i => page.locator('.show-words').nth(i), face = i => page.locator('.show-picture').nth(i).locator('.show-slot > .crumb-button');
  const to = async i => { await step(i).click(); await expect(step(i)).toHaveAttribute('aria-current', 'step'); await expect(title(i)).toBeVisible(); await expect(page.locator('.show-words:visible')).toHaveCount(1); await expect(page.locator('.show-picture:visible')).toHaveCount(1); };
  // The Button is there first, then the code is written
  await to(0); await expect(face(0)).toBeVisible(); await expect.poll(() => page.locator('.show-picture').first().locator('.show-letter:not([data-on])').count(), { timeout: 8000 }).toBe(0);
  await to(1); await expect(page.locator('.show-tokens [data-changed]')).toHaveCount(4, { timeout: 8000 }); await expect(face(1)).toHaveCSS('border-radius', '22px');
  await to(2); await expect(page.locator('.show-other')).toBeVisible();
  await to(3); await expect(face(3)).toHaveAttribute('data-state', 'done', { timeout: 8000 }); await expect(page.locator('.show-toast')).toHaveCSS('opacity', '1');
  // The results follow the focus. They empty for each part, and fill in again from the top
  await to(4); await page.waitForFunction(() => document.querySelector('[data-tested]').textContent === 'Combobox' && +getComputedStyle([...document.querySelectorAll('.show-two td:nth-child(3) > span')].at(-1)).opacity < .5); await expect(page.locator('.show-row [data-back]')).toHaveCount(4);
  const name = page.locator('[data-tested]'); await expect(name).toHaveText('Select', { timeout: 8000 }); await expect(name).toHaveText('Button', { timeout: 8000 }); await expect(face(4)).toHaveAttribute('data-look', 'focus'); await expect(page.locator('.show-two td:nth-child(3) > span').last()).toHaveCSS('opacity', '1'); await expect(page.locator('.show-two .crumb-badge').first()).toHaveCSS('display', 'inline-flex');
  // Asked, answered with code, and there it is
  await to(5); await expect(page.locator('[data-say="ask"]')).toBeVisible({ timeout: 8000 }); await expect(page.locator('[data-say="answer"]')).toBeVisible({ timeout: 8000 }); await expect(face(5)).not.toHaveAttribute('data-wait', { timeout: 8000 });
  // Quick presses end up on the last one, and it starts from the beginning
  await step(0).click(); await step(3).click(); await step(1).click(); await expect(page.locator('.show-words:visible')).toHaveCount(1); await expect(title(1)).toBeVisible(); await expect(page.locator('.show-tokens [data-changed]')).toHaveCount(4, { timeout: 8000 });
});

test('the features play by themselves, and stop when asked', async ({ page }) => {
  test.setTimeout(40000);
  await open(page, '');
  await expect(page.locator('.show[data-on]')).toHaveCount(0);   // not before someone gets there
  await scrollToPart(page, '.show', 120);
  await expect(page.locator('.show-step').first()).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.show-step').nth(1)).toHaveAttribute('aria-current', 'step', { timeout: 10000 });
  await page.locator('.show-nav').getByRole('button', { name: 'Pause' }).click();
  await page.waitForTimeout(7500);
  await expect(page.locator('.show-step').nth(1)).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.show-nav').getByRole('button', { name: 'Play' })).toBeVisible();
});

test('with reduced motion the features only change when a number is pressed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '');
  await scrollToPart(page, '.show', 120);
  await page.waitForTimeout(7500);
  await expect(page.locator('.show-step').first()).toHaveAttribute('aria-current', 'step');
  await page.locator('.show-step').nth(3).click();
  await expect(page.locator('.show-words').nth(3)).toBeVisible(); await expect(page.locator('.show-toast')).toHaveCSS('opacity', '1');
  // Everything is there at once
  await page.locator('.show-step').nth(5).click(); await expect(page.locator('[data-say="answer"]')).toBeVisible(); await expect(page.locator('.show-pointer')).toBeHidden();
});

test('the components show as a list, and it’s remembered', async ({ page }) => {
  await open(page, '');
  await expect(page.locator('.home-list')).toBeHidden();
  // It comes in when someone gets to it, so the click waits until it's still
  const head = page.locator('.home-head'); await head.scrollIntoViewIfNeeded(); await expect(head).not.toHaveAttribute('data-enter'); await head.evaluate(n => Promise.all(n.getAnimations().map(a => a.finished)));
  await page.locator('.home-head input[value="list"]').check({ force: true });
  await expect(page.locator('.masonry')).toBeHidden();
  const rows = page.locator('.home-list a');
  expect(await rows.evaluateAll(all => all.map(a => a.pathname.slice(1)))).toEqual([...slugs].sort());
  await expect.poll(() => rows.locator('> span').evaluateAll(all => all.filter(n => !n.textContent).length)).toBe(0);
  await page.reload();
  await expect(page.locator('.home-list')).toBeVisible();
  await rows.first().click();
  await expect(page.locator('h1')).toHaveText('Accordion');
});

test('every tile does something when it’s pointed at', async ({ page }) => {
  await open(page, '');
  const tiles = page.locator('.home-tile');
  for (const tile of await tiles.all()) {
    await tile.scrollIntoViewIfNeeded();
    const same = await tile.evaluate(async t => {
      const p = t.firstChild, state = () => p.innerHTML + [...p.querySelectorAll('input, select, textarea')].map(i => i.value + i.checked).join(), before = state(); let moved = false;
      t.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      for (let i = 0; i < 12 && !moved; i++) { await new Promise(r => setTimeout(r, 25)); moved = state() !== before || p.getAnimations({ subtree: true }).some(a => !(a instanceof CSSAnimation)); }
      t.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })); return moved ? '' : t.textContent;
    });
    expect(same).toBe('');
  }
});

test('the newest version in the Changelog is the one in package.json', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')), [first] = changelog(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8')).sections;
  expect(first.title).toBe(version); expect(first.sub).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/); expect(first.parts[0].log.length).toBeGreaterThan(0);
});

test('the Changelog reads what a release writes', () => {
  const [now] = changelog('# crumbui\n\n## 0.2.0\n\n2 March 2027\n\n### Minor Changes\n\n- 1a2b3c4: Breaking: `size` is now `height`.\n  Rename it.\n\n### Patch Changes\n\n- 5d6e7f8: Menu closes on Escape.\n\n## 0.1.0\n').sections;
  expect(now).toMatchObject({ id: 'v0-2-0', title: '0.2.0', sub: '2 March 2027' });
  expect(now.parts[0].log).toEqual([{ heading: 'Changes', items: ['Breaking: `size` is now `height`. Rename it.'] }, { heading: 'Fixes', items: ['Menu closes on Escape.'] }]);
});
