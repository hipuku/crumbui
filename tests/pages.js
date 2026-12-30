// Shared by the website's tests
import { readdirSync } from 'node:fs';
import { expect } from '@playwright/test';

export const slugs = readdirSync(new URL('../src', import.meta.url), { withFileTypes: true }).filter(f => f.isDirectory()).map(f => f.name).sort();
/** Opens a component's page, and collects anything that goes wrong on it */
export async function open(page, slug) {
  const problems = [];
  page.on('pageerror', e => problems.push(e.message));
  page.on('console', m => m.type() === 'error' && problems.push(m.text()));
  page.on('response', r => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto(`/#/${slug}`);
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return problems;
}
/** Opens the Props list in the example */
export const openProps = async page => { await page.locator('.play > .crumb-accordion summary').first().click(); await expect(page.locator('.play .prop-table').first()).toBeVisible(); };
