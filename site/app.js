// Side navigation, the top bar, and showing one page at a time
import { $, el } from './site.js';
import { toast } from '../src/toast/toast.js';
import { search } from './search.js';
import { reduce, system } from './calm.js';
import { logo } from './logo.js';
import { modal } from '../src/dialog/modal.js';
import Button from './pages/button.js';
import Link from './pages/link.js';
import Spinner from './pages/spinner.js';
import TextField from './pages/text-field.js';
import TextArea from './pages/text-area.js';
import Select from './pages/select.js';
import Combobox from './pages/combobox.js';
import Checkbox from './pages/checkbox.js';
import Radio from './pages/radio.js';
import Switch from './pages/switch.js';
import Slider from './pages/slider.js';
import SegmentedControl from './pages/segmented-control.js';
import Menu from './pages/menu.js';
import Popover from './pages/popover.js';
import Tooltip from './pages/tooltip.js';
import Dialog from './pages/dialog.js';
import Drawer from './pages/drawer.js';
import Badge from './pages/badge.js';
import Avatar from './pages/avatar.js';
import Card from './pages/card.js';
import Divider from './pages/divider.js';
import Table from './pages/table.js';
import Accordion from './pages/accordion.js';
import Callout from './pages/callout.js';
import Toast from './pages/toast.js';
import Progress from './pages/progress.js';
import Skeleton from './pages/skeleton.js';
import Tabs from './pages/tabs.js';
import Breadcrumbs from './pages/breadcrumbs.js';
import Pagination from './pages/pagination.js';
import SideNavigation, { links as navLinks } from './pages/side-navigation.js';
import { sideNavigation } from '../src/side-navigation/nav.js';
import { tooltip } from '../src/tooltip/tip.js';
import { guides, changelog, guidePage } from './guide.js';
import { home } from './home.js';
import { version } from '../package.json';
const pages = { button: Button, link: Link, spinner: Spinner, 'text-field': TextField, 'text-area': TextArea, select: Select, combobox: Combobox, checkbox: Checkbox, radio: Radio, switch: Switch, slider: Slider, 'segmented-control': SegmentedControl, menu: Menu, popover: Popover, tooltip: Tooltip, dialog: Dialog, drawer: Drawer, badge: Badge, avatar: Avatar, card: Card, divider: Divider, table: Table, accordion: Accordion, callout: Callout, toast: Toast, progress: Progress, skeleton: Skeleton, tabs: Tabs, breadcrumbs: Breadcrumbs, pagination: Pagination, 'side-navigation': SideNavigation }, root = document.documentElement;
// What's always on the page comes first, then what opens over it, then what the app says back.
// Inside a group, they're in alphabetical order
const groups = {
  Actions: ['Button', 'Link'],
  Forms: ['Checkbox', 'Combobox', 'Radio', 'Segmented control', 'Select', 'Slider', 'Switch', 'Text area', 'Text field'],
  Content: ['Accordion', 'Avatar', 'Badge', 'Card', 'Divider', 'Table'],
  Navigation: ['Breadcrumbs', 'Pagination', 'Side navigation', 'Tabs'],
  Overlays: ['Dialog', 'Drawer', 'Menu', 'Popover', 'Tooltip'],
  Feedback: ['Callout', 'Progress', 'Skeleton', 'Spinner', 'Toast'],
};
const slug = n => n.toLowerCase().replace(/ /g, '-');
// The guides come first, in the order they're read, then the Changelog
const start = [...guides, changelog];
for (const g of start) pages[g.slug] = () => guidePage(g);
pages.home = () => home(groups, slug);
const nav = $('#nav');
// The list on the left is the kit's own Side navigation
const all = () => navLinks(Object.entries({ 'Getting started': start.map(g => g.title), ...groups }).map(([g, l]) => [g, l.map(n => [n, '/' + slug(n)])]));
nav.innerHTML = all();
const links = [...nav.querySelectorAll('a')], side = sideNavigation(nav);
// On a phone, the same list opens in a Drawer
const drawer = el('dialog', 'crumb-dialog crumb-drawer pages', `<div class="crumb-dialog-form"><div class="crumb-dialog-head"><h2 class="crumb-dialog-title">Pages</h2></div><div class="crumb-dialog-content"><nav class="crumb-nav" aria-label="All pages">${all()}</nav></div></div><button type="button" class="crumb-button crumb-dialog-close" data-variant="ghost" data-size="small" data-icon-only data-close aria-label="Close"><span class="crumb-button-label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg></span></button>`);
drawer.dataset.side = 'left'; document.body.append(drawer);
const list = drawer.querySelector('nav'), small = sideNavigation(list), opened = modal(drawer, { button: $('#pages') });
$('#pages').addEventListener('click', () => { small.place(true); list.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); });
list.addEventListener('click', e => { if (e.target.closest('a')) opened.set(false); });
matchMedia('(max-width:760px)').addEventListener('change', e => { if (!e.matches) opened.set(false); });
let here = null;

// On this page: a line beside the links, with a darker part that moves to the section being read
let sections = [], picked = '';
function contents(parts, key) {
  const toc = $('#toc'); sections = parts; picked = ''; toc.hidden = !parts.length; if (!parts.length) return toc.replaceChildren();
  toc.innerHTML = `<h2>On this page</h2><div class="toc-links"><span class="toc-mark" aria-hidden="true"></span>${parts.map(s => `<a href="/${key}#${s.id}">${s.querySelector('h2').textContent}</a>`).join('')}</div>`;
  spot(true);
}
function spot(jump) {
  if (!sections.length) return;
  // The last one whose top has passed the upper part of the window. At the end of the page, the last one. One that was just pressed stays, even if the page can't scroll far enough
  const line = innerHeight * .3, end = innerHeight + scrollY >= root.scrollHeight - 2 && scrollY > 0;
  const on = sections.find(s => s.id === picked) || (end ? sections.at(-1) : sections.filter(s => s.getBoundingClientRect().top <= line).at(-1) || sections[0]);
  const links = [...$('#toc').querySelectorAll('.toc-links a')], a = links[sections.indexOf(on)], mark = $('.toc-mark'); if (!a || a.hasAttribute('aria-current') && !jump) return;
  links.forEach(l => l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  mark.toggleAttribute('data-jump', !!jump); mark.style.setProperty('--y', a.offsetTop + 'px'); mark.style.setProperty('--h', a.offsetHeight + 'px'); mark.offsetWidth; mark.removeAttribute('data-jump');
}
// The top bar stays on the screen, and gets a shadow once something is under it
const under = () => $('.top').toggleAttribute('data-under', scrollY > 4);
addEventListener('scroll', () => { under(); spot(); }, { passive: true });
// The side navigation fades where there's more to scroll to
const edges = () => { nav.toggleAttribute('data-above', nav.scrollTop > 1); nav.toggleAttribute('data-below', nav.scrollHeight - nav.clientHeight - nav.scrollTop > 1); };
nav.addEventListener('scroll', edges, { passive: true });
for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { picked = ''; }, { passive: true });

// Addresses look like /link, or /link#states for one section. The homepage is /
let shown = null, hold; const at = () => location.pathname + location.hash, named = path => path.replace(/^\/|\/$|\.html$/g, '').replace(/^(index)?$/, 'home');
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Going back returns to where you were on that page. The place is kept with the address
history.scrollRestoration = 'manual'; let later, back = history.state?.y;
const keep = () => { clearTimeout(later); if (at() === shown) history.replaceState({ y: Math.round(scrollY) }, ''); };
addEventListener('scroll', () => { clearTimeout(later); later = setTimeout(keep, 200); }, { passive: true });
addEventListener('click', keep, true); addEventListener('popstate', e => { back = e.state?.y; });
// Fonts and examples load after the page shows, and move what's under them. Until someone scrolls, it stays at the right place
let moved = false; for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { moved = true; }, { passive: true, capture: true });
function stay(put) {
  hold?.disconnect(); moved = false; let y = 0; const again = () => { put(); y = scrollY; }, mine = hold = new ResizeObserver(() => { if (moved) mine.disconnect(); else again(); });
  // An example that opens as it loads can send the page back up to it, in one jump
  const jumped = () => { const far = Math.abs(scrollY - y) > 400; y = scrollY; if (far && !moved && hold === mine) again(); };
  again(); mine.observe($('main')); addEventListener('scroll', jumped); setTimeout(() => { mine.disconnect(); removeEventListener('scroll', jumped); }, 4000);
}
// At the end of every page
const EMAIL = 'hello@hipuku.dev', REPO = $('#github').href, away = (href, text) => `<a class="crumb-link" data-variant="inline" href="${href}"><span class="crumb-link-label">${text}</span></a>`, footer = () => el('footer', 'foot-note', `<p>Crumb UI, MIT licence</p><p>Questions or feedback? Email ${away(`mailto:${EMAIL}`, EMAIL)}, or open an issue on ${away(REPO, 'GitHub')}</p>`);
function show() {
  // The homepage has no side navigation
  const id = named(location.pathname), part = location.hash.slice(1), key = pages[id] && id;
  const a = links.find(l => l.pathname === '/' + id), main = $('main'); root.toggleAttribute('data-home', key === 'home');
  // Every page is made again on each visit, so it always starts on its defaults
  const same = key && key === here, moves = same && !calm() ? 'smooth' : 'auto', y = back; shown = at(); back = undefined; clearTimeout(later);
  if (!same) {
    const was = here; here = key; side.go(a); small.go([...list.querySelectorAll('a')].find(l => l.pathname === a?.pathname));
    const parts = key ? pages[key]() : [el('div', 'empty', `<h1>Page not found</h1><p class="lead">There’s no page at this address.</p><a class="crumb-link" data-variant="standalone" href="/"><span class="crumb-link-label">Go to the homepage</span></a>`)];
    // The link in the top bar for this page. Every component's page is under Components
    for (const l of document.querySelectorAll('.top-links a')) { if (l.pathname === '/' + key || l.hash === '#components' && Object.values(groups).flat().some(n => slug(n) === key)) l.setAttribute('aria-current', l.pathname === '/' + key ? 'page' : 'true'); else l.removeAttribute('aria-current'); }
    main.dataset.page = key || ''; main.replaceChildren(...parts, footer()); dispatchEvent(new Event('pagechange')); document.title = key === 'home' ? 'Crumb UI' : `${a ? a.textContent : 'Page not found'}, Crumb UI`;
    contents(key === 'home' ? [] : parts.filter(s => s.id), key);
    // The side navigation is longer than most windows, so it scrolls to the page that's open
    const box = nav.getBoundingClientRect(), r = a?.getBoundingClientRect(); if (r) if (r.top < box.top + 32 || r.bottom > box.bottom - 32) nav.scrollTop += r.top - box.top - box.height / 2; edges();
    if (was !== null) { scrollTo(0, 0); main.dataset.in = ''; main.onanimationend = e => { if (e.target === main) delete main.dataset.in; }; }
  }
  // On the same page it scrolls there. A new page starts at the right place
  const section = part && document.getElementById(part);
  if (y !== undefined) { stay(() => scrollTo(0, y)); spot(); }
  else if (section) { picked = part; if (same) section.scrollIntoView({ behavior: moves }); else stay(() => section.scrollIntoView()); spot(); } else if (same) scrollTo({ top: 0, behavior: moves });
}
addEventListener('popstate', () => { if (at() !== shown) show(); });
// A link to another page changes the page without loading the website again. Pressing the same section again goes back to it, though the address stays the same
const go = to => { if (to !== at()) history.pushState(null, '', to); show(); };
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || !pages[named(a.pathname)]) return;
  e.preventDefault(); go(a.pathname + a.hash);
});
// Moves focus without touching the address, which says which page this is
$('.skip').onclick = e => { e.preventDefault(); $('main').focus(); };
addEventListener('resize', () => { edges(); side.place(true); spot(true); });
// Says what changed. The newest replaces the one before it
toast.settings({ position: 'top' }); let last;
const told = (title, description) => { last?.close(); last = toast(title, { description }); };
const toggle = (id, on) => $(id).onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); on(v); };
toggle('#dark', v => { root.dataset.theme = v ? 'dark' : 'light'; try { localStorage.setItem('theme', root.dataset.theme); } catch {} told(v ? 'Dark mode on' : 'Light mode on'); });
toggle('#slow', v => { root.style.setProperty('--crumb-slow', v ? 5 : 1); told(v ? 'Slow motion on' : 'Slow motion off', v ? 'Everything moves 5 times slower.' : undefined); });
toggle('#calm', v => { calmer(v); told(v ? 'Reduced motion on' : 'Reduced motion off', v ? 'Most movement becomes a fade, or stops.' : undefined); });
// They start on the computer's own settings, and follow them until the button is used. The examples in small screens read `data-calm`
let own = false; const calmer = (v, byHand = true) => { own ||= byHand; root.dataset.calm = v; reduce(window, v); $('#calm').setAttribute('aria-pressed', v); };
if (system.matches) calmer(true, false); system.addEventListener('change', e => { if (!own) calmer(e.matches, false); });
$('#dark').setAttribute('aria-pressed', root.dataset.theme === 'dark');
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', e => { try { if (localStorage.getItem('theme')) return; } catch {} root.dataset.theme = e.matches ? 'dark' : 'light'; $('#dark').setAttribute('aria-pressed', e.matches); });
logo($('#logo')); $('#version').textContent = version;
for (const b of [$('#find'), $('#github'), $('#slow'), $('#calm'), $('#dark')]) tooltip(b, b.nextElementSibling);
// Choosing one opens its page, and moves the focus to it. A prop or a Behaviour tile also shows which one it is
search($('#find'), groups, start, slug, ({ name, part, find }) => {
  go('/' + slug(name) + (part ? '#' + part : ''));
  const found = find && [...document.querySelectorAll(`#${part} :is(tbody tr, .tile)`)].find(x => [...x.querySelectorAll('.chip, th, h3, td')].some(n => n.textContent.trim() === find));
  if (found) { found.scrollIntoView({ block: 'center' }); found.dataset.found = ''; found.onanimationend = e => { if (e.target === found) delete found.dataset.found; }; }
  setTimeout(() => $('main').focus({ preventScroll: true }), 300);
});
show();
document.fonts.ready.then(() => { side.place(true); spot(true); });
