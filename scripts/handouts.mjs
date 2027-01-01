// The files the website hands out: r/*.json for the copy command, *.md for each page as text, and llms.txt
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { asText, changelog, guides } from '../site/guides/index.js';
import { tested, testedText } from '../site/tested.js';
import { ROOT, SRC, read, slugs } from './kit.mjs';

const SITE = 'https://crumbui.dev';
const file = async path => ({ path, type: 'registry:file', target: `components/crumb/${path}`, content: await read(path) });
const item = (name, title, files, needs = []) => JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry-item.json', name, type: 'registry:component', title, registryDependencies: needs.map(n => `${SITE}/r/${n}.json`), files }, null, 2);

/** Every file, as [address, text] */
export async function handouts() {
  const all = new Map([['r/tokens.json', item('tokens', 'Tokens', [await file('tokens.css')])]]), lines = [];
  const css = await read('tokens.css'), measured = JSON.parse(await readFile(new URL('../site/measured.json', import.meta.url), 'utf8'));
  for (const slug of await slugs()) {
    const md = `${(await read(slug, `${slug}.md`)).trim()}\n\n${testedText(tested(slug, measured, css))}`, [, title, about] = md.match(/^# (.+)\n+([^\n]+)/);
    all.set(`${slug}.md`, md); lines.push(`- [${title}](${SITE}/${slug}.md): ${about}`);
    // The -html scripts are for pages without React
    const files = await Promise.all((await readdir(join(SRC, slug))).filter(f => /\.(tsx?|css|js)$/.test(f) && !f.endsWith('-html.js')).map(f => file(`${slug}/${f}`)));
    const needs = new Set(['tokens']);
    for (const { content } of files) for (const [, other] of content.matchAll(/(?:from|import) ['"]\.\.\/([\w-]+)\//g)) if (other !== slug) needs.add(other);
    all.set(`r/${slug}.json`, item(slug, title, files, [...needs]));
  }
  const pages = [...guides(css), changelog(await readFile(join(ROOT, 'CHANGELOG.md'), 'utf8'))];
  for (const g of pages) all.set(`${g.slug}.md`, asText(g, pages));
  all.set('llms.txt', `# Crumb UI\n\n> A React UI kit with ${lines.length} components. The styling is plain CSS, in light and dark.\n\n## Getting started\n\n${pages.map(g => `- [${g.title}](${SITE}/${g.slug}.md): ${g.lead.replaceAll('’', "'")}`).join('\n')}\n\n## Components\n\n${lines.join('\n')}\n`);
  return all;
}
