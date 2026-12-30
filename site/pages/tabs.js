import { LISTENED, el, chip, svg, propParts, attr, quote, fourWays, imports, sheets, tag, rest, tab, KEYS, key, keycap, safe, similarTiles, stateTiles, behaviourTiles, press, pageOf } from '../site.js';
import { tabs, underline } from '../../src/tabs/tab-row.js';
import { CA } from './card.js';
import { T as F } from './text-field.js';
import { SG } from './segmented-control.js';
import { B } from './badge.js';
import { SN } from './side-navigation.js';
import { place } from '../../src/side-navigation/nav.js';
import { AC } from './accordion.js';

const ICON = { Files: '<path d="M4 2.500h5L12.500 6v6A1.500 1.500 0 0 1 11 13.500H5A1.500 1.500 0 0 1 3.500 12V4A1.500 1.500 0 0 1 5 2.500z"/>', Feedback: '<path d="M3 4.500A1.500 1.500 0 0 1 4.500 3h7A1.500 1.500 0 0 1 13 4.500v5a1.500 1.500 0 0 1-1.500 1.500H7l-3 2.500V11A1.500 1.500 0 0 1 3 9.500z"/>', Invoices: '<path d="M4 2.500h8v11l-2-1.300-2 1.300-2-1.300-2 1.300zM6.500 6h3M6.500 8.500h3"/>', Notes: '<path d="M3 4h10M3 8h10M3 12h6"/>', Activity: '<path d="M2.500 8.500h2.500l2-5 2.500 9 1.500-4h2.500"/>', Settings: '<path d="M2.500 5h6M11.500 5h2M2.500 11h2M7.500 11h6"/><circle cx="10" cy="5" r="1.500"/><circle cx="6" cy="11" r="1.500"/>' };
let count = 0;
/** Tabs. `list` is [title, count, other words to show], `panels` is what's behind each */
export const TA = ({ list, on = 0, panels, icons, counts, full, look, off, links, label = 'Project' }) => {
  const inner = (title, n, words = title) => `${icons ? svg(ICON[title]) : ''}${words}${counts && n !== undefined ? `<span class="crumb-tab-count">${n}</span>` : ''}`;
  if (links) return `<nav class="crumb-tabs"${full ? ' data-full-width' : ''} aria-label="${label}"><div class="crumb-tabs-row">${list.map((t, i) => { const [title, n, words] = [].concat(t); return `<a class="crumb-tab" href="#/tabs"${i === on ? ' aria-current="page"' : ''}>${inner(title, n, words)}</a>`; }).join('')}<span class="crumb-tabs-line" aria-hidden="true"></span></div></nav>`;
  const id = 'ta' + count++; return `<div class="crumb-tabs"${full ? ' data-full-width' : ''}><div class="crumb-tabs-row" role="tablist" aria-label="${label}">${list.map((t, i) => { const [title, n, words] = [].concat(t); return `<button type="button" class="crumb-tab" role="tab" id="${id}-${i}" aria-controls="${id}-${i}-panel" aria-selected="${i === on}" tabindex="${i === on ? 0 : -1}"${look?.[0] === i ? ` data-look="${look[1]}"` : ''}${off === i ? ' disabled' : ''}>${inner(title, n, words)}</button>`; }).join('')}<span class="crumb-tabs-line" aria-hidden="true"></span></div>${panels ? list.map((t, i) => `<div class="crumb-tab-panel" role="tabpanel" id="${id}-${i}-panel" aria-labelledby="${id}-${i}" tabindex="0"${i === on ? '' : ' hidden'}>${panels[i]}</div>`).join('') : ''}</div>`; };
const row = (a, b) => `<div class="file-row"><span>${a}</span>${b}</div>`, rows = (...r) => `<div class="tab-rows">${r.join('')}</div>`;
const ALL = [['Files', 8], ['Feedback', 12], ['Invoices', 2], ['Notes', 0], ['Activity', 5], ['Settings', 0]];
export const PANELS = () => [rows(row('Logo final', B('Approved', { variant: 'success' })), row('Guidelines', B('In review', { variant: 'warning' })), row('Packaging', B('Draft'))), rows(row('Can the blue be darker?', B('New', { variant: 'info' })), row('The logo reads well', B('Closed')), row('Love the packaging', B('Closed'))), rows(row('January', B('Late', { variant: 'error' })), row('December', B('Paid', { variant: 'success' }))), '<p class="quiet-word">No notes yet. Anything you write here is only for you.</p>', rows(row('Mia approved Logo final', '<span class="quiet-word">Today</span>'), row('Jess added Guidelines', '<span class="quiet-word">Monday</span>')), rows(row('Visible to', '<span class="quiet-word">The team</span>'), row('Deadline', '<span class="quiet-word">12 March</span>'))];

export default function () {
  // The example at the top. It starts on the defaults
  const set = { 'aria-label': 'Project', tabs: '4', defaultValue: '', fullWidth: false }, every = { icon: false }, first = { label: 'Files', count: '' }, end = { disabled: false }, stage = el('div', 'tabs-stage crumb-card'); stage.dataset.padding = 'wide'; let live;
  const NAMES = ALL.map(t => t[0]), many = () => Math.min(ALL.length, Math.max(2, Math.round(parseFloat(set.tabs)) || 4)), shown = () => ALL.slice(0, many()), words = t => t === NAMES[0] ? first.label.trim() || t : t, count = () => { const n = Math.round(parseFloat(first.count)); return Number.isFinite(n) ? n : null; }, key1 = n => n.toLowerCase(), label = () => set['aria-label'].trim() || 'Project', at = () => Math.max(0, NAMES.findIndex(n => key1(n) === set.defaultValue));
  const draw = () => {
    live?.stop(); stage.innerHTML = TA({ list: shown().map(([n], i) => i ? n : [n, count() ?? undefined, safe(words(n))]), on: at(), panels: PANELS(), icons: every.icon, counts: true, full: set.fullWidth, off: end.disabled ? many() - 1 : undefined, label: quote(label()) }); live = tabs(stage.firstChild);
  };
  const controls = propParts([
    { name: 'Tabs', set, list: [['aria-label', null, 'Project'], ['tabs', Number, '4', '4', [2, ALL.length]], ['defaultValue', ['', ...NAMES.map(key1)]], ['fullWidth']], hints: { 'aria-label': LISTENED, tabs: 'Any number. Up to 6 here', defaultValue: 'The value of any Tab' } },
    { name: 'TabsItem', note: 'All of them', set: every, list: [['icon']] },
    { name: 'TabsItem', note: 'The first one', set: first, list: [['label', null, 'Files'], ['count', Number, null, '8']] },
    { name: 'TabsItem', note: 'The last one', set: end, list: [['disabled']] },
  ], k => {
    const last = () => key1(NAMES[many() - 1]), from = NAMES.findIndex(n => key1(n) === set.defaultValue);
    if (k === 'tabs' && from >= many()) controls.put('defaultValue', ''); if (k === 'defaultValue' && from >= many()) controls.put('tabs', String(from + 1));
    // One that's disabled can't be open
    if (k === 'disabled' && end.disabled && set.defaultValue === last()) controls.put('defaultValue', '');
    if (k === 'defaultValue' && set.defaultValue === last()) controls.put('disabled', false, 3);
    if (k === 'tabs' && end.disabled && set.defaultValue === last()) controls.put('defaultValue', '');
    draw(); add.draw();
  });
  const react = () => imports('Tabs') + tag('Tabs', [attr('aria-label', label()), `tabs={[\n${shown().map(([t], i) => `    { value: "${key1(t)}", label: ${JSON.stringify(words(t))}${every.icon ? `, icon: <${t}Icon />` : ''}${!i && count() !== null ? `, count: ${count()}` : ''}, content: <${t} />${i === many() - 1 && end.disabled ? ', disabled: true' : ''} },`).join('\n')}\n  ]}`, set.defaultValue && `defaultValue="${set.defaultValue}"`, set.fullWidth && 'fullWidth']);
  const html = () => {
    const inner = t => `${every.icon ? '<!-- an icon -->' : ''}${safe(words(t))}${t === NAMES[0] && count() !== null ? `<span class="crumb-tab-count">${count()}</span>` : ''}`, full = set.fullWidth ? ' data-full-width' : '', on = at(), name = quote(label());
    return sheets('tabs') + `<div class="crumb-tabs"${full} id="project">\n  <div class="crumb-tabs-row" role="tablist" aria-label="${name}">\n${shown().map(([t], i) => `    <button type="button" class="crumb-tab" role="tab" id="${key1(t)}" aria-controls="${key1(t)}-panel" aria-selected="${i === on}"${i === many() - 1 && end.disabled ? ' disabled' : ''}>${inner(t)}</button>`).join('\n')}\n  </div>\n${shown().map(([t], i) => `  <div class="crumb-tab-panel" role="tabpanel" id="${key1(t)}-panel" aria-labelledby="${key1(t)}" tabindex="0"${i === on ? '' : ' hidden'}>…</div>`).join('\n')}\n</div>\n\n<script type="module">\n  import { tabs } from "../../src/tabs/tab-row.js"\n  tabs(document.querySelector("#project"))\n</script>`;
  };
  const add = fourWays('tabs', react, html, 'The script opens them, and moves the underline.', 'Includes the usage rules, such as when to use Segmented control instead.');
  draw();

  // Usage: this kit's own misuses
  const files = rows(row('Logo final', ''), row('Guidelines', '')), P2 = [files, rows(row('Can the blue be darker?', ''), row('The logo reads well', '')), rows(row('January', ''), row('December', ''))], L3 = [['Files', 8], ['Feedback', 12], ['Invoices', 2]], MANY = ['Files', 'Feedback', 'Invoices', 'Notes', 'Activity', 'Settings'];
  const W = o => `<div class="fill-w"><div class="crumb-card">${TA({ list: L3, panels: P2, ...o })}</div></div>`;
  const usage = [
    [W(), 'Content', 'Put something different behind each one.', 'Don’t use it to show the same things another way, such as a list or a board. Use Segmented control.'],
    [W({ counts: true }), 'Count', `Pass how many things are behind it to ${chip('count')}. It’s grey, so the label stays clear.`, `Don’t put the number in ${chip('label')}.`],
    [W({ list: L3.slice(0, 2), icons: true }), 'Icons', `Pass ${chip('icon')} to every one, or to none.`, 'Don’t pass it to only some. The words stop looking like one row.'],
    [W(), 'Addresses', `If each one is a page of its own, pass ${chip('href')} to all of them. They become links.`, `Don’t pass ${chip('content')} as well. It doesn’t show.`],
    [W({ list: L3.slice(0, 2), full: true }), 'Full width', `Set ${chip('fullWidth')} for two or three in a small space, such as a Drawer.`, 'Don’t set it across a whole page. The labels are too far apart.'],
    [W({ list: MANY, panels: [files] }), 'Many tabs', 'Leave the row to scroll when they don’t all fit.', 'Don’t add a second row, or a menu for the others.'],
  ];
  const similar = similarTiles('Tabs', [
    [W({ list: ['Files', 'Feedback', 'Invoices'] }), 'Tabs', '', 'Different content in the same place, one at a time'],
    [`<div class="mock">${SG({ label: 'View', list: ['Day', 'Week', 'Month'], on: 1, full: true })}</div>`, 'Segmented control', '', 'The same content, shown another way'],
    [`<div class="nav-tile crumb-card">${SN([['', [['Projects'], ['Clients'], ['Invoices']]]], { on: 'Projects', icons: true })}</div>`, 'Side navigation', '', 'The main parts of the whole product'],
    [`<div class="fill-w">${CA({ wide: true, content: AC([['Who can see it?', 'Only people you invite.'], ['Can I undo it?', '']], { open: [0] }) })}</div>`, 'Accordion', '', 'Parts people may want open together'],
  ]);
  const T = o => el('div', '', W(o)).firstChild;
  const states = stateTiles(['one'], [
    ['Default', 'The first tab is open', [], () => T()], ['Hover', 'The pointer is over the tab', [], () => T({ look: [1, 'hover'] })],
    ['Focus', 'Keyboard focus', [], () => T({ look: [1, 'focus'] })], ['Disabled', 'Can’t be opened', ['disabled'], () => T({ off: 2 })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const all = d => d.querySelectorAll('.crumb-tab'), clean = d => d.querySelectorAll('[data-new]').forEach(p => p.removeAttribute('data-new')), run = f => async d => { await f(d, d.querySelector('.crumb-tabs').api, all(d)); clean(d); };
  const NOTE = 'Can the blue be darker?', note = T({ list: ['Files', 'Feedback'], on: 1, panels: [files, F({ label: 'Reply', value: NOTE })] }), field = note.querySelector('input');
  const look = (b, on) => { if (on) b.dataset.look = 'focus'; else delete b.dataset.look; };
  // Tabs with href, in a small browser. Its bar isn't part of Tabs
  const PAGES = ['Files', 'Feedback', 'Invoices'], BACK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.500 4.500 6 8l3.500 3.500"/></svg>';
  const browser = on => { const d = el('div', 'fill-w', `<div class="crumb-card browser"><div class="browser-bar"><button type="button" class="crumb-button" data-variant="ghost" data-size="small" data-icon-only aria-label="Back"><span class="crumb-button-label">${BACK}</span></button><span class="browser-address">example.com/project/<b>${key1(PAGES[on])}</b></span></div>${TA({ list: PAGES, on, links: true })}<div class="browser-page">${P2[on]}</div></div>`);
    d.go = i => { d.querySelector('[aria-current]').removeAttribute('aria-current'); d.querySelectorAll('.crumb-tab')[i].setAttribute('aria-current', 'page'); underline(d.querySelector('.crumb-tabs-row')); d.querySelector('b').textContent = key1(PAGES[i]); d.querySelector('.browser-page').innerHTML = P2[i]; }; return d; };
  const behaviour = behaviourTiles([
    ['Changing tab', 'The underline stretches to the new tab, then contracts. The content fades in.', T({ on: 2 }), run(async (d, t, b) => { t.choose(b[0], true); await rest(900); t.choose(b[2]); await rest(700); }), 'mid-tall'],
    ['Returning to a tab', 'Panels stay mounted, so typed text is kept.', note, run(async (d, t, b) => { field.value = ''; await rest(500); for (let i = 1; i <= NOTE.length; i++) { field.value = NOTE.slice(0, i); await rest(35); } await rest(500); t.choose(b[0]); await rest(1100); t.choose(b[1]); await rest(700); }), 'mid-tall'],
    ['Overflowing', 'The row scrolls and fades at the edge. The open tab scrolls into view.', T({ list: MANY, on: 5, panels: MANY.map((n, i) => P2[i % 3]) }), run(async (d, t, b) => { t.choose(b[0], true); await rest(900); t.choose(b[2]); await rest(1000); t.choose(b[5]); await rest(900); }), 'mid-tall'],
    ['Using the arrow keys', 'A tab opens when it receives focus.', keycap(T({ on: 2, look: [2, 'focus'] }), KEYS.right), run(async (d, t, b) => { d.lift(); look(b[2]); look(b[0], true); t.choose(b[0], true); await rest(900); for (const i of [1, 2]) { await d.type(() => { look(b[i - 1]); look(b[i], true); t.choose(b[i]); }); await rest(900); } }), 'mid-tall'],
    ['Opening a page', `With ${chip('href')}, each tab opens a page with its own address, so people can share it.`, browser(1), async d => { d.go(0); await rest(900); d.go(1); await rest(700); }, 'mid-tall'],
    ['Going back', `With ${chip('href')}, the browser’s Back button returns to the last tab.`, browser(0), async d => { d.go(1); await rest(900); await press(d.querySelector('.browser-bar button')); d.go(0); await rest(700); }, 'mid-tall'],
  ]);

  // The underline is measured, so it waits until the page is showing
  requestAnimationFrame(() => { draw(); [states, behaviour, similar].forEach(p => p.querySelectorAll('.crumb-tabs').forEach(b => { b.api = tabs(b); })); usagePictures().forEach(b => tabs(b)); similar.querySelectorAll('.crumb-nav').forEach(n => place(n, true)); });
  const parts = pageOf({
    top: { title: 'Tabs', lead: 'Different content in the same place, one at a time.', md: 'tabs.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what’s behind them.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves to the open tab, then to its content'], [`<span class="row keys">${KEYS.left}${KEYS.right}</span>`, 'Opens the previous or next tab. With <code class="chip">href</code>, Tab moves between them instead'],
      [`<span class="row keys">${key('<path d="M12 12 5 5M5 9V5h4"/>', 'Home')}${key('<path d="m4 4 7 7M11 7v4H7"/>', 'End')}</span>`, 'Opens the first or last tab'],
      ['Screen readers', 'Read the label, the position, and whether the tab is selected'], ['Touch', 'Tabs are 44 high, with no gaps between them'], ['Reduced motion', 'The underline moves without animating'],
    ],
    props: {
      Tabs: [
        ['aria-label', 'string', 'Required', 'Label for screen readers. Not visible'],
        ['tabs', 'TabsItem[]', 'Required', 'Tabs, in order'],
        ['defaultValue', 'string', 'First tab', 'Initial open tab (uncontrolled)'],
        ['value', 'string', null, 'Controlled value. With <code class="chip">href</code>, set it to the current page. Use with <code class="chip">onValueChange</code>'],
        ['onValueChange', '(value) => void', null, 'Called when another tab opens'],
        ['fullWidth', 'boolean', 'false', 'Tabs share the full width'],
        ['linkAs', 'ElementType', null, 'Your router’s link component'],
      ],
      TabsItem: [
        ['value', 'string', 'Required', 'Unique value'],
        ['label', 'string', 'Required', 'Visible label, in one or two words'],
        ['content', 'ReactNode', null, 'Panel shown when the tab is open'],
        ['icon', 'ReactNode', null, 'Icon before the label, 16 by 16'],
        ['count', 'number', null, 'Number after the label'],
        ['disabled', 'boolean', 'false', 'Prevents opening. Not available with <code class="chip">href</code>'],
        ['href', 'string', null, 'Makes the tab a link to its own page. Pass to all tabs or none'],
      ],
    },
  });
  const usagePictures = () => parts.flatMap(p => p.id === 'usage' ? [...p.querySelectorAll('.crumb-tabs')] : []);
  return parts;
}
