// The guides, in the order they're read. The CSS is needed for the real values of the tokens
import installation from './installation.js';
import tokens from './tokens.js';
import accessibility from './accessibility.js';
import agents from './ai-agents.js';
export { changelog } from './changelog.js';

/** @param {string} css tokens.css */
export const guides = css => [installation, tokens(css), accessibility(css), agents];

/** A guide as Markdown, for its text page */
export function asText({ title, lead, sections }, all) {
  const cell = t => String(t).replace(/\|/g, '\\|'), code = (lang, text) => `\`\`\`${lang === 'text' ? 'md' : lang}\n${text}\n\`\`\`\n`;
  const table = (heads, rows) => `| ${heads.join(' | ')} |\n|${'---|'.repeat(heads.length)}\n${rows.map(r => `| ${r.map(cell).join(' | ')} |`).join('\n')}\n`;
  const part = p => [
    p.heading && `### ${p.heading}\n`,
    p.ways && Object.entries(p.ways).map(([name, [lang, text, note]]) => `### ${name}\n\n${note}\n\n${code(lang, text)}`).join('\n'),
    p.code && code(p.lang, p.code), p.note && `${p.note}\n`,
    p.log && p.log.map(g => [g.heading && `### ${g.heading}\n`, g.text && `${g.text}\n`, g.items.length && `${g.items.map(t => `- ${t}`).join('\n')}\n`].filter(Boolean).join('\n')).join('\n'),
    p.rows && table(p.heads.map(([h]) => h), p.tokens === undefined ? p.rows : p.rows.map(([name, ...rest]) => [`\`${name}\``, ...rest])),
    p.shadows && table(['Name', 'Used for'], p.shadows.map(([k, , use]) => [`\`${k}\``, use])),
    p.cards && p.cards.map(slug => { const g = all.find(x => x.slug === slug); return `- [${g.title}](https://crumbui.dev/${slug}.md): ${g.lead}`; }).join('\n') + '\n',
  ].filter(Boolean).join('\n');
  return `# ${title}\n\n${lead}\n\n${sections.map(s => [`## ${s.title}\n`, s.sub && `${s.sub}\n`, ...s.parts.map(part)].filter(Boolean).join('\n')).join('\n')}`.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}
