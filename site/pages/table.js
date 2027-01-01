import { LISTENED, el, chip, propParts, attr, quote, safe, fourWays, imports, sheets, tag, rest, again, tab, enter, space, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { compare, table } from '../../src/table/glide.js';
import { K } from './checkbox.js';
import { B } from './badge.js';
import { CA } from './card.js';
import { AC } from './accordion.js';

const ARROW = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2M2.500 5.500 6 2l3.500 3.500"/></svg>';
const FILES = [['Logo final', ['Approved', 'success'], 12, '24 Dec', '2026-12-24'], ['Guidelines', ['In review', 'warning'], 3, '27 Dec', '2026-12-27'], ['Packaging', ['Overdue', 'error'], 8, '11 Dec', '2026-12-11'], ['Website', ['Draft', 'neutral'], 0, '28 Dec', '2026-12-28'], ['Social posts', ['In review', 'warning'], 5, '19 Dec', '2026-12-19'], ['Business cards', ['Approved', 'success'], 4, '9 Dec', '2026-12-09'], ['Signage', ['Draft', 'neutral'], 1, '22 Dec', '2026-12-22'], ['Uniforms', ['In review', 'warning'], 9, '16 Dec', '2026-12-16'], ['Newsletter', ['Overdue', 'error'], 2, '4 Dec', '2026-12-04'], ['Team photos', ['Approved', 'success'], 6, '2 Dec', '2026-12-02']];
const some = n => Array.from({ length: n }, (_, i) => { const f = FILES[i % FILES.length], round = Math.floor(i / FILES.length); return round ? [`${f[0]} ${round + 1}`, ...f.slice(1)] : f; });
/** A table of files. `ticks` is which rows are ticked. `columns` sets each column by its name, in place of the other options */
export const TB = ({ rows = 5, cols = 4, size = 'default', sort = '', sorts, ticks, opens, look, empty, busy, align = 'end', muted = true, columns, label = 'Files' } = {}) => {
  const heads = ['Name', 'Status', 'Comments', 'Updated'].slice(0, cols), [by, down] = sort.split(' '), tick = (words, on) => `<td class="crumb-table-tick">${K({ label: words, on, row: true }).replace('crumb-checkbox-row"', 'crumb-checkbox-row" data-hide-label').replace('class="crumb-checkbox"', 'class="crumb-field crumb-checkbox"')}</td>`;
  // Sorted the same way as when a heading is pressed
  const at = { Name: 0, Status: 1, Comments: 2, Updated: 4 }[by], files = some(rows); if (at !== undefined) files.sort((a, b) => compare([].concat(a[at])[0], [].concat(b[at])[0], !!down));
  const of = i => columns ? columns[heads[i]] : { sortable: sorts, align: i > 1 ? align : 'start', muted: i === 3 && muted }, end = i => of(i)?.align === 'end' ? ' data-align="end"' : '', soft = i => of(i)?.muted ? ' data-muted' : '', words = h => columns?.[h].title ? columns[h].title.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;') || h : h;
  const body = files.map((f, i) => { const on = ticks?.includes(i); return `<tr${ticks ? ` aria-selected="${!!on}"` : ''}${look?.[i] ? ` data-look="${look[i]}"` : ''}>${ticks ? tick(`Select ${f[0]}`, on) : ''}${[`<th scope="row"${end(0)}${soft(0)}>${opens ? `<button type="button" class="crumb-table-link">${f[0]}</button>` : f[0]}</th>`, `<td${end(1)}${soft(1)}>${B(f[1][0], { variant: f[1][1] })}</td>`, `<td${end(2)}${soft(2)}>${f[2]}</td>`, `<td${end(3)}${soft(3)} data-value="${Date.parse(f[4])}">${f[3]}</td>`].slice(0, cols).join('')}</tr>`; }).join('');
  return `<div class="crumb-table-box"><table class="crumb-table"${size === 'default' ? '' : ` data-size="${size}"`}${busy ? ' aria-busy="true"' : ''}><caption>${label}</caption><thead><tr>${ticks ? tick('Select all', ticks.length === rows) : ''}${heads.map((h, i) => `<th scope="col"${end(i)}${by === h ? ` aria-sort="${down ? 'descending' : 'ascending'}"` : ''}>${of(i).sortable ? `<button type="button" class="crumb-table-sort">${words(h)}${ARROW}</button>` : words(h)}</th>`).join('')}</tr></thead><tbody>${empty ? `<tr class="crumb-table-empty"><td colspan="${cols}">${empty}</td></tr>` : body}</tbody></table></div>`;
};

export default function () {
  // The example at the top. It starts on the defaults, apart from the numbers, which always go at the end
  const NONE = 'Nothing here yet', set = { 'aria-label': 'Files', rows: '5', size: 'default', defaultSort: '', rowHref: false, selectedKeys: false, loading: false, empty: NONE }, start = (title, align) => ({ title, sortable: false, align, muted: false }), columns = { Name: start('Name', 'start'), Status: start('Status', 'start'), Comments: start('Comments', 'end'), Updated: start('Updated', 'end') }, stage = el('div', 'table-stage from-top'); let live;
  const rows = () => { const n = Math.round(parseFloat(set.rows)); return Number.isFinite(n) ? Math.min(50, Math.max(0, n)) : 5; }, none = () => !rows(), label = () => set['aria-label'].trim() || 'Files', empty = () => set.empty.trim() || NONE, NAMES = Object.keys(columns), SORT = Object.fromEntries(NAMES.flatMap(n => [[n.toLowerCase(), [n, `{ column: "${n.toLowerCase()}" }`, n]], [`${n.toLowerCase()}, descending`, [n + ' down', `{ column: "${n.toLowerCase()}", direction: "descending" }`, n]]]));
  const draw = () => { live?.stop(); stage.innerHTML = CA({ wide: true, content: TB({ rows: rows() || 5, size: set.size, columns, sort: SORT[set.defaultSort]?.[0] || '', ticks: set.selectedKeys ? [1] : null, opens: set.rowHref, busy: set.loading, empty: none() && safe(empty()), label: safe(label()) }) }); live = table(stage.querySelector('table')); };
  const controls = propParts([
    { name: 'Table', set, list: [['aria-label', null, 'Files'], ['rows', Number, '5', '5', [0, 50]], ['size', ['small', 'default']], ['defaultSort', ['', ...Object.keys(SORT)]], ['rowHref'], ['selectedKeys'], ['loading'], ['empty', null, NONE]], hints: { 'aria-label': LISTENED, rows: 'Any number. Up to 50 here', defaultSort: 'Any sortable column', rowHref: 'Makes each row a link', selectedKeys: 'Adds a Checkbox to each row', empty: 'Shows when rows is 0' } },
    { name: 'TableColumn', at: 'Name', sets: columns, list: [['title', null, now => NAMES.find(n => columns[n] === now)], ['sortable'], ['align', ['start', 'end']], ['muted']] },
  ], k => {
    // The arrow is part of a heading that sorts. Without rows there's nothing to open, tick or replace
    if (k === 'defaultSort' && set.defaultSort) controls.put('sortable', true, 1, SORT[set.defaultSort][2]); if (k === 'sortable' && set.defaultSort && !columns[SORT[set.defaultSort][2]].sortable) controls.put('defaultSort', '');
    if (k === 'empty' && empty() !== NONE) controls.put('rows', '0'); if (['rowHref', 'selectedKeys', 'loading'].includes(k) && set[k] && none()) controls.put('rows', '5');
    if (none()) ['rowHref', 'selectedKeys', 'loading'].forEach(x => controls.put(x, false)); else controls.put('empty', NONE);
    draw(); add.draw();
  });
  const react = () => {
    const name = n => JSON.stringify(columns[n].title.trim() || n), c = n => (columns[n].sortable ? ', sortable: true' : '') + (columns[n].align === 'end' ? ', align: "end"' : '') + (columns[n].muted ? ', muted: true' : '');
    return imports('Badge', 'Card', 'Table') + `<Card padding="wide">\n  ${tag('Table', [attr('aria-label', label()), `columns={[\n    { id: "name", title: ${name('Name')}${c('Name')} },\n    { id: "status", title: ${name('Status')}${c('Status')}, cell: file => <Badge variant={file.variant}>{file.status}</Badge> },\n    { id: "comments", title: ${name('Comments')}${c('Comments')} },\n    { id: "updated", title: ${name('Updated')}${c('Updated')} },\n  ]}`, 'rows={files}', 'rowKey={file => file.id}', set.size !== 'default' && 'size="small"', set.defaultSort && `defaultSort={${SORT[set.defaultSort][1]}}`, set.rowHref && 'rowHref={file => `/files/${file.id}`}', set.selectedKeys && 'selectedKeys={selected}', set.selectedKeys && 'onSelectionChange={setSelected}', set.loading && 'loading', none() && attr('empty', empty())]).replace(/\n/g, '\n  ').replace(/(\n +)( {4}\{ id)/g, '$1$2')}\n</Card>`;
  };
  const html = () => {
    const end = n => columns[n].align === 'end' ? ' data-align="end"' : '', cell = n => end(n) + (columns[n].muted ? ' data-muted' : ''), by = SORT[set.defaultSort]?.[2], down = set.defaultSort.endsWith('descending'), any = NAMES.some(n => columns[n].sortable), head = t => `          <th scope="col"${end(t)}${by === t ? ` aria-sort="${down ? 'descending' : 'ascending'}"` : ''}>${columns[t].sortable ? `\n            <button type="button" class="crumb-table-sort">${quote(columns[t].title.trim() || t)}<!-- the arrow --></button>\n          ` : quote(columns[t].title.trim() || t)}</th>\n`, tick = set.selectedKeys ? '          <td class="crumb-table-tick"><!-- a Checkbox --></td>\n' : '';
    return sheets(...(set.selectedKeys ? ['text-field', 'checkbox'] : []), 'card', 'table') + `<div class="crumb-card" data-padding="wide">\n  <div class="crumb-table-box">\n    <table class="crumb-table"${set.size === 'default' ? '' : ' data-size="small"'}${set.loading ? ' aria-busy="true"' : ''} id="files">\n      <caption>${quote(label())}</caption>\n      <thead>\n        <tr>\n${tick}${NAMES.map(head).join('')}        </tr>\n      </thead>\n      <tbody>\n${none() ? `        <tr class="crumb-table-empty">\n          <td colspan="${set.selectedKeys ? 5 : 4}">${quote(empty())}</td>\n        </tr>\n` : `        <tr${set.selectedKeys ? ' aria-selected="false"' : ''}>\n${tick}          <th scope="row"${cell('Name')}>${set.rowHref ? '<a class="crumb-table-link" href="/files/website">Website</a>' : 'Website'}</th>\n          <td${cell('Status')}><!-- a Badge --></td>\n          <td${cell('Comments')}>0</td>\n          <td${cell('Updated')} data-value="20261228">28 Dec</td>\n        </tr>\n`}      </tbody>\n    </table>\n  </div>\n</div>${any || set.selectedKeys ? '\n\n<script type="module">\n  import { table } from "../../src/table/glide.js"\n  table(document.querySelector("#files"))\n</script>' : ''}`;
  };
  const add = fourWays('table', react, html, 'The script is only for sorting and ticking. data-value is what a cell is sorted by.', 'Includes the usage rules, such as how to line up numbers.');
  draw();

  // Usage: this kit's own misuses
  const small = o => CA({ wide: true, content: TB({ rows: 3, cols: 2, ...o }) }), w = o => `<div class="fill-w">${small({ rows: 2, ...o })}</div>`;
  const sizes = `<div class="fill-w">${CA({ wide: true, content: `<div class="crumb-table-box"><table class="crumb-table"><caption>Files</caption><thead><tr><th scope="col">Name</th><th scope="col" data-align="end">Size</th></tr></thead><tbody>${[['Logo final', '1,204 KB'], ['Guidelines', '86 KB']].map(r => `<tr><th scope="row">${r[0]}</th><td data-align="end">${r[1]}</td></tr>`).join('')}</tbody></table></div>` })}</div>`;
  const usage = [
    [w(), 'First column', 'Put what names the row first. Screen readers read it before each value.', 'Don’t start with a number, a date or a Badge.'],
    [sizes, 'Numbers', `Set ${chip('align')} to ${chip('end')} on columns of numbers, so they’re easy to compare.`, 'Don’t use it for words. They’re harder to scan.'],
    [w({ opens: true, look: ['hover'] }), 'Opening a row', `Pass ${chip('rowHref')} or ${chip('onRowClick')}. The whole row can be pressed.`, 'Don’t add an Open button to every row as well.'],
    [w({ ticks: [1] }), 'Selecting rows', `Pass ${chip('selectedKeys')} and ${chip('onSelectionChange')}. They add a checkbox to each row, and one that selects all.`, 'Don’t make your own column of Checkboxes. The rows wouldn’t turn blue.'],
    [w(), 'In a Card', `Set the Card’s ${chip('padding')} to ${chip('wide')}. The words line up with everything else on it.`, 'Don’t use the default one. The hover colour almost touches the edge.'],
    [w({ empty: 'No files yet. Upload one to get feedback.' }), 'No rows', `Say in ${chip('empty')} what will be here, and how to add one.`, `Don’t leave the default, ${NONE}. It doesn’t say what to do.`],
  ];
  const similar = similarTiles('Table', [
    [w({ rows: 2, sorts: true, sort: 'Name' }), 'Table', '', 'Many things with the same details, to compare'],
    [`<div class="fill-w stack">${CA({ title: 'Logo final', description: 'Version 3', extra: B('Approved', { variant: 'success' }) })}${CA({ title: 'Guidelines', description: 'Version 1', extra: B('In review', { variant: 'warning' }) })}</div>`, 'Card', '', 'A few things, each with a picture or several parts'],
    [`<div class="fill-w">${CA({ wide: true, content: AC([['Who can see it?', 'Only people you invite.'], ['Can I undo it?', '']], { open: [0] }) })}</div>`, 'Accordion', '', 'Things to open and read, not to compare'],
  ]);
  const T = o => el('div', 'fill-w', small(o));
  const states = stateTiles(['one'], [
    ['Default', 'Rows aren’t interactive', [], () => T()], ['Hover', 'The row opens something', ['rowHref'], () => T({ opens: true, look: [, 'hover'] })],
    ['Focus', 'Keyboard focus', ['rowHref'], () => T({ opens: true, look: [, 'focus'] })], ['Selected', 'The row is selected', ['selectedKeys'], () => T({ ticks: [1] })],
    ['Loading', 'New rows are loading. The current ones stay, faded', ['loading'], () => T({ busy: true })], ['Empty', 'There are no rows', ['empty'], () => T({ empty: 'No files yet. Upload one to get feedback.' })],
  ], 'windows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const four = o => small({ rows: 4, ...o }), P = o => el('div', 'fill-w', four(o)), run = f => async d => { const t = d.querySelector('table'), x = table(t); await rest(800); await f(t); await rest(600); x.stop(); }, S = { sorts: true };
  const head = t => t.querySelector('.crumb-table-sort'), box = (t, i) => t.querySelectorAll('.crumb-table-tick input')[i];
  const behaviour = behaviourTiles([
    ['Sorting by a heading', 'The rows move into order, ascending first, and an arrow shows. Empty values go last.', P({ ...S, sort: 'Name' }), again(four(S), run(async t => head(t).click())), 'tall-table'],
    ['Sorting again', 'The order reverses and the arrow flips.', P({ ...S, sort: 'Name down' }), again(four({ ...S, sort: 'Name' }), run(async t => head(t).click())), 'tall-table'],
    ['Selecting a row', 'The row turns blue. The checkbox in the header becomes indeterminate.', P({ ticks: [1] }), async d => { await again(four({ ticks: [] }), run(async t => box(t, 2).click()))(d); box(d, 0).indeterminate = true; }, 'tall-table'],
    ['Selecting all rows', 'The checkbox in the header selects every row. Pressing it again clears them.', P({ ticks: [0, 1, 2, 3] }), again(four({ ticks: [] }), run(async t => box(t, 0).click())), 'tall-table'],
    ['Loading new rows', `With ${chip('loading')}, the current rows stay, faded, until the new ones arrive.`, P({ sort: 'Name down' }), again(four({ sort: 'Name' }), async d => { await rest(600); const t = () => d.querySelector('table'); t().setAttribute('aria-busy', 'true'); await rest(1200); d.innerHTML = four({ sort: 'Name down' }); await rest(400); }), 'tall-table'],
    ['Overflowing', 'The table scrolls horizontally inside the card.', P({ cols: 4 }), async d => { const b = d.querySelector('.crumb-table-box'), far = b.scrollWidth - b.clientWidth, go = async to => { b.scrollTo({ left: to, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); await rest(1200); }; await rest(300); await go(far); await go(0); }, 'tall-table'],
  ]);

  const page = pageOf({
    top: { title: 'Table', lead: 'Rows of the same kind of thing, to compare across columns.', md: 'table.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what people do with it: compare, look or read.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves through sortable headings, then links and checkboxes in the rows'], [`<span class="row keys">${space}${enter}</span>`, 'Sorts, opens or selects'],
      ['Screen readers', 'Read the <code class="chip">aria-label</code>, the heading for each value, and the sort direction'], ['Scrolling', 'When it overflows, it’s focusable and the arrow keys scroll it'],
      ['High contrast', 'Darkens the lines with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'Rows change order without moving'],
    ],
    props: {
      Table: [
        ['aria-label', 'string', 'Required', 'Label for screen readers. Not visible'],
        ['columns', 'TableColumn[]', 'Required', 'Columns. The first one names the row'],
        ['rows', 'Row[]', 'Required', 'Data to show'],
        ['rowKey', '(row) => Key', 'Required', 'Returns a unique, stable key for each row, such as its id'],
        ['size', '"small" | "default"', '"default"', 'Row height: 36 or 44'],
        ['defaultSort', '{ column, direction }', null, 'Initial sort (uncontrolled). <code class="chip">column</code> is a column’s id'],
        ['sort', '{ column, direction }', null, 'Controlled sort, for data sorted on the server. Use with <code class="chip">onSortChange</code>'],
        ['onSortChange', '(sort) => void', null, 'Called when a sortable heading is pressed'],
        ['rowHref', '(row) => string', null, 'Returns a URL. Makes each row a link'],
        ['linkAs', 'ElementType', null, 'Your router’s link component'],
        ['onRowClick', '(row) => void', null, 'Called when a row is pressed'],
        ['selectedKeys', 'Key[]', null, 'Keys of the selected rows. Adds a checkbox to each row'],
        ['onSelectionChange', '(selectedKeys) => void', null, 'Called when a checkbox changes'],
        ['loading', 'boolean', 'false', 'Fades the rows while new ones load'],
        ['empty', 'ReactNode', '"Nothing here yet"', 'Shown when there are no rows'],
        ['labels', '{ selectAll, selectRow }', 'English', 'Overrides the checkboxes’ screen reader labels, for translation'],
      ],
      TableColumn: [
        ['id', 'string', 'Required', 'Unique id. Also the key of the value in the row'],
        ['title', 'string', 'Required', 'Heading, in one or two words'],
        ['value', '(row) => value', null, 'Returns the value to sort by, if it isn’t under <code class="chip">id</code>'],
        ['cell', '(row) => ReactNode', null, 'Renders the cell, such as a Badge'],
        ['sortable', 'boolean', 'false', 'Allows sorting by this column'],
        ['align', '"start" | "end"', '"start"', 'Horizontal alignment. Use end for numbers'],
        ['muted', 'boolean', 'false', 'Grey text, for less important columns'],
      ],
    },
  });
  // The line in the box at the top can only be set from code
  for (const t of page.flatMap(part => [...part.querySelectorAll('.tile table')])) { const all = t.querySelector('thead input'), n = t.querySelectorAll('tbody input:checked').length; if (all) all.indeterminate = n > 0 && n < t.querySelectorAll('tbody input').length; }
  return page;
}
