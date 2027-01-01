// The Changelog page, made from CHANGELOG.md. A release adds to that file, so the page follows by itself
const KINDS = { 'Major Changes': 'Breaking changes', 'Minor Changes': 'Changes', 'Patch Changes': 'Fixes' };

/** Reads one version: its number, its date, and what changed, as [{ heading, text, items }] */
function version(block) {
  const [number, ...lines] = block.trim().split('\n'), groups = [{ items: [] }]; let date = '';
  for (const line of lines) {
    const now = groups.at(-1), item = line.match(/^- (?:[0-9a-f]{7,40}: )?(.+)/);
    if (line.startsWith('### ')) groups.push({ heading: KINDS[line.slice(4)] || line.slice(4), items: [] });
    else if (/^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(line)) date = line;
    else if (item) now.items.push(item[1]);
    else if (line.trim() && now.items.length) now.items.push(`${now.items.pop()} ${line.trim()}`);
    else if (line.trim()) now.text = [now.text, line.trim()].filter(Boolean).join(' ');
  }
  return { id: `v${number.trim().replace(/\W/g, '-')}`, title: number.trim(), sub: date, parts: [{ log: groups.filter(g => g.text || g.items.length) }] };
}

/** @param {string} md CHANGELOG.md */
export const changelog = md => ({
  slug: 'changelog', title: 'Changelog', lead: 'What changed in each version of the kit.', also: 'releases, versions, updates, what’s new, upgrade, breaking changes, history',
  sections: [
    ...md.split(/^## /m).slice(1).map(version),
    { id: 'numbers', title: 'Version numbers', sub: '`npm update` only brings fixes. For a new middle number, run `npm install crumbui@latest`.', parts: [{ name: 'Version numbers', heads: [['Number', 'name'], ['Description', 'words']], rows: [
      ['Last, such as 0.1.1', 'Something was fixed. Your code stays the same'],
      ['Middle, such as 0.2.0', 'Something is new, or works differently. If you have to change your code, the note starts with “Breaking” and says how'],
      ['First, such as 1.0.0', 'Not used yet. After 1.0.0, it changes when you have to change your code'],
    ] }] },
  ],
});
