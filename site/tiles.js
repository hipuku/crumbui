// The homepage's tiles: a picture of every component, and one for each guide. A picture moves while its tile is pointed at
import { el, button, I, slow, svg, tab as TAB } from './site.js';
import { shortcutKeys } from '../src/select/select-list.js';
import { AC } from './pages/accordion.js';
import { AV, AVS, PEOPLE } from './pages/avatar.js';
import { B, swap } from './pages/badge.js';
import { BC } from './pages/breadcrumbs.js';
import { CO } from './pages/callout.js';
import { CA } from './pages/card.js';
import { G } from './pages/checkbox.js';
import { C } from './pages/combobox.js';
import { D, DELETE, over } from './pages/dialog.js';
import { DV } from './pages/divider.js';
import { DR } from './pages/drawer.js';
import { OM } from './pages/menu.js';
import { P } from './pages/popover.js';
import { PR, move } from './pages/progress.js';
import { R } from './pages/radio.js';
import { SG } from './pages/segmented-control.js';
import { S } from './pages/select.js';
import { SN } from './pages/side-navigation.js';
import { SK } from './pages/skeleton.js';
import { L } from './pages/slider.js';
import { WG } from './pages/switch.js';
import { TB } from './pages/table.js';
import { PANELS, TA } from './pages/tabs.js';
import { A } from './pages/text-area.js';
import { T } from './pages/text-field.js';
import { TO } from './pages/toast.js';
import { TT } from './pages/tooltip.js';
import { pagination } from '../src/pagination/page-list.js';
import { slider } from '../src/slider/slider-html.js';
import { underline } from '../src/tabs/tab-row.js';
import { ART } from './pages/card.js';

const ends = '<circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-spinner-tick" d="M3.500 8.500 6.500 11.500 12.500 5" pathLength="100"/>';
const spinner = `<span class="crumb-spinner" data-size="large"><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/>${ends}</svg></span>`;
const STATUS = '<span class="crumb-button-status" aria-hidden="true"><svg viewBox="0 0 16 16"><circle class="crumb-button-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-button-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-button-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg></span>';
const LINK = svg('<path d="M6.500 9.500 9.500 6.500M7 4.500l1.200-1.200a3.200 3.200 0 0 1 4.500 4.500L11.500 9M9 11.500l-1.200 1.200a3.200 3.200 0 0 1-4.500-4.500L4.500 7"/>');
const paper = (html, more = '') => `<div class="mock${more}">${html}</div>`;

// ——— What a picture can do ———
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = (box, s) => box.querySelector(s), tick = (box, i, on) => { box.querySelectorAll('input')[i].checked = on; };
const turn = (box, i) => { const row = $(box, '.crumb-tabs-row'); row.querySelectorAll('.crumb-tab').forEach((t, n) => t.setAttribute('aria-selected', n === i)); underline(row); };
const look = (n, on, how = 'hover') => { if (on) n.dataset.look = how; else delete n.dataset.look; };
/** Comes in again, from where it comes in the kit */
const arrive = (n, from, ms = 320) => { if (!calm()) n.animate([{ opacity: 0, ...from }, {}], { duration: ms * slow(), easing: 'cubic-bezier(.2,.8,.2,1)' }); };
/** Does each step in turn, with a time before it. A new call stops the one before, so a picture never does two things at once */
const jobs = new WeakMap(), later = (box, ...steps) => { clearTimeout(jobs.get(box)); const next = i => { if (steps[i]) jobs.set(box, setTimeout(() => { steps[i][1](); next(i + 1); }, steps[i][0] * slow())); }; next(0); };
const typing = (s, first, words) => (b, on) => { const f = $(b, s), from = words.startsWith(first) && words !== first ? first : ''; look(f.closest('.crumb-field'), on, 'focus'); if (on) { f.value = from; later(b, ...[...words.slice(from.length)].map((_, i) => [i ? 45 : 0, () => { f.value = words.slice(0, from.length + i + 1); }])); } else { later(b); f.value = first; } };
const people = `<div class="tile-load">${[['Mia Torres', 'The logo reads well'], ['Tom Reid', 'Can the blue be darker?']].map(([who, words]) => `<div>${AV(who, { hide: true })}<div><strong>${who}</strong><p>${words}</p></div></div>`).join('')}</div>`;
const trail = list => paper(BC(list), ' snug'), callouts = [{ variant: 'info', title: 'The guidelines have changed', text: 'Version 4 has new spacing rules.', action: 'Read them' }, { variant: 'success', title: 'The client approved everything', text: 'You can send the final files.', action: 'Send' }].map(CO);
const CLIENT = 'Orbit Cycles', stack = (...list) => `<div class="tile-stack">${list.join('')}</div>`;
const said = list => `<div class="tile-load">${list.map(([who, words]) => `<div>${AV(who, { hide: true })}<div><strong>${who}</strong><p>${words}</p></div></div>`).join('')}</div>`;
const ACTIONS = [{ name: 'File', list: [{ t: 'Open', icon: 'open', keys: 'Enter' }, { t: 'Rename', icon: 'rename', keys: 'R' }, { t: 'Duplicate', icon: 'copy', keys: 'Mod+D' }, { t: 'Move to…', icon: 'move', keys: 'M' }] }, { name: 'Share', list: [{ t: 'Copy link', icon: 'link', keys: 'Mod+L' }, { t: 'Export', icon: 'up', keys: 'Mod+E' }, { t: 'Download', icon: 'down', keys: 'Mod+S' }] }, { list: [{ t: 'Delete', icon: 'bin', keys: 'Backspace', danger: true }] }];
const REVIEW = 'The navy works well on the caps and the towels. The logo is easy to read, even when it’s small.\n\nTwo things to change. The lines are too thick on the business cards, and the blue on the website is lighter than the one in print.\n\nThe packaging is my favourite so far.';

// name: [picture, what happens when it's pointed at (true) and after that (false), how large the picture is]
const PICTURES = {
  Accordion: [paper(AC([['Who can see my files?', 'Only the people you invite.'], ['Can I undo an approval?', 'Yes, until the files are sent.'], ['How long do links last?', '7 days. Then you can send a new one.'], ['Can I send large files?', 'Yes, up to 2 GB each.'], ['Who gets an email?', 'Everyone on the project.'], ['Where are old versions?', 'Under the file’s name.']], { lines: true, open: [0], one: true })), (b, on) => { b.querySelectorAll('details')[on ? 1 : 0].open = true; }],
  Avatar: [stack(AVS(PEOPLE.slice(0, 5), { size: 'large', max: 4 }), `<div class="set">${AV('Mia Torres', { size: 'small' })}${AV('Tom Reid')}${AV('Ana Silva', { size: 'large' })}</div>`), (b, on) => $(b, '.crumb-avatars').toggleAttribute('data-apart', on)],
  Badge: [stack(`<div class="set">${B('In review', { variant: 'warning' })}${B('Overdue', { variant: 'error' })}${B('Draft')}</div>`, `<div class="set">${B('New', { variant: 'info' })}${B('Sent', { variant: 'success' })}${B(4)}</div>`), (b, on) => { const all = [...b.querySelectorAll('.crumb-badge')]; swap(all[0], on ? 'Approved' : 'In review', on ? 'success' : 'warning'); swap(all.at(-1), on ? 5 : 4); }],
  Breadcrumbs: [trail(['Projects', 'Harbour', 'Logo']), (b, on) => { b.innerHTML = trail(['Projects', 'Harbour', 'Logo', ...(on ? ['Final'] : [])]); if (on) arrive($(b, 'li:last-child'), { transform: 'translateX(-8px)' }); }, .95],
  Button: [`<div class="tile-stack"><div class="set">${button('Approve', { variant: 'primary' }).replace('</button>', STATUS + '</button>')}${button('Decline')}</div><div class="set">${button('Skip', { variant: 'ghost' })}${button('Delete', { variant: 'danger' })}</div></div>`, (b, on) => { const n = $(b, '.crumb-button'), to = s => () => { if (s) n.dataset.state = s; else delete n.dataset.state; }; if (on) later(b, [0, () => look(n, true, 'press')], [140, () => look(n, false)], [0, to('loading')], [1000, to('done')]); else { later(b); look(n, false); to('')(); } }],
  Callout: [stack(callouts[0], CO({ variant: 'warning', title: 'Two files are still in review', text: 'Tom has until Friday to answer.' })), (b, on) => { const n = $(b, '.crumb-callout'), t = el('div', '', callouts[+on]).firstChild; n.dataset.variant = t.dataset.variant; n.innerHTML = t.innerHTML; arrive(n.firstChild, {}, 240); }],
  Card: [CA({ media: ART(88), title: 'Logo final', description: 'Version 3', press: true }), (b, on) => look($(b, '.crumb-card'), on), .85],
  Checkbox: [paper(G({ label: 'Files', hide: true, list: ['Logo', 'Colours', 'Posters'], on: ['Logo'] })), (b, on) => { if (on) later(b, [0, () => tick(b, 1, true)], [220, () => tick(b, 2, true)]); else { later(b); tick(b, 1, false); tick(b, 2, false); } }],
  Combobox: [paper(C({ label: 'Client', placeholder: 'Choose a client', text: CLIENT, description: 'Type to find one of your clients' })), typing('input', CLIENT, CLIENT)],
  Dialog: [D(DELETE), (b, on) => on && arrive($(b, '.crumb-dialog'), { transform: 'translateY(8px) scale(.94)' })],
  Divider: [paper(`<div class="tile-lines"><i></i><i></i></div>${DV()}<div class="tile-lines"><i></i><i></i></div>`), (b, on) => on && arrive($(b, '.crumb-divider'), { transform: 'scaleX(0)' }, 600)],
  Drawer: [over(DR({ title: 'Feedback', description: '3 comments on Logo final', content: said([['Mia Torres', 'Can we see it on the packaging?'], ['Tom Reid', 'The blue works well here.'], ['Ana Silva', 'I’ll add a version for dark pages.']]) + A({ label: 'Your reply', rows: 2 }), actions: button('Cancel', { variant: 'ghost' }) + button('Reply', { variant: 'primary' }) })), (b, on) => on && arrive($(b, '.crumb-drawer'), { opacity: 1, transform: 'translateX(105%)' }, 480)],
  Link: [paper('<p>Read the <a class="crumb-link" data-variant="inline"><span class="crumb-link-label">brand rules</span></a> before you change a logo.</p><p><a class="crumb-link" data-variant="standalone"><span class="crumb-link-label">See all feedback</span></a></p>'), (b, on) => b.querySelectorAll('.crumb-link').forEach(n => look(n, on))],
  Menu: [OM(ACTIONS, { icons: true, keys: true }).replace('Pages in between', 'Options'), (b, on) => { const n = [...b.querySelectorAll('.crumb-menu-item')], at = i => () => n.forEach((x, k) => look(x, k === i)); if (on) later(b, [0, at(0)], [260, at(1)], [260, at(2)]); else { later(b); at(-1)(); } }],
  Pagination: [paper('<nav class="crumb-pages"></nav>', ' snug'), (b, on) => b.api.go(on ? 2 : 1)],
  Popover: [P({ title: 'Share this file', description: 'They get an email with a link.', content: T({ label: 'Email', value: 'ana@harbour.com' }) + S({ label: 'Role', list: ['Viewer', 'Approver'], value: 'Viewer' }) + G({ label: 'Rules', hide: true, list: ['Let them download it'], on: ['Let them download it'] }), actions: button('Cancel', { variant: 'ghost' }) + button('Share', { variant: 'primary' }) }), (b, on) => on && arrive($(b, '.crumb-popover'), { transform: 'translateY(-8px) scale(.94)' })],
  Progress: [paper(PR({ label: 'Logo final.pdf', at: .375, value: '3 of 8 MB' }) + PR({ label: 'Packaging.pdf', at: .7, value: '7 of 10 MB' }) + PR({ label: 'Guidelines.pdf', at: 1, value: 'Done' })), (b, on) => move($(b, '.crumb-progress'), on ? .875 : .375, on ? '7 of 8 MB' : '3 of 8 MB')],
  Radio: [paper(R({ label: 'Role', list: [['Viewer', 'Opens the files'], ['Commenter', 'Also writes feedback'], ['Approver', 'Also approves files'], ['Editor', 'Also changes files'], ['Owner', 'Also invites people']], on: 0 })), (b, on) => tick(b, on ? 2 : 0, true)],
  'Segmented control': [paper(SG({ label: 'View', list: ['List', 'Board'], content: 'both', full: true }) + SG({ label: 'Period', list: ['Day', 'Week', 'Month'], on: 1, full: true })), (b, on) => tick(b, on ? 1 : 0, true)],
  Select: [paper(S({ label: 'Role', list: ['Viewer', 'Approver'], value: 'Viewer', description: 'You can change this later' })), (b, on) => { const n = $(b, 'select'); look(n.closest('.crumb-field'), on, 'focus'); n.value = [...n.options][on ? 1 : 0].value; }],
  'Side navigation': [paper(SN([['Work', [['Projects', '/', 8], ['Feedback', '/', 3], ['Clients'], ['Invoices', '/', 2]]], ['You', [['Calendar'], ['Settings']]]], { on: 'Projects', icons: true, toggle: true, label: 'Picture' }), ' tile-nav'), (b, on) => { const l = b.querySelectorAll('.crumb-nav-link'); l.forEach((x, i) => i === (on ? 2 : 0) ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')); b.shape(l[on ? 2 : 0]); }],
  Skeleton: [paper(SK.list(2)), (b, on) => { b.firstElementChild.innerHTML = on ? people : SK.list(2); arrive(b.firstElementChild.firstElementChild, {}, 240); }],
  Slider: [paper(L({ label: 'Image quality', value: 40, suffix: '%' }) + L({ label: 'Corner size', value: 12, max: 24, suffix: ' px' })), (b, on) => b.slider.set(on ? 80 : 40)],
  Spinner: [`<div class="tile-stack">${spinner}<span class="tile-wait">Loading feedback</span></div>`, (b, on) => { const n = $(b, '.crumb-spinner'); if (on) n.dataset.state = 'done'; else delete n.dataset.state; $(b, '.tile-wait').textContent = on ? 'Loaded' : 'Loading feedback'; }],
  Switch: [paper(WG({ label: 'Emails', hide: true, list: [['Comments', '', true], ['Downloads', '', false], ['Weekly summary', '', true]] })), (b, on) => tick(b, 1, on)],
  Table: [paper(TB({ rows: 6, ticks: [0] })), (b, on) => { const r = [...b.querySelectorAll('tbody tr')], set = (i, v) => () => { r[i].setAttribute('aria-selected', v); $(r[i], 'input').checked = v; }; if (on) later(b, [0, set(1, true)], [200, set(2, true)], [200, set(3, true)]); else { later(b); for (const i of [1, 2, 3]) set(i, false)(); } }],
  Tabs: [paper(TA({ list: [['Files', 8], ['Feedback', 12], ['Invoices', 2], ['Notes']], counts: true, icons: true, panels: PANELS() })), (b, on) => { turn(b, on ? 1 : 0); b.querySelectorAll('.crumb-tab-panel').forEach((n, i) => { n.hidden = i !== +on; }); }],
  'Text area': [paper(A({ label: 'Your feedback', value: REVIEW, rows: 17 })), typing('textarea', REVIEW, REVIEW + ' Everything else is ready to send.')],
  'Text field': [paper(T({ label: 'Client’s email', value: 'mia@harbour.com', description: 'For feedback and invoices' })), typing('input', 'mia@harbour.com', 'mia@harbour.com')],
  Toast: [TO({ title: 'File deleted', description: 'It’s in the bin for 30 days', action: 'Undo' }), (b, on) => on && arrive($(b, '.crumb-toast'), { transform: 'translateY(48px)' })],
  Tooltip: [`<div class="held">${TT('Copy link', shortcutKeys('Mod+L'))}<div class="set">${[I.edit, LINK, I.copy].map(i => button(i, { extra: 'data-icon-only' })).join('')}</div></div>`, (b, on) => { look(b.querySelectorAll('.crumb-button')[1], on); if (on) arrive($(b, '.crumb-tooltip'), { transform: 'translateY(8px) scale(.9)' }, 240); }],
};

/** The same components as rows: a name and what it's for. The words come from the kit's own list of pages */
export function componentList(names, slug) {
  const list = el('ul', 'home-list', names.map(n => `<li><a href="/${slug(n)}"><strong>${n}</strong><span></span></a></li>`).join(''));
  fetch('/llms.txt').then(r => r.ok ? r.text() : '').then(text => { for (const [, page, words] of text.matchAll(/^- \[.+?\]\(\S*?([\w-]+)\.md\): (.+)$/gm)) { const at = list.querySelector(`a[href="/${page}"] > span`); if (at) at.textContent = words.replaceAll("'", '’').split(/(?<=\.) /)[0]; } }).catch(() => {});
  return list;
}
const tile = (name, href, picture, words = '') => el('article', 'crumb-card home-tile', `<div class="crumb-card-media home-picture" inert>${picture}</div><div class="crumb-card-words"><h3 class="crumb-card-title"><a class="crumb-card-link" href="${href}">${name}</a></h3>${words ? `<p class="crumb-card-text">${words}</p>` : ''}</div>`);
/** Runs a picture while its tile is pointed at or has the focus. A phone can't point, so there it runs once, when the tile is on the screen */
function live(t, act) {
  const p = t.firstChild; let over = false, focus = false, on = false; const set = () => { if ((over || focus) !== on) { on = !on; p.toggleAttribute('data-over', on); act?.(p, on); } };
  t.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; set(); } }); t.addEventListener('pointerleave', () => { over = false; set(); });
  t.addEventListener('focusin', e => { focus = e.target.matches(':focus-visible'); set(); }); t.addEventListener('focusout', () => { focus = false; set(); });
  if (matchMedia('(hover:none)').matches) { const watch = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; watch.disconnect(); over = true; set(); setTimeout(() => { over = false; set(); }, 2400 * slow()); }, { threshold: 1, rootMargin: '-15% 0px' }); watch.observe(t); }
}
/** One tile for each component. `slug` makes an address from a name */
export const componentTiles = (names, slug) => names.map(name => {
  const [html, act, size] = PICTURES[name], t = tile(name, '/' + slug(name), html), p = t.firstChild; t.dataset.tile = slug(name); if (size) p.style.setProperty('--zoom', size);
  if (name === 'Pagination') p.api = pagination(p.querySelector('.crumb-pages'), { page: 1, pageCount: 3 });
  if (name === 'Slider') [p.slider] = [...p.querySelectorAll('.crumb-slider')].map(n => slider(n));
  if (name === 'Side navigation') { p.shape = l => { const m = p.querySelector('.crumb-nav-mark'); m.style.setProperty('--y', `${l.closest('li').offsetTop + (l.closest('li').offsetParent === m.offsetParent ? 0 : l.closest('ul').offsetTop)}px`); m.dataset.on = ''; }; requestAnimationFrame(() => p.shape(p.querySelector('.crumb-nav-link'))); }
  if (name === 'Table') p.querySelector('thead input').indeterminate = true;   // some rows are selected, not all. Only a script can set it
  if (name === 'Tabs') requestAnimationFrame(() => underline(p.querySelector('.crumb-tabs-row'), true));
  live(t, act);
  return t;
});

// ——— The guides ———
const TOKENS = ['ink', 'blue', 'surface', 'muted'], ASK = 'Add a dialog that asks before a file is deleted';
const code = (tag, rest) => `<span class="t-tag">&lt;${tag}</span>${rest}`;
const GUIDES = {
  installation: ['How to add the kit to a project', `<div class="guide-paper"><pre class="guide-code"><span><span class="t-dim">$</span><span><span class="t-key">npm</span> install <span class="t-str" data-write>crumbui</span></span><b></b></span><span><span><span class="t-key">import</span> <span class="t-str">"crumbui/tokens.css"</span></span></span><span><span><span class="t-key">import</span> { Button } <span class="t-key">from</span> <span class="t-str">"crumbui"</span></span></span></pre></div>`],
  tokens: ['Every colour, space and time, as a CSS variable', `<div class="guide-paper guide-tokens"><ul>${TOKENS.map(n => `<li><i style="background:var(--crumb-color-${n})"></i><span>--crumb-color-${n}</span></li>`).join('')}</ul></div>`],
  accessibility: ['What the kit does, and what’s left for you', `<div class="guide-paper guide-keys"><div class="set">${button('Approve', { variant: 'primary', look: 'focus' })}${button('Decline')}</div><span>${TAB}</span></div>`],
  'ai-agents': ['How to give an agent the kit’s rules and code', `<div class="guide-paper guide-chat"><p>${ASK}</p><pre>${code('Dialog', ' <span class="t-attr">title</span>=<span class="t-str">"Delete the file?"</span><span class="t-tag">&gt;</span>')}\n  This can’t be undone.\n<span class="t-tag">&lt;/Dialog&gt;</span></pre></div>`],
};
const write = (b, n, words, ms, after) => { n.style.minHeight = `${n.offsetHeight}px`; n.textContent = ''; later(b, ...[...words].map((_, i) => [ms, () => { n.textContent = words.slice(0, i + 1); }]), [200, after]); };
const GUIDE_DOES = {
  installation: (b, on) => { const n = $(b, '[data-write]'); if (on) write(b, n, 'crumbui', 70, () => {}); else { later(b); n.textContent = 'crumbui'; } },
  // The same names, with the colours of the other theme
  tokens: (b, on) => { const p = $(b, '.guide-paper'), dark = document.documentElement.dataset.theme === 'dark'; if (on) p.dataset.theme = dark ? 'light' : 'dark'; else delete p.dataset.theme; },
  accessibility: (b, on) => { const n = [...b.querySelectorAll('.crumb-button')], at = i => () => n.forEach((x, k) => look(x, k === i, 'focus')); if (on) later(b, [0, at(1)]); else { later(b); at(0)(); } },
  'ai-agents': (b, on) => { const n = $(b, 'p'), answer = $(b, 'pre'); if (on) { answer.style.opacity = 0; write(b, n, ASK, 24, () => { answer.style.opacity = ''; arrive(answer, {}, 320); }); } else { later(b); n.textContent = ASK; answer.style.opacity = ''; } },
};
/** One tile for each page under Getting started */
export const guideTiles = guides => guides.map(g => {
  const t = tile(g.title, '/' + g.slug, GUIDES[g.slug][1], GUIDES[g.slug][0]);
  live(t, GUIDE_DOES[g.slug]); return t;
});
