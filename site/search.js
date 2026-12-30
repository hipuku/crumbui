// Finding a page, a component, a prop, a token, a key, or how something behaves. ⌘K, or Ctrl+K, opens it over any page.
// It's a Dialog, with the highlight and the rows from Select
import { el } from './site.js';
import { modal } from '../src/dialog/modal.js';
import { moveTo } from '../src/select/select-list.js';

// What people call them somewhere else
const ALSO = {
  Accordion: 'collapse, disclosure, FAQ, expander', Avatar: 'profile picture, initials', Badge: 'tag, chip, pill, label, status, counter', Breadcrumbs: 'path, trail',
  Button: 'action, submit, icon button', Callout: 'alert, banner, notice, message, info box', Card: 'panel, box, surface', Checkbox: 'tick box, check, multiple choice',
  Combobox: 'autocomplete, typeahead, searchable select', Dialog: 'modal, popup, confirm, alert dialog, lightbox', Divider: 'separator, line, rule', Drawer: 'sheet, side panel, slide-over, bottom sheet',
  Link: 'anchor, hyperlink', Menu: 'dropdown, context menu, options, actions', Pagination: 'pager, page numbers', Popover: 'popup, floating panel', Progress: 'progress bar, loading bar',
  Radio: 'radio button, option, single choice', 'Segmented control': 'button group, toggle group, view switcher', Select: 'dropdown, picker, listbox', 'Side navigation': 'sidebar, nav, side menu',
  Skeleton: 'placeholder, shimmer, loading', Slider: 'range', Spinner: 'loader, loading, busy', Switch: 'toggle, on and off', Table: 'data grid, rows, list', Tabs: 'tab bar',
  'Text area': 'textarea, multiline, comment box', 'Text field': 'input, text box, email, password, search field', Toast: 'snackbar, notification, message', Tooltip: 'hint, hover text',
};

// The sections of a page, for searches such as "button states". Each has its place in the address
const SECTIONS = [['Add it to your project', 'add', 'install code react html'], ['Usage', 'usage', 'when to use rules'], ['Similar components', 'similar', 'alternatives'], ['States', 'states', 'hover focus disabled'], ['Behaviour', 'behaviour', 'behavior animation motion'], ['Accessibility', 'access', 'a11y keyboard screen readers'], ['Props', 'props', 'api']];
const MOST = 5;   // of each kind, until the rest are asked for
const split = t => t.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Reads the tables in a component's text file: its props, how it behaves, and its keys */
function read(name, md) {
  const out = []; let title = '';
  for (const line of md.split('\n')) {
    if (line.startsWith('## ')) title = line.slice(3);
    const first = line.startsWith('| ') && line.split(' | ')[0].slice(2).trim(); if (!first || first === 'Name' || first === 'Key' || first === 'When') continue;
    const kind = title.startsWith('Props') ? 'Props' : title === 'Behaviour' ? 'Behaviour' : title === 'Keyboard' ? 'Keys' : ''; if (!kind) continue;
    const find = first.replace(/`/g, ''); if (!out.some(x => x.kind === kind && x.find === find)) out.push({ kind, name, find, part: { Props: 'props', Behaviour: 'behaviour', Keys: 'access' }[kind] });
  }
  return out;
}

/** `groups` is { Actions: ['Button', …] }. `guides` are the pages under Getting started. `slug` makes an address from a name. `go` gets what was chosen: { name, part, find } */
export function search(button, groups, guides, slug, go) {
  const START = 'Getting started', starts = guides.map(g => ({ name: g.title, group: START, also: (g.also || '').split(', ') }));
  // The sections of a guide, and every token
  const parts = guides.flatMap(g => g.sections.map(s => ({ kind: START, name: g.title, find: s.title, part: s.id, plain: true }))), tokens = guides.flatMap(g => g.sections.flatMap(s => s.parts.flatMap(p => p.shadows || (p.tokens === undefined ? [] : p.rows)).map(([find]) => ({ kind: 'Tokens', name: g.title, find, part: s.id }))));
  const all = Object.entries(groups).flatMap(([group, names]) => names.map(name => ({ name, group, also: (ALSO[name] || '').split(', ') })));
  const box = el('dialog', 'crumb-dialog finder', `<div class="finder-field"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg><input type="text" role="combobox" aria-expanded="true" aria-controls="finder-list" aria-autocomplete="list" aria-label="Search" placeholder="Component, prop, token or key" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" autofocus></div><div class="finder-room"><div class="finder-list" id="finder-list" role="listbox" aria-label="Results"></div></div><p class="vh" role="status"></p>`);
  box.setAttribute('aria-label', 'Search'); document.body.append(box);
  const input = box.querySelector('input'), room = box.querySelector('.finder-room'), list = box.querySelector('.finder-list'), say = box.querySelector('[role="status"]'); let at = -1, more = [], asked = false, shown = [], full = '';
  const rows = () => [...list.querySelectorAll('[role="option"]')], win = modal(box, { button });
  const to = (i, { jump, scroll = true } = {}) => {
    const all = rows(); at = i; all.forEach((r, n) => r.setAttribute('aria-selected', n === i)); moveTo(list, all[i] || null, jump);
    if (!all[i]) return input.removeAttribute('aria-activedescendant'); input.setAttribute('aria-activedescendant', all[i].id);
    if (scroll) { const pad = 8, y = all[i].offsetTop; if (i === 0) room.scrollTop = 0; else if (y - pad < room.scrollTop) room.scrollTop = y - pad; else if (y + all[i].offsetHeight + pad > room.scrollTop + room.clientHeight) room.scrollTop = y + all[i].offsetHeight + pad - room.clientHeight; }
  };
  // The rest is read from the components' text files, the first time the search opens
  const load = async () => {
    if (asked) return; asked = true;
    const files = await Promise.all(all.map(async c => { const r = await fetch(`/${slug(c.name)}.md`).catch(() => null); return r?.ok ? read(c.name, await r.text()) : []; }));
    more = files.flat(); if (input.value.trim()) draw(); if (!more.length) asked = false;
  };
  // Names that start with it come first, then names that hold it, then other words for the same thing
  const components = (q, from = all) => from.map(c => {
    const name = c.name.toLowerCase(), other = c.also.find(w => w.toLowerCase().startsWith(q)) || c.also.find(w => split(w).some(x => x.startsWith(q)));
    return { ...c, other: !q || name.includes(q) ? '' : other, rank: !q || name.startsWith(q) ? 0 : split(name).some(w => w.startsWith(q)) ? 1 : name.includes(q) ? 2 : other ? 3 : 9 };
  }).filter(c => c.rank < 9).sort((a, b) => a.rank - b.rank);
  // Every word has to be in it or in the component's name, and at least one in it. So "button loading" finds Button's `loading`
  const inside = (typed, item, own, extra = '') => {
    const q = split(typed), words = split(own + ' ' + extra), of = split(item.name), whole = own.toLowerCase(), has = (l, w) => l.some(x => x.startsWith(w)); if (!q.length) return 9;
    const joined = typed.toLowerCase().replace(/\s+/g, ''), here = q.map(w => has(words, w)); if (whole === typed.toLowerCase()) return 0; if (joined.length > 2 && whole.startsWith(joined)) return 1;
    return here.some(Boolean) && q.every((w, i) => here[i] || has(of, w)) ? here.every(Boolean) ? 2 : 3 : 9;
  };
  const find = typed => {
    const q = typed.toLowerCase(), kinds = { Components: components(q) }; if (!typed) return { Pages: [...starts, ...kinds.Components] };
    const ranked = list => list.map(x => ({ ...x, rank: inside(typed, x, x.find) })).filter(x => x.rank < 9).sort((a, b) => a.rank - b.rank);
    kinds[START] = [...components(q, starts), ...ranked(parts)]; kinds.Tokens = ranked(tokens);
    for (const kind of ['Props', 'Behaviour', 'Keys']) kinds[kind] = more.filter(x => x.kind === kind).map(x => ({ ...x, rank: inside(typed, x, x.find) })).filter(x => x.rank < 9).sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
    // Every page has the same sections, so they show only with a component's name
    const words = split(typed); kinds.Sections = all.flatMap(c => SECTIONS.map(([find, part, extra]) => ({ name: c.name, find, part, plain: true, rank: inside(typed, c, find, extra) }))).filter(x => x.rank === 3 || x.rank === 2 && words.some(w => split(x.name).some(n => n.startsWith(w)))).filter(x => words.some(w => split(x.name).some(n => n.startsWith(w))));
    return kinds;
  };
  const row = (x, i) => `<div class="crumb-list-row" role="option" id="finder-${i}" data-name="${x.name}"${x.find ? ` data-find="${safe(x.find)}"` : ''}><span>${x.kind === 'Props' || x.kind === 'Tokens' ? `<code>${safe(x.find)}</code>` : safe(x.find || x.name)}${x.other ? `<i>${x.other}</i>` : ''}</span><small>${x.find ? x.name : x.group}</small></div>`;
  const MARK = '<span class="crumb-list-mark" aria-hidden="true"></span>';
  const draw = () => {
    const typed = input.value.trim(), kinds = Object.entries(find(typed)).filter(([, l]) => l.length); shown = [];
    if (!typed) { shown = kinds[0][1]; list.innerHTML = MARK + shown.map(row).join(''); }
    else list.innerHTML = kinds.map(([kind, l]) => { const some = kind === full ? l : l.slice(0, MOST), from = shown.length; shown.push(...some); const rest = l.length > some.length && shown.push({ all: kind }); return `<div role="group" aria-label="${kind}"><div class="finder-title" aria-hidden="true"><span>${kind}</span></div>${MARK}${some.map((x, i) => row(x, from + i)).join('')}${rest ? `<div class="crumb-list-row finder-all" role="option" id="finder-${from + some.length}"><span>Show all ${l.length}</span></div>` : ''}</div>`; }).join('');
    if (!shown.length) { const none = el('p', 'finder-none'); none.textContent = `No results for “${typed}”`; list.append(none); }
    room.style.height = list.offsetHeight + 'px'; to(shown.length ? 0 : -1, { jump: true }); const n = kinds.reduce((sum, [, l]) => sum + l.length, 0); say.textContent = typed ? shown.length ? `${n} found` : `No results for ${typed}` : '';
  };
  const choose = row => { if (!row) return; const i = rows().indexOf(row), x = shown[i]; if (x.all) { const y = room.scrollTop; full = x.all; draw(); room.scrollTop = y; return to(i); } win.set(false); go({ name: x.name, part: x.part, find: x.plain ? '' : x.find }); };
  const open = () => { input.value = ''; full = ''; load(); draw(); requestAnimationFrame(() => { room.style.height = list.offsetHeight + 'px'; to(0, { jump: true }); }); };
  input.addEventListener('input', () => { full = ''; draw(); });
  input.addEventListener('keydown', e => {
    if (e.isComposing) return; const n = rows().length, step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && n) { e.preventDefault(); to((at + step + n) % n); } else if (e.key === 'Enter') { e.preventDefault(); choose(rows()[at]); }
  });
  list.addEventListener('pointermove', e => { const i = rows().indexOf(e.target.closest('[role="option"]')); if (i > -1 && i !== at) to(i, { scroll: false }); });
  list.addEventListener('mousedown', e => e.preventDefault());   // so the field keeps the focus
  list.addEventListener('click', e => choose(e.target.closest('[role="option"]')));
  new MutationObserver(() => { if (box.open) open(); }).observe(box, { attributeFilter: ['open'] });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) { e.preventDefault(); win.set(!box.hasAttribute('data-open')); } });
}
