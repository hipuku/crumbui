// Every component's page: it opens, follows the same order, and its code is really there
import { expect, test } from '@playwright/test';
import { open, slugs } from './pages.js';

const ORDER = ['Example', 'Add it to your project', 'Usage', 'Similar components', 'States', 'Behaviour', 'Accessibility', 'Props'];

for (const slug of slugs) test(slug, async ({ page }) => {
  const problems = await open(page, slug);
  await expect(page.locator('.toc a')).toHaveText(ORDER);

  // Every choice under Add it to your project shows code
  const add = page.locator('#add'), choices = add.locator('input[type=radio]');
  expect(await choices.count()).toBe(4);
  for (let i = 0; i < 4; i++) {
    await choices.nth(i).check({ force: true });
    await expect.poll(async () => (await add.locator('pre').first().innerText()).length).toBeGreaterThan(20);
    expect(await add.locator('pre').first().innerText()).not.toMatch(/undefined|NaN|\[object/);
  }

  // Every prop with a field has a value or an example in it, also after it's cleared
  const empty = await page.evaluate(async () => {
    const bad = [], kinds = [...document.querySelectorAll('.play > .crumb-segmented input')];
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    const type = (field, text) => { set.call(field, text); field.dispatchEvent(new Event('input', { bubbles: true })); };
    const look = () => { for (const field of document.querySelectorAll('.prop-table input[type=text]')) { const was = field.value; type(field, ''); if (!field.placeholder.trim() || /undefined|null/.test(field.placeholder)) bad.push(field.closest('tr').innerText); type(field, was); } };
    look();
    for (const kind of kinds.slice(1)) { kind.click(); await new Promise(done => setTimeout(done, 250)); look(); }
    return bad;
  });
  expect(empty).toEqual([]);
  expect(problems).toEqual([]);
});

test('the props are in the same order in the example and in the table', async ({ page }) => {
  test.setTimeout(90_000);
  for (const slug of slugs) {
    await open(page, slug);
    const { controls, tables } = await page.evaluate(() => {
      const names = table => [...table.querySelectorAll('tbody tr')].map(row => row.querySelector('th, td').textContent.trim());
      return { controls: [...document.querySelectorAll('.play .prop-table')].map(names), tables: [...document.querySelectorAll('#props table')].map(names) };
    });
    expect(controls.length, slug).toBeGreaterThan(0);
    for (const list of controls) {
      // The table with the most of these names is the one for the same component
      const same = table => list.filter(name => table.includes(name)), best = tables.reduce((a, b) => same(b).length > same(a).length ? b : a, []);
      expect(same(best), slug).toEqual(best.filter(name => list.includes(name)));
    }
  }
});
