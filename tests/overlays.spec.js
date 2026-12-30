// Dialog and Drawer as plain HTML: one inside another, and in very small windows
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/screen.html');
  await page.waitForFunction(() => window.kit);
  await page.evaluate(() => {
    window.button = (text, more = '') => `<button type="button" class="crumb-button" ${more}><span class="crumb-button-label">${text}</span></button>`;
    window.panel = (id, { side = '', content = '', actions = '', role = '' }) => `<dialog class="crumb-dialog${side && ' crumb-drawer'}" id="${id}" ${side && `data-side="${side}"`} ${role && `role="${role}"`}><div class="crumb-dialog-form"><div class="crumb-dialog-head"><h2 class="crumb-dialog-title">A title that runs over two lines on a phone</h2></div>${content && `<div class="crumb-dialog-content">${content}</div>`}<div class="crumb-dialog-actions">${actions}</div></div></dialog>`;
  });
});

for (const side of ['', 'right', 'bottom']) {
  const name = side ? `Drawer, ${side}` : 'Dialog';

  test(`${name}: a question inside it closes by itself`, async ({ page }) => {
    await page.evaluate(side => {
      const at = id => document.getElementById(id);
      at('page').innerHTML = button('Open', 'id="open"') + panel('outer', { side, content: 'Words', actions: button('Delete', 'id="delete"') + panel('inner', { role: 'alertdialog', actions: button('No', 'data-close id="no"') + button('Yes', 'data-close') }) });
      kit.modal(at('outer'), { button: at('open') }); kit.modal(at('inner'), { button: at('delete') });
    }, side);
    const outer = page.locator('#outer'), inner = page.locator('#inner');
    await page.locator('#open').click();
    await expect(outer).toHaveAttribute('data-open', '');
    await page.locator('#delete').click();
    await expect(page.locator('#no')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(inner).not.toHaveAttribute('data-open', '');
    await expect(outer).toHaveAttribute('data-open', '');
    await expect(page.locator('#delete')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(outer).not.toHaveAttribute('data-open', '');
    await expect(page.locator('#open')).toBeFocused();
  });

  for (const [width, height] of [[375, 667], [667, 320], [320, 256]]) test(`${name}: every button can be reached at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.evaluate(side => {
      document.getElementById('page').innerHTML = panel('one', { side, content: '<p>Long words here for a while.</p>'.repeat(12), actions: button('Save a draft copy') + button('Cancel', 'data-close') + button('Create project', 'data-close id="last"') });
      kit.modal(document.getElementById('one')).set(true);
    }, side);
    await page.waitForTimeout(500);
    await page.locator('#last').scrollIntoViewIfNeeded();
    await expect(page.locator('#last')).toBeInViewport({ ratio: .98 });
    expect(await page.evaluate(() => { const d = document.getElementById('one'); return d.scrollWidth - d.clientWidth; })).toBeLessThanOrEqual(0);
  });
}
