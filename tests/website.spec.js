// The website itself: links, search, the top bar, On this page and phones
import { expect, test } from '@playwright/test';
import { open, openProps, slugs } from './pages.js';

const title = page => page.locator('main h1');

test('a section link opens the page at that section', async ({ page }) => {
  await open(page, 'dialog#props');
  await expect(page.locator('#props')).toBeInViewport();
});

test('Back returns to the same place', async ({ page }) => {
  await open(page, 'button');
  await page.waitForTimeout(600);
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForTimeout(400);
  await page.locator('#nav a[href="/table"]').evaluate(a => a.click());
  await expect(title(page)).toHaveText('Table');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(title(page)).toHaveText('Button');
  await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1500))).toBeLessThan(5);
});

test('every page has its own address, title and description, without any script', async ({ request }) => {
  const titles = new Set();
  for (const slug of ['', 'installation', 'tokens', 'accessibility', 'ai-agents', 'changelog', ...slugs]) {
    const html = await (await request.get(`/${slug}`)).text(), [, name] = html.match(/<title>(.+?)<\/title>/), [, about] = html.match(/<meta name="description" content="(.+?)">/);
    titles.add(name); expect(about.length).toBeGreaterThan(20); expect(html).toContain(`<link rel="canonical" href="https://crumbui.dev/${slug}">`);
  }
  expect(titles.size).toBe(slugs.length + 6);
  expect(await (await request.get('/sitemap.xml')).text()).toContain('<loc>https://crumbui.dev/button</loc>');
  expect((await request.get('/share.png')).headers()['content-type']).toBe('image/png');
});

test('an unknown address says so', async ({ page }) => {
  await open(page, 'nothing');
  await expect(title(page)).toHaveText('Page not found');
  await page.getByRole('link', { name: 'Go to the homepage' }).click();
  await expect(title(page)).toContainText('React components for web apps');
});

test('On this page follows the reading', async ({ page }) => {
  await open(page, 'button');
  for (const name of ['Usage', 'Behaviour', 'Props']) {
    await page.locator('.toc a', { hasText: name }).click();
    await expect(page.locator('.toc [aria-current]')).toHaveText(name);
  }
});

test('search opens with the keyboard, and finds other names too', async ({ page }) => {
  await open(page, 'button');
  await page.keyboard.press('ControlOrMeta+k');
  const field = page.locator('.finder input'), rows = page.locator('.finder [role=option]');
  await expect(field).toBeFocused();
  await expect(rows).toHaveCount(36);   // 31 components, 4 guides and the Changelog
  for (const [word, name] of [['modal', 'Dialog'], ['toggle', 'Switch'], ['alert', 'Callout'], ['snack', 'Toast']]) {
    await field.fill(word);
    await expect(page.locator(`.finder [data-name="${name}"]`).first()).toBeVisible();
  }
  await field.fill('xyz');
  await expect(page.locator('.finder-none')).toHaveText('No results for “xyz”');
  await field.fill('toast');
  await expect(page.locator('.finder [aria-selected=true]')).toHaveAttribute('data-name', 'Toast');
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Toast');
  await expect(page.locator('.finder[data-open]')).toHaveCount(0);
});

test('search goes to a prop', async ({ page }) => {
  await open(page, 'link');
  await page.keyboard.press('ControlOrMeta+k');
  const first = page.locator('.finder [role=option]').first();
  await page.locator('.finder input').fill('button loading');
  await expect(first).toHaveAttribute('data-find', 'loading');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/button#props$/);
  await expect(page.locator('[data-found]')).toBeInViewport();
});

test('the top bar has the version and the main pages', async ({ page }) => {
  await open(page, 'button');
  const links = page.getByRole('navigation', { name: 'Crumb UI' }), here = links.locator('[aria-current]');
  await expect(page.locator('#version')).toHaveText(/^\d+\.\d+\.\d+$/);
  await expect(here).toHaveText('Components');
  await links.getByRole('link', { name: 'Installation' }).click();
  await expect(title(page)).toHaveText('Installation'); await expect(here).toHaveText('Installation');
  await links.getByRole('link', { name: 'Components' }).click();
  await expect(page.locator('#components')).toBeInViewport(); await expect(here).toHaveCount(0);
  await links.getByRole('link', { name: 'Changelog' }).click();
  await expect(title(page)).toHaveText('Changelog'); await expect(here).toHaveText('Changelog');
  await expect(page.locator('#github')).toHaveAttribute('href', 'https://github.com/hipuku/crumbui');
});

test('the cookie is in the middle of the name', async ({ page }) => {
  await open(page, 'button');
  const [word, cookie] = await page.evaluate(() => ['.logo-word', '.logo-art'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.x + r.width / 2; }));
  expect(Math.abs(word - cookie)).toBeLessThan(1);
});

test('the cookie only starts after 5 seconds of hovering', async ({ page }) => {
  await open(page, 'button');
  const crumbs = page.locator('.logo-dot');
  await page.locator('#logo').hover();
  await page.waitForTimeout(3500);
  await expect(crumbs).toHaveCount(0);
  await expect(crumbs).toHaveCount(7, { timeout: 4000 });
  // On the way to the homepage it never shows
  await page.mouse.move(600, 400); await expect(crumbs).toHaveCount(0, { timeout: 5000 });
  await page.locator('#logo').click();
  await expect(title(page)).toContainText('React components for web apps'); await expect(crumbs).toHaveCount(0);
});

test('search is an icon, and its tooltip has the shortcut', async ({ page }) => {
  await open(page, 'button');
  const find = page.getByRole('button', { name: 'Search', exact: true }), tip = page.locator('#find + .crumb-tooltip'), [a, b] = await Promise.all(['#find', '#slow'].map(s => page.locator(s).boundingBox()));
  expect([a.width, a.height]).toEqual([b.width, b.height]);
  await expect(tip).toBeHidden();
  await find.hover();
  await expect(tip).toBeVisible(); await expect(tip).toHaveText(/^Search(⌘K|Ctrl\+K|Ctrl K)$/);
  await find.click();
  await expect(page.locator('.finder input')).toBeFocused(); await expect(tip).toBeHidden();
});

test('dark mode is remembered', async ({ page }) => {
  await open(page, 'button');
  await page.locator('#dark').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#dark')).toHaveAttribute('aria-pressed', 'true');
});

test('leaving a page resets its example', async ({ page }) => {
  await open(page, 'button');
  await openProps(page);
  const size = page.locator('.play .prop-table tr', { has: page.locator('label', { hasText: /^size$/ }) }).locator('select');
  const start = await size.inputValue();
  await size.selectOption('large');
  await expect(page.locator('.stage .crumb-button').first()).toHaveAttribute('data-size', 'large');
  await page.locator('#nav a[href="/card"]').evaluate(a => a.click());
  await expect(title(page)).toHaveText('Card');
  await page.locator('#nav a[href="/button"]').evaluate(a => a.click());
  await expect(title(page)).toHaveText('Button');
  expect(await size.inputValue()).toBe(start);
  await expect(page.locator('.play .prop-table').first()).toBeHidden();
});

test('text pages and copy files are there', async ({ request }) => {
  expect(await (await request.get('/button.md')).text()).toMatch(/^# Button/);
  expect(await (await request.get('/llms.txt')).text()).toContain('https://crumbui.dev/tooltip.md');
  const item = await (await request.get('/r/combobox.json')).json();
  expect(item.registryDependencies).toContain('https://crumbui.dev/r/select.json');
  expect(item.files.map(f => f.path)).toContain('combobox/Combobox.tsx');
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } });
  for (const slug of slugs) test(`${slug} fits 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, slug);
    await page.locator('.tested summary').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
  test('the menu opens a page', async ({ page }) => {
    await open(page, 'button');
    await page.locator('#pages').click();
    await page.locator('dialog.pages[data-open]').getByRole('link', { name: 'Tabs' }).click();
    await expect(title(page)).toHaveText('Tabs');
    await expect(page.locator('dialog.pages[data-open]')).toHaveCount(0);
  });
});
