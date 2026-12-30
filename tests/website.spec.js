// The website itself: links, search, the top bar, On this page and phones
import { expect, test } from '@playwright/test';
import { open, openProps } from './pages.js';

const title = page => page.locator('main h1');

test('a section link opens the page at that section', async ({ page }) => {
  await open(page, 'dialog/props');
  await expect(page.locator('#props')).toBeInViewport();
});

test('Back returns to the same place', async ({ page }) => {
  await open(page, 'button');
  await page.waitForTimeout(600);
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForTimeout(400);
  await page.evaluate(() => { location.hash = '#/table'; });
  await expect(title(page)).toHaveText('Table');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(title(page)).toHaveText('Button');
  await expect.poll(() => page.evaluate(() => Math.abs(scrollY - 1500))).toBeLessThan(5);
});

test('an unknown address says so', async ({ page }) => {
  await open(page, 'nothing');
  await expect(title(page)).toHaveText('Page not found');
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
  await expect(rows).toHaveCount(31);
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
  await expect(page).toHaveURL(/#\/button\/props$/);
  await expect(page.locator('[data-found]')).toBeInViewport();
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
  await page.evaluate(() => { location.hash = '#/card'; });
  await expect(title(page)).toHaveText('Card');
  await page.evaluate(() => { location.hash = '#/button'; });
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
  for (const slug of ['table', 'button', 'side-navigation', 'dialog']) test(`${slug} fits`, async ({ page }) => {
    await open(page, slug);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
  test('the menu opens a page', async ({ page }) => {
    await open(page, 'button');
    await page.locator('#pages').click();
    await page.locator('dialog.pages[data-open]').getByRole('link', { name: 'Tabs' }).click();
    await expect(title(page)).toHaveText('Tabs');
    await expect(page.locator('dialog.pages[data-open]')).toHaveCount(0);
  });
});
