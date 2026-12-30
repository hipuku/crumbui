// The site around every component. Each part has its own page.js, which fills one <main>.
import { NOT_YET } from './published.js';
import source from '../src/tokens.css?raw';
import measured from './measured.json';
import { tested } from './tested.js';
import { runButton } from '../src/button/button-html.js';
import { select } from '../src/select/select-html.js';
import { ICONS } from '../src/callout/icons.js';
const root = document.documentElement;
const $ = s => document.querySelector(s);
const el = (tag, cls, html = '') => { const n = document.createElement(tag); if (cls) n.className = cls; n.innerHTML = html; return n; };
const label = (b, html) => { b.innerHTML = `<span class="crumb-button-label">${html}</span>`; return b; };
const make = (html, o = {}) => { const b = el('button', 'crumb-button'); b.type = 'button'; for (const k in o) b.setAttribute(k, o[k]); return label(b, html); };
const svg = d => `<svg viewBox="0 0 16 16" aria-hidden="true">${d}</svg>`;
const I = { play: svg('<path d="M4.5 3.4v9.2L11.25 8z"/>'), plus: svg('<path d="M8 3.5v9M3.5 8h9"/>'), copy: svg('<rect x="5.5" y="5.5" width="8" height="8" rx="2"/><path d="M10.5 3.5v-.2A1.3 1.3 0 0 0 9.2 2H3.8A1.8 1.8 0 0 0 2 3.8v5.4c0 .7.6 1.3 1.3 1.3h.2"/>'), warn: svg('<circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h.01"/>'), tick: svg('<path d="m3.5 8.5 3 3 6-6.5"/>'), cross: svg('<path d="m4.5 4.5 7 7m0-7-7 7"/>'), reply: svg('<path d="M6 4 2.5 7.5 6 11M3 7.5h6a4 4 0 0 1 4 4v.5"/>'), edit: svg('<path d="m10.5 3 2.5 2.5L6 12.5l-3 .5.5-3z"/>'), play: svg('<path d="M5 3.5v9l7.5-4.5z"/>') };
const say = t => { $('#say').textContent = t; };
const wait = ms => new Promise(r => setTimeout(r, ms));

// A button with a place underneath for what went wrong
function field(button, align) {
  const f = el('span', 'crumb-button-field'), m = el('p', 'crumb-button-message'); if (align) f.dataset.align = align;
  m.setAttribute('role', 'alert'); f.append(button, m);
  f.show = t => { if (t) m.textContent = t; m.toggleAttribute('data-show', !!t); };
  return f;
}
const go = (f, action, words) => { const b = f.firstChild; if (b.getAttribute('aria-disabled') === 'true') return; f.show(''); return runButton(b, action, { ...words, say }).catch(e => f.show(e.message)); };

// Code colours: tags pink, names yellow, quotes coral, import and from purple, your own values blue
const safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function colour(code, lang) {
  if (lang === 'text') return safe(code);
  const rules = lang === 'css' ? /(?<dim>\/\*.*?\*\/)|(?<val>--crumb-[\w-]+(?=\)))|(?<attr>--?[\w-]+(?=:)|^ +[\w-]+(?=:))|(?<str>"[^"]*"|#[0-9A-F]{6})|(?<tag>^[.:\w[-]+)|(?<dim2>[{}])/gm
    : lang === 'shell' ? /(?<dim>#.*$)|(?<key>^(?:npm|npx)\b)|(?<str>\S+\.\w+\/\S+)|(?<attr>--?\w+)/gm
    : /(?<dim>\/\/.*$|<!--.*?-->|\{\/\*.*?\*\/\})|(?<str>"[^"]*")|(?<tag><\/?\w*|(?<!=)\/?>)|(?<key>\b(?:import|from)\b)|(?<val>(?<=\{ ?)\w+(?= ?\}))|(?<attr>[\w-]+(?==)|(?<=<\w+[^<>]*\s)[a-z][\w-]*(?=[\s>\/])|^ +[a-z]\w*$)|(?<dim2>[{}=])/gm;
  let out = '', at = 0;
  for (const m of code.matchAll(rules)) { const k = Object.keys(m.groups).find(k => m.groups[k] !== undefined); out += safe(code.slice(at, m.index)) + `<span class="t-${k.replace('2', '')}">${safe(m[0])}</span>`; at = m.index + m[0].length; }
  return out + safe(code.slice(at));
}
function code(into, text, lang, name) {
  let pre = into.querySelector('pre');
  if (!pre) {
    pre = el('pre'); pre.tabIndex = 0; pre.setAttribute('aria-label', name);
    const b = make(I.copy, { 'data-variant': 'ghost', 'data-size': 'small', 'data-icon-only': '', 'aria-label': 'Copy code' }), f = field(b);
    b.onclick = () => go(f, () => copy(pre.textContent), { loading: 'Copying', success: 'Copied' });
    into.append(pre, f);
  }
  pre.innerHTML = colour(text, lang);
}
const copy = async t => { try { await navigator.clipboard.writeText(t); } catch { throw new Error('Couldn’t copy it. Select the text and copy it yourself.'); } };

let count = 0;
// Segmented control, full width. The label is hidden because each one has a heading above it
function pick(name, options, now, change) {
  const g = el('fieldset', 'crumb-field crumb-segmented'), id = 'pick' + count++; g.dataset.fullWidth = '';
  g.innerHTML = `<legend class="crumb-field-label" data-hidden>${name}</legend><div class="crumb-segmented-track">${options.map(([v, t]) => `<label class="crumb-segment"><input type="radio" class="crumb-segment-input" name="${id}" value="${v}"${v === now ? ' checked' : ''}><span class="crumb-segment-label">${t}</span></label>`).join('')}<span class="crumb-segmented-piece" aria-hidden="true"></span></div>`;
  g.onchange = e => change(e.target.value);
  g.set = v => { g.querySelector(`[value="${v}"]`).checked = true; };
  return g;
}

const bar = (w, h) => `<div class="bar" style="width:${w}${h ? `;height:${h}px` : ''}"></div>`;
const tile = (scene, h, p, extra = '') => { const t = el('article', 'tile', `<div class="scene">${scene}</div><div class="words"><h3>${h}</h3><p>${p}</p>${extra}</div>`); return t; };
const still = t => { t.querySelector('.scene').inert = true; return t; };
const mark = yes => `<span class="mark ${yes ? 'yes' : 'no'}">${yes ? I.tick : I.cross}</span>`;
const slow = () => parseFloat(getComputedStyle(root).getPropertyValue('--crumb-slow')) || 1;
const chip = (t, kind = '') => `<code class="chip" data-kind="${kind}">${safe(t)}</code>`;
// Keys, matched to the reader's keyboard
const mac = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform);
const cap = (d, t) => `<kbd>${svg(d)}${t}</kbd>`;
const tab = cap('<path d="M2 8h8.5M7.5 5l3 3-3 3M13.5 4.5v7"/>', 'Tab'), enter = cap('<path d="M13 3.5v3A2.5 2.5 0 0 1 10.500 9H3M6 6 3 9l3 3"/>', mac ? 'Return' : 'Enter'), space = cap('<path d="M2.500 7v3.500h11V7"/>', 'Space');

// Shared page parts
const details = rows => { const d = el('dl', 'card details'); d.innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); return d; };
const options = list => details(list.map(([n, d, v, type]) => [chip(n, 'name'), `<p>${d}</p><div class="row">${v ? v.map((x, i) => chip(x, i ? '' : 'default')).join('') : chip(type, 'type')}</div>`]));
// Every table on a page. The name comes first, then the words, then the UI by itself at the end. On phones each row stacks in the same order.
// `heads` is [text, kind], where the kind is name, words, set (small values) or ui. `rows` is [key, cells]. A cell is HTML, or an element when it has to work
function guideTable(name, heads, rows) {
  const box = el('div', 'card roomy', `<div class="crumb-table-box" tabindex="0" role="region" aria-label="${name}"><table class="crumb-table guide" role="table"><caption>${name}</caption><thead role="rowgroup"><tr role="row">${heads.map(([t, kind]) => `<th scope="col" role="columnheader" data-kind="${kind}">${t}</th>`).join('')}</tr></thead><tbody role="rowgroup"></tbody></table></div>`);
  box.querySelector('tbody').append(...rows.map(([key, cells]) => {
    const row = el('tr'); row.setAttribute('role', 'row'); row.dataset.row = key;
    row.append(...cells.map((cell, i) => {
      const [text, kind] = heads[i], c = el(i ? 'td' : 'th'); c.dataset.kind = kind; c.dataset.head = text; c.setAttribute('role', i ? 'cell' : 'rowheader'); if (!i) c.scope = 'row';
      cell instanceof Node ? c.append(cell) : c.innerHTML = cell; return c;
    })); return row;
  }));
  return box;
}
// Every prop, in one table of words. A row is [name, type, default, what it does]. The default is code, 'Required', or null for none
const propTable = (list, name) => guideTable(name ? name + ' props' : 'Props', [['Name', 'name'], ['Type', 'set'], ['Default', 'set'], ['Description', 'words']], list.map(([n, type, first, d]) => [n, [chip(n, 'name'), `<code>${safe(type)}</code>`, first === null ? 'None' : ['Required', 'English', 'Auto-generated', 'Midpoint', 'First option'].includes(first) ? first : `<code>${safe(first)}</code>`, d]]));
// Similar components, as tiles. A row is [html, name, variant or '', why]. Every name is a link to its page, apart from `own`, the page you're on
const similarTiles = (own, rows) => grid(rows.length === 4 ? 'two four-up' : 'three', rows.map(([thing, name, variant, why]) => {
  // The whole Card opens the page, so nothing on it looks like a link. The one you're on is flat
  const here = name === own, t = el('article', here ? 'choice here' : 'choice crumb-card', `<div class="scene" inert>${thing}</div><div class="words"><h3>${here ? name : `<a class="crumb-card-link" href="/${name.toLowerCase().replace(/ /g, '-')}">${name}</a>`}${variant ? chip(variant) : ''}${here ? '<span class="crumb-badge" data-variant="info"><span class="crumb-badge-text">This page</span></span>' : ''}</h3><p>${why}</p></div>`); return t;
}));
// One flat sheet for a section that's only for reading. Its pictures and words sit straight on it
const sheet = g => { const s = el('div', 'card sheet'); s.append(g); return s; };
// Usage, as tiles that are all the same: the right way in the picture, then what to do and what not to do. A row is [html, name, do, don't]
const usageTiles = (rows, tall) => grid(tall ? 'two usage-tall' : 'two', rows.map(([thing, name, yes, no]) => { const t = still(tile(thing, name, '')); t.querySelector('.words p').replaceWith(el('ul', 'advice', `<li>${mark(1)}<span>${yes}</span></li><li>${mark(0)}<span>${no}</span></li>`)); return t; }));
// Behaviour: what happens and how it moves, in one sheet. Play runs each picture, and nothing in it can be used. A row is [name, what happens, the thing, how it plays, a class for a taller picture]
const behaviourTiles = rows => sheet(grid('two behaviour', rows.map(([name, what, thing, play, size]) => {
  // Its top stays where it is, so if it changes height, only its lower edge moves
  const still = async d => {
    if (getComputedStyle(d).position === 'absolute') return play(d);   // a whole page, which never changes height
    const s = d.parentNode, top = d.getBoundingClientRect().top - s.getBoundingClientRect().top - parseFloat(getComputedStyle(s).paddingTop);
    d.style.alignSelf = 'start'; d.style.marginTop = top + 'px'; await play(d); d.style.alignSelf = d.style.marginTop = '';
  };
  const t = stateTile(name, what, thing, still); t.dataset.row = name.toLowerCase(); if (size) t.querySelector('.scene').classList.add(...size.split(' ')); return t;
})));
// For those pictures. `press` shows a button, a row or a track being pressed. `beside` is something with a button next to it, for submitting
const press = async node => { node.dataset.look = 'press'; await rest(160); delete node.dataset.look; };
// `again` goes back to `start`, runs, then leaves exactly what was there before
const again = (start, run) => async d => { const end = d.innerHTML; d.innerHTML = start; await run(d); d.innerHTML = end; };
const beside = (html, words) => { const d = el('div', 'live beside', html); d.send = make(words); d.append(field(d.send)); return d; };
// Button or Link, for both pages. The underline is the difference
function buttonOrLink(onLink) {
  const rows = [
    [button('Send feedback', { variant: 'primary' }), 'Button', 'primary', 'It does something here, and it’s the main action'],
    [button(I.reply + 'Reply', { variant: 'ghost', look: 'hover' }), 'Button', 'ghost', 'It does something here, and it’s a small action. The background appears on hover'],
    ['<a class="crumb-link" data-variant="standalone"><span class="crumb-link-label">See all feedback</span></a>', 'Link', '', 'It goes to another page. It’s always underlined'],
  ];
  rows.forEach(r => { r[0] = `<div class="set">${r[0]}</div>`; });
  if (onLink) rows.unshift(rows.pop());
  return similarTiles(onLink ? 'Link' : 'Button', rows);
}
// A tile for each state, with every variant in it. A row is [state, when it happens, the props that set it, variant => html]
// `cls` is for the whole grid, or one row's picture. The html can also be one element
const stateTiles = (variants, rows, cls = '') => grid(('two states ' + cls).trim(), rows.map(([state, why, by, thing, own]) => {
  const made = variants.map(thing), node = made[0] instanceof Node && made[0], things = node ? '' : made.join('');
  const t = still(tile(node ? '' : /class="crumb-field[ "]/.test(things) ? `<div class="mock">${things}</div>` : `<div class="set">${things}</div>`, state + (by.length ? ` <span class="chips">${by.map(x => chip(x)).join('')}</span>` : ''), why)); if (node) t.querySelector('.scene').append(node); if (own) t.querySelector('.scene').classList.add(...own.split(' ')); t.dataset.row = state.toLowerCase(); return t;
}));
const grid = (cls, items) => { const g = el('div', cls); g.append(...items); return g; };
const section = (id, title, sub, ...nodes) => { const s = el('section'); s.id = id; s.append(el('div', '', `<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}`), ...nodes); return s; };
// Props, under the example. An Accordion that starts closed, with a Table inside: the prop's name from the code, and its value.
// A Select for a set of values, a Switch for true or false, and a Text field for words and numbers.
// `set` holds the values. The list is in the order it's read: [prop, [values]], [prop] for true or false, [prop, null, words to go back to when it's left empty],
// or the same with Number instead of null. A fifth thing is the lowest and highest number it takes. A Select is only for a complete set. If the prop takes more, say so in `hints`. `units` puts a unit such as px after a number, until a value with its own unit is typed. `parts` has one for each component that's shown: { name, note, set, list }. The main component goes first, across both columns. The others go under it in pairs. A part with `sets`, one for each item, has a picker for which item its props are for. `put` changes a value from code
// An empty field always shows an example. A page can give its own as the fourth thing in the list
const EXAMPLES = { children: 'You can read it, but not change it.', name: 'Mia Torres', description: 'Shown to your team', error: 'This is required', prefix: 'https://', suffix: 'px', placeholder: 'Choose one', title: 'Project settings', label: 'Files', width: '240 or 60%', height: '120', count: '4', value: '40', characterLimit: '200', shortcut: 'Mod+C', selectAll: 'All files' };
// Hints for a prop that takes more than its list shows
// The helper text under a dropdown. Nothing about its options means they're all there are. When there are more, or when they come from the example, it says so
const LISTENED = 'Screen readers only', ANY = 'Examples. Accepts any content', BUTTONS = 'Up to 3 Buttons', ANY_FUNCTION = 'Example. Accepts any function';
function propParts(parts, change) {
  for (const p of parts) if (p.sets) { p.at ??= Object.keys(p.sets)[0]; p.set = p.sets[p.at]; }
  const box = el('div', 'crumb-accordion', '<details class="crumb-accordion-item"><summary class="crumb-accordion-row"><h3 class="crumb-accordion-title">Props</h3><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></summary><div class="crumb-accordion-inside"></div></details>'), all = [];
  // The first component goes across both columns, half of its props in each. The rest go under it in pairs. One that's left on its own goes across too, unless it has one prop
  const two = parts.length > 1, holder = box.querySelector('.crumb-accordion-inside'), pairs = []; let pair;
  for (const [i, { name, note, set, sets, at, list, hints = {}, units = {} }] of parts.entries()) {
    const show = {}, part = { set, sets, show }, halves = !i || i % 2 && i === parts.length - 1 && list.length > 1, half = halves ? Math.ceil(list.length / 2) : list.length, into = el('div', halves ? 'prop-whole' : '', two ? `<h4 class="prop-part">${name}${note ? ` <span>${note}</span>` : ''}</h4>` : '');
    if (sets) {
      const f = el('div', 'crumb-field crumb-select', `<div class="crumb-field-box"><select class="crumb-field-input" aria-label="Which ${name}">${Object.keys(sets).map(k => `<option${k === at ? ' selected' : ''}>${k}</option>`).join('')}</select><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></div><div class="crumb-field-note" data-kind="error"></div>`); f.dataset.size = 'small';
      into.firstChild.classList.add('prop-which'); into.firstChild.append(f); select(f); f.querySelector('select').addEventListener('change', e => { part.set = sets[e.target.value]; for (const k in show) show[k](part.set[k]); });
    }
    const tables = el('div', 'prop-tables'); all.push(part);
    if (halves) { holder.append(into); into.append(tables); pairs.push(tables); } else { if (i % 2) { holder.append(pair = tables); pairs.push(tables); } pair.append(into); }
    const [left, right] = (two ? [`${name}${note ? `, ${note.toLowerCase()},` : ''} props`] : ['Props']).concat(halves ? ['More props'] : []).map(title => { const t = el('table', 'crumb-table prop-table', `<caption>${title}</caption><thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead><tbody></tbody>`); (halves ? tables : into).append(t); return t.lastElementChild; });
    const now = (k, v) => { part.set[k] = v; change(k); };
    // One row. The name is the control's label, so pressing it works too
    const row = (k, html) => { const id = 'prop' + count++, r = el('tr', '', `<th scope="row"><label for="${id}">${k}</label></th><td>${html(id)}${hints[k] ? `<div class="prop-hint" id="${id}-hint">${hints[k]}</div>` : ''}</td>`); (list.findIndex(x => x[0] === k) < half ? left : right).append(r); return r.querySelector('input, select'); };
    for (const [k, values, back, example, range] of list) {
      if (typeof set[k] === 'boolean') {
        const i = row(k, id => `<div class="crumb-field crumb-checkbox crumb-switch"><label class="crumb-checkbox-row" data-hide-label><input type="checkbox" role="switch" class="crumb-checkbox-input" id="${id}"><span class="crumb-checkbox-box" aria-hidden="true"></span></label></div>`);
        i.checked = set[k]; i.onchange = () => now(k, i.checked); show[k] = v => { i.checked = v; }; continue;
      }
      if (Array.isArray(values)) {
        const i = row(k, id => `<div class="crumb-field crumb-select" data-size="small"><div class="crumb-field-box"><select class="crumb-field-input" id="${id}">${values.map(v => `<option value="${v}"${v === set[k] ? ' selected' : ''}>${v || 'not set'}</option>`).join('')}</select><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></div><div class="crumb-field-note" data-kind="error"></div></div>`);
        select(i.closest('.crumb-field')); i.addEventListener('change', () => now(k, i.value)); show[k] = v => { i.value = v; }; show[k].input = i; continue;
      }
      const i = row(k, id => `<div class="crumb-field" data-size="small"><div class="crumb-field-box"><input class="crumb-field-input" id="${id}" type="text"${values === Number ? ' inputmode="decimal"' : ''} autocomplete="off" spellcheck="false">${units[k] ? `<span class="crumb-field-affix">${units[k]}</span>` : ''}</div></div>`), unit = i.nextElementSibling;
      // Its default if it has one, or an example
      const hint = () => { const d = typeof back === 'function' ? back(part.set) : back; i.placeholder = d || `e.g. ${example ?? EXAMPLES[k]}`; if (unit) unit.hidden = /[^\d.\s]/.test(i.value); }; hint();
      i.value = set[k]; hint(); show[k] = v => { i.value = v; hint(); };
      i.oninput = () => { if (values === Number && /[^\d.-]/.test(i.value)) i.value = i.value.replace(/[^\d.-]/g, ''); now(k, i.value); hint(); };
      i.onchange = () => { const words = typeof back === 'function' ? back(part.set) : back; if (words && (values === Number ? !Number.isFinite(parseFloat(i.value)) : !i.value.trim())) { i.value = words; now(k, words); } else if (range && i.value.trim()) { const n = String(Math.min(range[1], Math.max(range[0], Math.round(parseFloat(i.value))))); if (n !== i.value) { i.value = n; now(k, n); } } };
    }
  }
  // Rows beside each other are the same height, so a note under one field doesn't push the next row out of line. Worked out again when the width changes
  const ruler = el('div'); holder.prepend(ruler);
  const at = (n, side) => n.getBoundingClientRect()[side];
  const level = (a, b) => [...a.tBodies[0].rows].forEach((r, n) => {
    const other = b.tBodies[0].rows[n]; if (!other) return; if (!r.nextSibling || !other.nextSibling) return;   // the last one has no line under it to match
    const [h, k] = [at(r, 'height'), at(other, 'height')]; if (Math.abs(h - k) < 1) return;
    const low = h < k ? r : other; low.dataset.beside = ''; low.style.height = Math.max(h, k) + 'px';
  });
  box.evenRows = () => {
    for (const p of pairs) { const [a, b] = p.querySelectorAll('table'); if (!b) continue; [a, b].flatMap(t => [...t.tBodies[0].rows]).forEach(r => { r.style.height = ''; delete r.dataset.beside; }); if (at(a, 'left') !== at(b, 'left')) level(a, b); }
  };
  new ResizeObserver(box.evenRows).observe(ruler);
  // Gives a dropdown other values, such as when the options in the example change
  box.choices = (k, values, part = 0) => { const s = all[part].show[k].input; s.innerHTML = values.map(v => `<option value="${v}">${v || 'not set'}</option>`).join(''); };
  box.names = Math.max(...parts.flatMap(p => p.list.map(([k]) => k.length))); wide(box, box.names);
  box.put = (k, v, part = 0, item) => { const p = all[part], s = item ? p.sets[item] : p.set; s[k] = v; if (s === p.set) p.show[k](v); }; box.parts = parts.map(p => [p.name, p.list.map(([k]) => k)]); return box;
}
// Every Value column starts at the same place, whichever name is longest. Each letter of the code font is 7.8 wide
function wide(box, letters) { box.style.setProperty('--name', Math.max(112, Math.ceil(letters * 7.8) + 24) + 'px'); }
const propControls = (set, change, list, hints, units) => propParts([{ set, list, hints, units }], change);
// For a page with two components that can each be used alone, such as Checkbox and CheckboxGroup. The picker goes above the example, and each has its own props.
// `boxes` is { name: controls }. `now()` is the name that's showing
function componentPick(boxes, change) {
  let at = Object.keys(boxes)[0]; for (const b of Object.values(boxes)) wide(b, Math.max(...Object.values(boxes).map(x => x.names)));
  const which = pick('Component', Object.keys(boxes).map(n => [n, n]), at, n => { const [a, b] = [boxes[at], boxes[n]]; b.firstChild.open = a.firstChild.open; const h = a.offsetHeight; a.replaceWith(b); at = n; b.evenRows(); grow(b, h); change(); });
  for (const b of Object.values(boxes)) b.boxes = boxes; return { which, controls: boxes[at], now: () => at };
}
// A prop set to words, for the React code. Nothing when it's empty
const given = (set, k) => set[k].trim() && attr(k, set[k].trim());
// The description and the error in the HTML code, and the attributes that point to them
const noteCode = (description, bad, pad = '  ') => `${description ? `${pad}<div class="crumb-field-note" data-kind="description" id="it-description"${bad ? '' : ' data-show'}><span><span>${description}</span></span></div>\n` : ''}${pad}<div class="crumb-field-note" data-kind="error" id="it-error" aria-live="polite"${bad ? ` data-show><span><span>${bad}</span></span>` : '>'}</div>\n`;
// A group's description sits under its label, and stays when an error shows
const groupAbout = (description, bad) => description || bad ? ` aria-describedby="${[description && 'it-description', bad && 'it-error'].filter(Boolean).join(' ')}"` : '', groupDescription = d => d ? `  <p class="crumb-group-description" id="it-description">${d}</p>\n` : '';
const aboutCode = (description, bad) => bad ? ' aria-invalid="true" aria-describedby="it-error"' : description ? ' aria-describedby="it-description"' : '';
// An error set by a prop stays until the prop changes, whatever the component finds itself
const keepError = (error, api) => t => { if (error && t !== error) queueMicrotask(() => api().setError(error)); };
// Words someone typed, as an attribute. JSX can't escape a quote, so those go in braces
const attr = (name, text) => /"|&\w+;/.test(text) ? `${name}={${JSON.stringify(text)}}` : `${name}="${text}"`;
const inside = text => /[<>{}&]/.test(text) ? `{${JSON.stringify(text)}}` : text;
const quote = text => safe(text).replace(/"/g, '&quot;');
// The top of the page: the title, the component, and its options
// A size change starts gently as well as ending gently. It takes as long as --crumb-time-settle
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, move = (n, frames) => n.animate(frames, { duration: 320 * slow(), easing: 'cubic-bezier(.4,0,.2,1)' });
// Goes from the old height to the new one. Only while it moves, whatever doesn't fit yet is hidden
function grow(box, from) {
  const to = box.getBoundingClientRect().height; if (calm() || Math.abs(to - from) < 1) return;
  box.dataset.growing = ''; const a = move(box, [{ height: from + 'px' }, { height: to + 'px' }]); box.growing = a;
  a.onfinish = a.oncancel = () => { if (box.growing === a) { delete box.dataset.growing; delete box.growing; } };
}
// The card in the example grows or shrinks when a prop changes its height, and the box around it follows.
// When the picker changes the component, one row opens out into several, or they fold back into one.
function follow(card, paper, which) {
  const top = n => n.getBoundingClientRect().top - paper.getBoundingClientRect().top, rows = n => [...n.querySelectorAll('.crumb-checkbox-row')];
  let height, old, tops;
  const before = e => {
    if (paper.contains(e.target)) return; height = paper.getBoundingClientRect().height; paper.querySelector('.leaving')?.remove(); old = null;
    if (!which?.contains(e.target) || calm()) return;
    const now = paper.firstElementChild; tops = rows(now).map(top); old = now.cloneNode(true); old.classList.add('leaving'); old.inert = true;
    const was = now.querySelectorAll('input'); old.querySelectorAll('input').forEach((i, n) => { i.checked = was[n].checked; i.indeterminate = was[n].indeterminate; i.removeAttribute('name'); });
    old.querySelectorAll('[id], [for]').forEach(n => { n.removeAttribute('id'); n.removeAttribute('for'); });
  };
  const after = e => {
    if (paper.contains(e.target) || height === undefined) return; paper.growing?.cancel(); grow(paper, height); height = undefined; if (!old) return;
    const now = paper.firstElementChild, fresh = rows(now), ends = fresh.map(top), leaving = old; old = null; paper.append(leaving);
    // The old words are gone early, so the two are never both easy to read
    const fade = (n, a, b, y1 = 0, y2 = 0) => { move(n, [{ translate: `0 ${y1}px` }, { translate: `0 ${y2}px` }]); move(n, a ? [{ opacity: 1 }, { opacity: 0, offset: .35 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: .2 }, { opacity: 1, offset: .7 }, { opacity: 1 }]); };
    fresh.forEach((r, i) => fade(r, 0, 1, tops[0] - ends[i])); rows(leaving).forEach((r, i) => fade(r, 1, 0, 0, ends[0] - tops[i]));
    now.querySelectorAll('.crumb-field-label, .crumb-field-note').forEach(n => fade(n, 0, 1)); leaving.querySelectorAll('.crumb-field-label, .crumb-field-note').forEach(n => fade(n, 1, 0));
    move(leaving, [{ opacity: 1 }, { opacity: 1 }]).onfinish = () => leaving.remove();
  };
  for (const e of ['input', 'change']) { card.addEventListener(e, before, true); card.addEventListener(e, after); }
}
// Copies the page as text. It's at the end of the title's row, or under the title on phones
function copyPage(md) {
  const b = make(I.copy + 'Copy page for AI', { 'data-size': 'small' }), f = field(b); f.classList.add('copy-page');
  b.onclick = () => go(f, async () => { const r = await fetch(md); if (!r.ok) throw new Error('Couldn’t load the page text. Try again.'); await copy(await r.text()); }, { loading: 'Copying', success: 'Copied the page as text' });
  return f;
}
function tryIt({ title, lead, md, stage, controls, which }) {
  const s = el('section'), t = el('div', 'title', `<h1>${title}</h1><p class="lead">${lead}</p>`); s.id = 'example'; t.append(copyPage(md));
  const card = el('div', 'card play', '<h2 class="vh">Example</h2>'), st = el('div', 'stage'), c = el('div', 'controls'); st.append(stage); if (which) card.append(which);
  const one = ([name, picker], h) => { const d = el('div', '', `<${h}>${name}</${h}>`), words = [...picker.querySelectorAll('.crumb-segment-label')].map(l => l.textContent.length); if (Math.max(...words) * words.length > 30) d.dataset.long = ''; d.append(picker); return d; };
  // The new pages pass propControls. The rest still pass a list of pickers
  if (Array.isArray(controls)) { c.append(...controls.map(x => one(x, 'h3'))); card.append(st, c); } else { card.append(st, controls); } if (stage.matches('.from-top')) follow(card, stage, which);
  s.append(t, card); return s;
}
// Add it: one code box with several ways to install. Returns the section and a redraw function
function addIt(ways, sub) {
  let now = Object.keys(ways)[0]; const card = el('div', 'card tight'), box = el('div', 'code'), note = el('p', 'small');
  const draw = () => { const [lang, text, why] = ways[now]; code(box, text(), lang, 'How to add it'); note.textContent = why; };
  const w = pick('Ways to add it', Object.keys(ways).map(k => [k, k]), now, v => { now = v; draw(); });
  card.append(w, box, note); draw();
  return { section: section('add', 'Add it to your project', sub, card), draw };
}
// A state tile, with Play when it moves
function stateTile(name, why, thing, play) {
  const t = tile('', name, why), s = t.querySelector('.scene'); s.append(thing); s.inert = true;
  if (play) { const p = make(I.play, { 'data-size': 'small', 'data-variant': 'ghost', 'data-icon-only': '', 'aria-label': `Play ${name}` }); let on = false; p.onclick = async () => { if (on) return; on = true; await play(thing); on = false; }; t.querySelector('.words h3').append(p); }
  return t;
}
const wrap = (tag, o) => o.length > 2 ? `<${tag}\n  ${o.join('\n  ')}\n>` : `<${[tag, ...o].join(' ')}>`;

// The same four ways on every page. `needs` is what the HTML version needs, `rules` is what the text for AI agents covers
const fourWays = (slug, react, html, needs, rules, note = 'Installs as a package.') => addIt({
  React: ['jsx', react, note],
  'Copy code': ['shell', () => `npx shadcn@latest add https://crumbui.dev/r/${slug}.json`, 'Copies the files into your project, where you can edit them.'],
  HTML: ['html', html, needs],
  'AI agents': ['shell', () => `# This page, as plain text\nhttps://crumbui.dev/${slug}.md\n\n# A list of every page\nhttps://crumbui.dev/llms.txt`, rules],
}, `Generated from the example.${NOT_YET}`);
const imports = (...parts) => `// npm install crumbui\nimport { ${parts.sort().join(', ')} } from "crumbui"\n\n`;
const sheets = (...files) => ['tokens', ...files].map(f => `<link rel="stylesheet" href="${f}.css">\n`).join('') + '\n';
// <Tag a b />, on one line when it's short
const tag = (name, list, body) => { const o = list.filter(Boolean), long = o.join(' ').length + name.length > 56; return `<${name}${long ? o.map(a => `\n  ${a}`).join('') + '\n' : o.map(a => ' ' + a).join('')}${body ? `>\n${body}\n</${name}>` : long ? '/>' : ' />'}`; };
// A tile that holds a real component. It's for looking at, so nothing in it can be pressed
const show = (thing, h, p, cls = '') => { const t = tile(typeof thing === 'string' ? thing : '', h, p), s = t.querySelector('.scene'); if (typeof thing !== 'string') s.append(thing); if (cls) s.classList.add(...cls.split(' ')); return still(t); };
const rest = ms => wait(ms * slow());
// `icon` makes an icon button, and the words become its label
const button = (t, { variant, size, icon, close, submit, look, extra } = {}) => `<button type="${submit ? 'submit' : 'button'}" class="crumb-button"${variant ? ` data-variant="${variant}"` : ''}${size ? ` data-size="${size}"` : ''}${close ? ' data-close' : ''}${look ? ` data-look="${look}"` : ''}${icon ? ` data-icon-only aria-label="${t}"` : ''}${extra ? ' ' + extra : ''}><span class="crumb-button-label">${icon || t}</span></button>`;
const key = (d, t) => cap(d, t);
// The key that's pressed, at the top of a Behaviour picture. For pictures that only make sense with a key. `keycap(d, key)` adds it to `d`. `lift` hides it, and `type` shows it going in, the same as a Button, while `run` happens
const keycap = (d, k) => { const c = el('span', 'typed', k); d.prepend(c); d.lift = () => c.setAttribute('data-off', ''); d.type = async run => { c.removeAttribute('data-off'); c.dataset.down = ''; run(); await rest(160); delete c.dataset.down; }; return d; };
// The same for a picture that's a card: the key goes above it. `run` gets the picture, and `key` presses the key
const keyed = (d, k, run) => { const w = keycap(el('div', 'keyed'), k); w.append(d); return [w, () => run(d, w)]; };
const KEYS = { escape: cap('<path d="M4.500 4.500h7v7M11.500 4.500l-7 7"/>', 'Escape'), left: cap('<path d="M13 8H3M7 4 3 8l4 4"/>', 'Left'), right: cap('<path d="M3 8h10M9 4l4 4-4 4"/>', 'Right'), up: cap('<path d="M8 13V3M4 7l4-4 4 4"/>', 'Up'), down: cap('<path d="M8 3v10M4 9l4 4 4-4"/>', 'Down') };

// A Callout above the controls when some props aren't in the example: how many, which ones, and a link to all of them
function countProps(controls, props, href) {
  for (const [name, box] of Object.entries(controls.boxes ?? { '': controls })) {
    const groups = Array.isArray(props) ? { '': props } : name ? Object.fromEntries(Object.entries(props).filter(([group]) => group === name || box.parts.some(([part]) => part === group))) : props;
    let all = 0, shown = 0; const missing = [];
    for (const [group, list] of Object.entries(groups)) {
      const not = list.map(([prop]) => prop).filter(prop => !box.parts.some(([part, keys]) => keys.includes(prop) && (!part || !group || part === group))); all += list.length; shown += list.length - not.length;
      // None of a function's own props: its name goes with them, such as toast.promise (loading, success, error)
      group.includes('.') && not.length === list.length ? missing.push(`${group} (${not.join(', ')})`) : missing.push(...not);
    }
    if (missing.length) box.querySelector('.crumb-accordion-inside').prepend(el('div', 'prop-count', `<div class="crumb-callout" data-variant="info"><div class="crumb-callout-row">${svg(`<path d="${ICONS.info}"/>`)}<div class="crumb-callout-words"><p class="crumb-callout-title">${shown} of ${all} props are shown here</p><div class="crumb-callout-text">Not shown: ${[...new Set(missing)].join(', ')}</div></div><div class="crumb-callout-end"><a class="crumb-button" data-size="small" href="${href}"><span class="crumb-button-label">All props</span></a></div></div></div>`));
  }
}
// What was tested, closed at first. The same rows are in the page's .md file
const RESULT = { Passes: 'success', Below: 'warning', 'Not tested': 'neutral' };
const testedList = slug => {
  const box = el('div', 'card tested', '<div class="crumb-accordion"><details class="crumb-accordion-item"><summary class="crumb-accordion-row"><h3 class="crumb-accordion-title">What was tested</h3><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></summary><div class="crumb-accordion-inside"></div></details></div>');
  const rows = tested(slug, measured, source).map(([name, text, is]) => [name, [name, text.replace(/`([^`]+)`/g, (_, t) => chip(t)), `<span class="crumb-badge" data-variant="${RESULT[is]}"><span class="crumb-badge-text">${is}</span></span>`]]);
  box.querySelector('.crumb-accordion-inside').append(guideTable('What was tested', [['Test', 'name'], ['What was found', 'words'], ['Result', 'set']], rows).firstElementChild); return box;
};
// The pattern. Every page has these sections, in this order and with these names. One with nothing to show still says so
const pageOf = ({ top, add, usage, tall, similar, props, states, behaviour, access }) => {
  const none = (id, title, text) => section(id, title, text);
  if (top.controls?.parts) countProps(top.controls, props, `/${top.md.replace('.md', '')}#props`);
  const parts = [
    tryIt(top), add.section,
    section('usage', 'Usage', '', sheet(usageTiles(usage, tall))),
    similar ? section('similar', 'Similar components', ...similar) : none('similar', 'Similar components', 'No other component does a similar job.'),
    states ? section('states', 'States', states[0], sheet(states[1])) : none('states', 'States', 'This component has no states.'),
    behaviour ? section('behaviour', 'Behaviour', 'Built into the component. Props are only needed where a tile names one.', behaviour) : none('behaviour', 'Behaviour', 'This component has no behaviour of its own.'),
    section('access', 'Accessibility', '', guideTable('Accessibility', [['Key or need', 'name'], ['What happens', 'words']], access.map((row, i) => [i, row])), testedList(top.md.replace('.md', ''))),
    section('props', 'Props', 'Props that change the appearance also have a control in the example.', ...(Array.isArray(props) ? [propTable(props)] : Object.entries(props).flatMap(([name, list]) => [el('h3', 'part', name), propTable(list, name)]))),
  ];
  // Only the example at the top can be used. Every other picture has dots behind it
  parts.slice(2).forEach(s => s.classList.add('dotted'));
  // Tables on one page start their second column at the same place, so a long name makes room in all of them
  const longest = Math.max(...(Array.isArray(props) ? props : Object.values(props).flat()).map(([name]) => name.length)); if (longest > 11) parts.forEach(s => s.classList.add('long-names', ...(longest > 15 ? ['longest-names'] : [])));
  return parts;
};
export { LISTENED, ANY, BUTTONS, ANY_FUNCTION, propParts, componentPick, given, noteCode, aboutCode, groupAbout, groupDescription, keepError, similarTiles, behaviourTiles, press, again, beside, pageOf, propControls, code, sheet, guideTable, copyPage, attr, inside, quote, buttonOrLink, stateTiles, fourWays, imports, sheets, tag, show, rest, button, key, KEYS, keycap, keyed, $, el, label, make, svg, I, say, wait, field, go, safe, copy, pick, bar, tile, still, mark, slow, chip, tab, enter, space, details, options, grid, section, tryIt, addIt, stateTile, wrap };
