// Measures every component on its own page, and writes the results to site/measured.json for the Accessibility sections.
// Run `npm run build:site` first. tests/accessibility.spec.js measures again, and fails if the file is out of date
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** One component, on its page: axe, the lowest contrast of its words, and the smallest thing to press */
export async function measure(page, slug) {
  const found = {}, press = []; let stops = 0; const unseen = [];
  for (const theme of ['light', 'dark']) {
    await page.goto('about:blank'); await page.goto(`/#/${slug}`); await page.evaluate(t => localStorage.setItem('theme', t), theme); await page.reload();
    await page.waitForSelector('#states'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600);
    // Tab through the example. Each stop has to look different while it has the focus
    if (theme === 'light') {
      const stage = page.locator('#example .stage'); await stage.scrollIntoViewIfNeeded(); await stage.evaluate(n => { n.tabIndex = -1; n.style.outline = 'none'; n.focus(); }); const before = await stage.screenshot(), at = () => stage.evaluate(n => { const a = document.activeElement; return n !== a && n.contains(a) && a.tagName !== 'IFRAME' ? a.outerHTML.slice(0, 90) : ''; });
      for (;;) { await page.keyboard.press('Tab'); const name = await at(); if (!name || stops > 30) break; stops++; await page.waitForTimeout(350); if (before.equals(await stage.screenshot())) unseen.push(name); }
    }
    for (const frame of page.frames()) await frame.evaluate(axe);
    // The whole page, as it is
    const { problems, rules } = await page.evaluate(async () => { const all = await window.axe.run(document, { rules: { 'target-size': { enabled: true } } }), at = await window.axe.run('#example .stage'); return { problems: all.violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`), rules: at.passes.map(r => r.id) }; });
    // The words, in the example and in every picture of the component. The pictures are hidden from screen readers, so axe would skip them. A disabled control, and rows that are loading, don't need the contrast, and one picture is dimmed on purpose
    const words = [];
    for (const frame of page.frames()) {
      const got = await frame.evaluate(async slug => {
        const own = document.querySelector('#example') ? [...document.querySelectorAll('#example .stage, #usage .scene, #states .scene, #behaviour .scene')].filter(n => !n.closest('[data-row="disabled"], [data-row="loading"]') && !n.querySelector('.dim')) : [document.body], list = [], sizes = [];
        for (const n of own) for (const m of [n, ...n.querySelectorAll('[aria-hidden], [inert]')]) if (!m.matches('svg, svg *, i')) { m.removeAttribute('inert'); m.removeAttribute('aria-hidden'); }
        const read = async places => { const { passes, violations } = await window.axe.run({ include: places }, { runOnly: ['color-contrast'], iframes: false }); for (const n of [...passes, ...violations].flatMap(r => r.nodes)) for (const c of [...n.any]) if (c.data?.contrastRatio) list.push([c.data.contrastRatio, n.target.join(' ')]); };
        const places = own.filter(n => n.offsetWidth); if (places.length) await read(places);
        // Its other variants: every one its styles name, on the first one in the example
        const text = [...document.styleSheets].filter(s => !s.href || s.href.startsWith(location.origin)).flatMap(s => [...s.cssRules]).map(r => r.cssText).join('\n'), kinds = [...new Set([...text.matchAll(new RegExp(`\\.crumb-${slug}\\[data-variant="([\\w-]+)"\\]`, 'g'))].map(m => m[1]))], one = document.querySelector(`#example .stage .crumb-${slug}`);
        if (one) for (const kind of kinds) { one.dataset.variant = kind; await new Promise(done => setTimeout(done, 300)); await read([one]); }
        // A control inside a label is pressed anywhere on the label. A link in a sentence is as high as the sentence
        for (const n of document.querySelectorAll('.stage :is(button, a[href], input, select, textarea, summary, [role=tab], [role=menuitem]), body:not(:has(#example)) :is(button, a[href], input, [role=menuitem])')) if (n.offsetWidth && n.checkVisibility({ visibilityProperty: true }) && !(n.matches('a') && getComputedStyle(n).display.startsWith('inline'))) { const r = (n.closest('label') || n).getBoundingClientRect(); if (r.width > 1) sizes.push([Math.round(r.width), Math.round(r.height)]); }
        return { list, sizes };
      }, slug);
      words.push(...got.list); press.push(...got.sizes);
    }
    found[theme] = { problems, rules, text: words.length ? words.sort((a, b) => a[0] - b[0])[0] : null };
  }
  const { light, dark } = found;
  return { problems: [...light.problems, ...dark.problems, ...unseen.map(n => `no visible focus: ${n}`)], rules: new Set([...light.rules, ...dark.rules]).size, stops, text: light.text && [light.text[0], dark.text[0]], press: press.sort((a, b) => Math.min(...a) - Math.min(...b))[0] ?? null, where: [light.text?.[1], dark.text?.[1]] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { chromium } = await import('@playwright/test'), { preview } = await import('vite'), { slugs } = await import('./kit.mjs');
  const server = await preview({ preview: { port: 4403, strictPort: true } }), browser = await chromium.launch(), all = {}, list = await slugs(), queue = [...list];
  await Promise.all(Array.from({ length: 5 }, async () => {
    const page = await browser.newPage({ baseURL: 'http://localhost:4403', viewport: { width: 1300, height: 900 }, reducedMotion: 'reduce' });
    for (let slug; (slug = queue.shift());) all[slug] = await measure(page, slug);
  }));
  await browser.close(); await server.close();
  const bad = list.filter(s => all[s].problems.length); for (const s of bad) console.error(s, all[s].problems);
  await writeFile(new URL('../site/measured.json', import.meta.url), `{\n${list.map(s => { const { problems, where, ...rest } = all[s]; if (process.argv.includes('--where')) console.log(s, rest.text, where); return `  ${JSON.stringify(s)}: ${JSON.stringify({ problems: problems.length, ...rest })}`; }).join(',\n')}\n}\n`);
  process.exitCode = bad.length ? 1 : 0;
}
