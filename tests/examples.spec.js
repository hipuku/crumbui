// The first React example on every page, using the built package
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { slugs } from './pages.js';

const example = (page, slug) => page.locator(`[data-example="${slug}"]`);
let problems;
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', e => problems.push(e.message));
  await page.goto('http://localhost:4402/');
  await expect.poll(() => page.evaluate(() => !!window.said)).toBe(true);
});
test.afterEach(async ({ page }) => { expect(await page.evaluate(() => window.said)).toEqual([]); expect(problems).toEqual([]); });

test('all of them render', async ({ page }) => {
  for (const slug of slugs) await expect(example(page, slug).locator(':scope > *').first(), slug).toBeVisible();
});

test('Dialog opens, takes the focus, and gives it back', async ({ page }) => {
  const button = example(page, 'dialog').getByRole('button', { name: 'Delete file' });
  await button.click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(button).toBeFocused();
});

test('Drawer opens and closes', async ({ page }) => {
  await example(page, 'drawer').getByRole('button').first().click();
  await expect(page.getByText('Comments on logo-final')).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('Comments on logo-final')).toBeHidden();
});

test('Menu works with the arrow keys', async ({ page }) => {
  const button = example(page, 'menu').getByRole('button', { name: 'Options' });
  await button.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('Popover opens with its field ready', async ({ page }) => {
  await example(page, 'popover').getByRole('button', { name: 'Rename' }).click();
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeHidden();
});

for (const [slug, option, value] of [['select', 'Commenter', 'commenter'], ['combobox', 'Bright Dental', 'b']]) test(`${slug} sets a value`, async ({ page }) => {
  const box = example(page, slug), field = box.locator(slug === 'select' ? 'select' : 'input').first();
  await field.scrollIntoViewIfNeeded();
  const place = await field.boundingBox();
  await page.mouse.click(place.x + 40, place.y + place.height / 2);
  await page.locator('.crumb-list[data-open]').getByText(option).click();
  await expect(box.locator('select')).toHaveValue(value);
});

test('Tabs, Checkbox and Toast do their job', async ({ page }) => {
  await example(page, 'tabs').getByRole('tab', { name: 'Feedback' }).click();
  await expect(page.getByText('The feedback')).toBeVisible();
  const all = example(page, 'checkbox').getByRole('checkbox', { name: 'All files' });
  expect(await all.evaluate(box => box.indeterminate)).toBe(true);
  await example(page, 'checkbox').getByText('All files').click();
  await expect(example(page, 'checkbox').getByRole('checkbox', { name: 'Guidelines' })).toBeChecked();
  await example(page, 'toast').getByRole('button').click();
  await expect(page.getByText('File deleted', { exact: true })).toBeVisible();
});

test('Pagination in plain HTML takes any text as a label', async ({ page }) => {
  await page.route('**/page-list.js', async r => r.fulfill({ contentType: 'text/javascript', body: await readFile('dist/pagination/page-list.js', 'utf8') }));
  await page.evaluate(async () => {
    const { pagination } = await import('/page-list.js'), box = document.createElement('nav'); box.className = 'crumb-pages'; document.body.replaceChildren(box);
    pagination(box, { pageCount: 3, labels: { previous: 'Go to the "previous" page', next: 'Go to the "next" <b>page</b>' } });
  });
  const back = page.getByRole('button', { name: 'Go to the "previous" page', exact: true }), on = page.getByRole('button', { name: 'Go to the "next" <b>page</b>', exact: true });
  await expect(back).toHaveAttribute('aria-disabled', 'true');
  await on.click();
  await expect(page.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(back).toHaveAttribute('aria-disabled', 'false');
});
