// The npm package as built. Run `npm run build:package` first
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { test } from 'node:test';
import { ROOT, SRC, read, slugs, styles } from '../scripts/kit.mjs';

const OUT = join(ROOT, 'dist'), built = await readdir(OUT, { recursive: true });

test('every component is exported, with its types', async () => {
  const js = await readFile(join(OUT, 'index.js'), 'utf8'), types = await readFile(join(OUT, 'index.d.ts'), 'utf8');
  for (const slug of await slugs()) { assert.match(js, new RegExp(`"\\./${slug}/`)); assert.match(types, new RegExp(`"\\./${slug}/`)); }
});

test('every import leads to a file', async () => {
  for (const file of built.filter(f => /\.(js|d\.ts)$/.test(f))) {
    const text = await readFile(join(OUT, file), 'utf8');
    for (const [, path] of text.matchAll(/(?:from|import) ?\(?["'](\.\.?\/[^"']+)["']/g)) {
      const to = join(OUT, dirname(file), path);
      assert.ok(existsSync(to) || existsSync(to.replace(/\.js$/, '.d.ts')), `${file} imports ${path}`);
    }
  }
});

test('the types work in a project that has none for CSS files', async () => {
  for (const file of built.filter(f => f.endsWith('.d.ts'))) assert.doesNotMatch(await readFile(join(OUT, file), 'utf8'), /^import ["'][^"']+\.css["']/m, file);
  const { exports } = JSON.parse(await readFile(join(ROOT, 'package.json'), 'utf8'));
  for (const [name, to] of Object.entries(exports)) if (name.endsWith('.css')) { assert.ok(existsSync(join(ROOT, to.types)), name); assert.ok(existsSync(join(ROOT, to.default)), name); }
});

test('the types of Toast say what each function does', async () => {
  const types = await readFile(join(OUT, 'toast/toast.d.ts'), 'utf8');
  for (const words of ['Shows a toast', 'Follows something', 'Position in the window', 'Closes all']) assert.ok(types.includes(`/** ${words}`), words);
});

test('no two files differ only in capital letters', async () => {
  // On a Mac and on Windows, Button.js and button.js are the same file
  for (const slug of await slugs()) { const names = (await readdir(join(SRC, slug))).map(f => f.toLowerCase().replace(/\.(tsx?|js)$/, '')).filter(f => !/\.(css|md)$/.test(f)); assert.equal(new Set(names).size, names.length, slug); }
});

test('components that need the browser say so', async () => {
  // useId also works on a server
  for (const file of built.filter(f => /\/[A-Z]\w+\.js$/.test(f))) { const text = await readFile(join(OUT, file), 'utf8'); if (/\buse(?!Id\b)[A-Z]\w+\(/.test(text)) assert.match(text, /^"use client"/, file); }
});

test('one stylesheet holds every component’s styles', async () => {
  const all = await readFile(join(OUT, 'styles.css'), 'utf8');
  assert.equal(all, await styles());
  for (const slug of await slugs()) assert.ok(all.includes((await read(slug, `${slug}.css`)).trim()), slug);
});

test('styles only use tokens that exist', async () => {
  const all = await styles(), names = new Set([...all.matchAll(/(--crumb-[\w-]+)\s*:/g)].map(m => m[1]));
  // A few are set by a script, such as how wide the line under a Tab is
  for (const slug of await slugs()) for (const file of await readdir(join(SRC, slug))) if (/\.(js|tsx)$/.test(file)) for (const [name] of (await read(slug, file)).matchAll(/--crumb-[\w-]+/g)) names.add(name);
  for (const [, name] of all.matchAll(/var\((--crumb-[\w-]+)/g)) assert.ok(names.has(name), name);
});

test('only the package goes to npm', () => {
  const [{ files }] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: ROOT, encoding: 'utf8' }));
  assert.deepEqual(files.map(f => f.path).filter(p => !p.startsWith('dist/')).sort(), ['LICENSE', 'README.md', 'package.json']);
});
