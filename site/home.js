// The homepage: what the kit is, a screen made with it, a tile for every guide, the features, then a tile for every component
import { el } from './site.js';
import { headline } from './headline.js';
import { demo } from './demo.js';
import { journey } from './journey.js';
import { componentList, componentTiles, guideTiles } from './tiles.js';
import { SG } from './pages/segmented-control.js';
import { guides } from './guide.js';

const open = (words, href, variant) => `<a class="crumb-button" data-size="large"${variant ? ` data-variant="${variant}"` : ''} href="${href}"><span class="crumb-button-label">${words}</span></a>`;
const tiles = (id, title, cls, list) => { const s = el('section', '', `<h2>${title}</h2><div class="${cls}"></div>`); s.id = id; s.lastChild.append(...list); return s; };

// The components as pictures, or as a list. The choice is kept for the next visit
const VIEWS = { Grid: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1.250"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1.250"/><rect x="2.500" y="9" width="4.500" height="4.500" rx="1.250"/><rect x="9" y="9" width="4.500" height="4.500" rx="1.250"/>', List: '<path d="M5.500 4h8M5.500 8h8M5.500 12h8M2.500 4h.01M2.500 8h.01M2.500 12h.01"/>' };
function views(s, rows) {
  let now = 'grid'; try { now = localStorage.getItem('components') === 'list' ? 'list' : 'grid'; } catch {}
  const head = el('div', 'home-head', SG({ label: 'Show the components as', list: Object.keys(VIEWS), on: now === 'list' ? 1 : 0, content: 'icons', icons: VIEWS })), grid = s.lastChild;
  const set = v => { grid.hidden = v === 'list'; rows.hidden = v !== 'list'; };
  head.prepend(s.firstChild); s.prepend(head); s.append(rows); set(now);
  head.addEventListener('change', e => { set(e.target.value); try { localStorage.setItem('components', e.target.value); } catch {} }); return s;
}

/** Tiles rise as they come onto the screen, a row at a time */
function rise(list) {
  const watch = new IntersectionObserver(found => { found.filter(e => e.isIntersecting).forEach((e, i) => { e.target.style.setProperty('--i', i % 4); e.target.dataset.in = ''; watch.unobserve(e.target); }); }, { rootMargin: '0px 0px -5% 0px' });
  list.forEach(t => watch.observe(t));
}

/** `groups` is { Actions: ['Button', …] }, and `slug` makes an address from a name */
export function home(groups, slug) {
  const names = Object.values(groups).flat().sort(), all = componentTiles(names, slug), start = guideTiles(guides);
  const top = el('div', 'hero', `<p class="lead">Light and dark themes, keyboard support, and docs that AI agents can read.</p><div class="row">${open('Get started', '#/installation', 'primary')}${open('See the components', '#/home/components')}</div>`);
  top.prepend(headline());
  const run = el('section', 'hero-run'); run.append(top); demo(run); rise([...start, ...all]);
  return [run, tiles('start', 'Getting started', 'start-tiles', start), journey(), views(tiles('components', 'Components', 'home-tiles masonry', all), componentList(names, slug))];
}
