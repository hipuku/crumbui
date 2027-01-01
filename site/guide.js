// Draws a guide: Installation, Tokens, Accessibility or AI agents, and the Changelog. What they say is in guides/
import { $, el, chip, safe, code, pick, section, sheet, grid, guideTable, stateTile, copyPage, button, field, go, wait, rest } from './site.js';
import { CA } from './pages/card.js';
import source from '../src/tokens.css?raw';
import changes from '../CHANGELOG.md?raw';
import { guides as make, changelog as log } from './guides/index.js';
import { runButton } from '../src/button/button-html.js';

export const guides = make(source), changelog = log(changes);
/** `code` becomes a chip */
const words = text => safe(text).replace(/`([^`]+)`/g, (_, t) => `<code class="chip">${t}</code>`);
/** A Card that opens a guide */
export const guideCard = slug => { const g = guides.find(x => x.slug === slug); return `<div class="crumb-card"><div class="crumb-card-head"><div class="crumb-card-words"><h3 class="crumb-card-title"><a class="crumb-card-link" href="/${slug}">${g.title}</a></h3><p class="crumb-card-text">${words(g.lead)}</p></div></div></div>`; };

const box = ([lang, text, note], name) => { const c = el('div', 'code'); code(c, text, lang, name); return [c, note && el('p', 'small', words(note))].filter(Boolean); };
// Several ways to do one thing, with a picker above the code. The same as Add it to your project
function ways(name, list, live) {
  const card = el('div', 'card tight'), into = el('div', 'tight'), show = k => into.replaceChildren(...box(list[k], name)), first = Object.keys(list)[0];
  if (live) card.append(stage(live));
  card.append(pick(name, Object.keys(list).map(k => [k, k]), first, show), into); show(first); return card;
}
// Pictures of a token, beside its value
const PICTURES = {
  colour: (name, value, theme) => `<span class="swatch" data-theme="${theme}"><i style="background:var(${name})"></i></span>`,
  text: name => `<span class="token-text" style="font:var(${name})">Crumb</span>`,
  space: name => `<i class="token-space" style="width:var(${name})"></i>`,
  corner: name => `<i class="token-corner" style="border-start-start-radius:var(${name})"></i>`,
  height: name => `<i class="token-height" style="height:var(${name})"></i>`,
};
function tokenTable({ name, tokens, heads, rows }) {
  const draw = PICTURES[tokens], picture = tokens && tokens !== 'colour';
  const t = guideTable(name, picture ? [...heads, ['Example', 'ui']] : heads, rows.map(row => [row[0], [chip(row[0], 'name'), ...row.slice(1).map((v, i) => tokens === 'colour' && i < 2 ? `<span class="token-value">${draw(row[0], v, i ? 'dark' : 'light')}${safe(v)}</span>` : safe(v)), ...(picture ? [draw(row[0])] : [])]]));
  t.classList.add('tokens'); if (picture) t.classList.add('with-picture'); return t;
}
const plainTable = ({ name, heads, rows }) => { const t = guideTable(name, heads, rows.map(row => [row[0], row.map((t, i) => i ? words(t) : `<strong class="need">${words(t)}</strong>`)])); if (heads.length > 2) t.classList.add('even'); return t; };

// Dots that cross at the same time, so the times can be compared
function race(rows, play) {
  const d = el('div', 'race', rows.map(([label, style]) => `<span>${label}</span><div class="race-track"><i style="${style}"></i></div>`).join(''));
  return [d, async () => { d.toggleAttribute('data-end'); await rest(play); await rest(400); d.toggleAttribute('data-end'); await rest(play); }];
}
function movement(times) {
  const [a, runA] = race(times.map(([name, value]) => [name.replace('--crumb-time-', ''), `--time:var(${name})`]), 800), [b, runB] = race([['out', '--ease:var(--crumb-ease-out)'], ['settle', '--ease:var(--crumb-ease-settle)']], 800);
  const s = sheet(grid('two behaviour', [stateTile('Times', 'The same distance in each time, from 80 to 800 ms.', a, runA), stateTile('Easing', 'The same distance and time. Settle goes a little too far, then comes back.', b, runB)])); s.querySelectorAll('.scene').forEach(x => x.classList.add('mid-tall')); return s;
}
// Examples that can be used
const LIVE = {
  button: () => { const b = el('div', '', button('Send feedback', { variant: 'primary' })).firstChild, f = field(b); b.onclick = () => go(f, () => wait(1400), { loading: 'Sending', success: 'Sent' }); return f; },
};
const stage = name => { const s = el('div', 'stage'); s.append(LIVE[name]()); return s; };

function part(p) {
  const out = []; if (p.heading) out.push(el('h3', 'part', p.heading));
  if (p.ways) out.push(ways(p.name, p.ways, p.live));
  if (p.code) { const card = el('div', 'card tight'); card.append(...box([p.lang, p.code, p.note], p.name)); out.push(card); }
  if (p.log) out.push(el('div', 'card log', p.log.map(g => `${g.heading ? `<h3>${g.heading}</h3>` : ''}${g.text ? `<p>${words(g.text)}</p>` : ''}${g.items.length ? `<ul>${g.items.map(t => `<li>${words(t)}</li>`).join('')}</ul>` : ''}`).join('')));
  if (p.motion) out.push(movement(p.motion));
  if (p.rows) out.push(p.tokens === undefined ? plainTable(p) : tokenTable(p));
  if (p.shadows) out.push(sheet(grid('two shadows', p.shadows.map(([token, name, use]) => el('article', 'tile', `<div class="scene"><i class="token-shadow" style="box-shadow:var(${token})"></i></div><div class="words"><h3>${name} ${chip(token)}</h3><p>${use}</p></div>`)))));
  if (p.cards) out.push(el('div', 'guide-cards', p.cards.map(guideCard).join('')));
  return out;
}
/** A guide's page: its title, then its sections */
export function guidePage({ slug, title, lead, sections }) {
  const top = el('div', 'title', `<h1>${title}</h1><p class="lead">${words(lead)}</p>`); top.append(copyPage(`${slug}.md`));
  const made = sections.map(s => section(s.id, s.title, s.sub && words(s.sub), ...s.parts.flatMap(part))); made.filter(s => s.querySelector('.scene')).forEach(s => s.classList.add('dotted'));
  return [top, ...made];
}
