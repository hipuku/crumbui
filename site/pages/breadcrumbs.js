import { el, chip, propControls, fourWays, imports, sheets, tag, rest, press, again, tab, enter, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { menu } from '../../src/menu/menu-list.js';
import { M, OM } from './menu.js';
import { TA } from './tabs.js';
import { underline } from '../../src/tabs/tab-row.js';
import { SN } from './side-navigation.js';
import { place } from '../../src/side-navigation/nav.js';

const NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6.500 4.500 3.500 3.500-3.500 3.500"/></svg>', BACK = '<svg class="crumb-breadcrumb-back" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
/** Breadcrumbs. `max` puts the middle ones in a menu. The page above this one is still drawn then, for phones */
export const BC = (list, { max = 9, look } = {}) => {
  const last = list.length - 1, away = list.length > max ? list.slice(1, list.length - (max - 2)) : [], more = () => `<li class="crumb-breadcrumb">${M({ list: away.map(a => ({ t: a })), size: 'small', dots: true, label: 'Pages in between' }).replace('crumb-menu" data-size="small"', 'crumb-menu"')}${NEXT}</li>`;
  return `<nav class="crumb-breadcrumbs" aria-label="Breadcrumbs"><ol class="crumb-breadcrumbs-list">${list.map((t, i) => (t === away[0] ? more() : '') + (away.includes(t) && i !== last - 1 ? '' : `<li class="crumb-breadcrumb"${i === last - 1 ? ' data-parent' : ''}${away.includes(t) ? ' data-away' : ''}>${i === last - 1 ? BACK : ''}${i === last ? `<span class="crumb-breadcrumb-here" aria-current="page">${t}</span>` : `<a class="crumb-breadcrumb-link" href="#/breadcrumbs"${look?.[0] === i ? ` data-look="${look[1]}"` : ''}>${t}</a>${NEXT}`}</li>`)).join('')}</ol></nav>`;
};

export default function () {
  // The example at the top. It starts on the defaults
  const set = { items: '3', max: '4' }, stage = el('div', 'trail-stage crumb-card'); stage.dataset.padding = 'wide'; let stop;
  const ALL = ['Projects', 'Harbour Swim Club', 'Brand', 'Logos', 'Final', 'Print', 'Uniforms', 'Caps', 'Navy', 'Front'], LAST = 'Logo final', n = () => Math.min(ALL.length + 1, Math.max(2, Math.round(parseFloat(set.items)) || 3)), l = () => [...ALL.slice(0, n() - 1), LAST], max = () => Math.max(3, Math.round(parseFloat(set.max)) || 4);
  const page = list => `<h3 class="trail-title">${list[list.length - 1]}</h3><div class="lines"><div class="bar" style="width:72%"></div><div class="bar" style="width:48%"></div></div>`;
  const draw = () => { stop?.(); stage.innerHTML = BC(l(), { max: max() }) + page(l()); const b = stage.querySelector('.crumb-button'); stop = b ? menu(b, b.nextElementSibling).stop : null; stage.querySelectorAll('.crumb-breadcrumb-link').forEach(a => { a.onclick = e => e.preventDefault(); }); };
  const controls = propControls(set, k => { if (k === 'max' && n() <= max()) controls.put('items', String(Math.min(ALL.length + 1, max() + 1))); draw(); add.draw(); }, [['items', Number, '3', '3', [2, ALL.length + 1]], ['max', Number, '4', '4', [3, ALL.length + 1]]], { items: 'Any number. Up to 11 here', max: '3 or more' });
  const adr = i => '/' + ALL.slice(0, i + 1).map(t => t.split(' ')[0].toLowerCase()).join('/');
  const react = () => imports('Breadcrumbs') + tag('Breadcrumbs', [`items={[\n${l().map((t, i) => `    { label: "${t}"${i < l().length - 1 ? `, href: "${adr(i)}"` : ''} },`).join('\n')}\n  ]}`, max() !== 4 && `max={${max()}}`]);
  const html = () => {
    const list = l(), last = list.length - 1, away = list.length > max() ? list.slice(1, list.length - (max() - 2)) : [];
    return sheets(...(away.length ? ['button', 'select', 'menu'] : []), 'breadcrumbs') + `<nav class="crumb-breadcrumbs" aria-label="Breadcrumbs">\n  <ol class="crumb-breadcrumbs-list">\n${list.flatMap((t, i) => [t === away[0] && '    <li class="crumb-breadcrumb">\n      <!-- a Menu with the pages in between -->\n      <!-- the arrow -->\n    </li>', i === last ? `    <li class="crumb-breadcrumb">\n      <span class="crumb-breadcrumb-here" aria-current="page">${t}</span>\n    </li>` : (!away.includes(t) || i === last - 1) && `    <li class="crumb-breadcrumb"${i === last - 1 ? ' data-parent' : ''}${away.includes(t) ? ' data-away' : ''}>\n${i === last - 1 ? '      <!-- the arrow back, for phones -->\n' : ''}      <a class="crumb-breadcrumb-link" href="${adr(i)}">${t}</a>\n      <!-- the arrow -->\n    </li>`]).filter(Boolean).join('\n')}\n  </ol>\n</nav>`;
  };
  const add = fourWays('breadcrumbs', react, html, 'No script, unless the middle ones are in a menu.', 'Includes the usage rules, such as when one link back is enough.');
  draw();

  // Usage: this kit's own misuses
  const W = (html, below = '') => `<div class="fill-w"><div class="crumb-card">${html}${below}</div></div>`, keep = (list, o) => `<div class="trail-keep">${BC(list, o)}</div>`, name = t => `<h3 class="trail-title">${t}</h3>`, S3 = ['Projects', 'Harbour', 'Logo final'], S5 = ['Work', 'Harbour', 'Brand', 'Logos', 'Logo final'], LONG = ['Projects', 'Harbour Swim Club', 'Guidelines'];
  const usage = [
    [W(keep(S3), name('Logo final')), 'Names', 'Use the same words as the title of each page.', 'Don’t shorten long names yourself. They’re cut short only when there’s no room.'],
    [W(keep(S3)), 'This page', `Put this page last, without ${chip('href')}.`, 'Don’t leave it out. The last one is always shown as the page you’re on.'],
    [W(keep(S3)), 'Levels', 'Pass every page above this one, from the top.', 'Don’t leave one out. There’d be no way back to it.'],
    [W(keep(S5, { max: 4 })), 'The middle ones', `Pass all of them. After ${chip('max')}, the middle ones go into a menu.`, 'Don’t add “…” as a page of its own.'],
    [W(keep(S3), name('Logo final')), 'Place', 'Put it above the title, starting at the same edge.', 'Don’t put it in Side navigation, or under the title.'],
    [W(keep(['Projects', 'Harbour'])), 'Steps', 'Use it for pages that are inside other pages.', 'Don’t use it for the steps of a form. It can’t show the ones still to come.'],
  ];
  const similar = similarTiles('Breadcrumbs', [
    [W(keep(S3)), 'Breadcrumbs', '', 'Where this page is, when pages are inside other pages'],
    [`<div class="nav-tile crumb-card">${SN([['', [['Projects'], ['Clients'], ['Invoices']]]], { on: 'Projects', icons: true })}</div>`, 'Side navigation', '', 'The main parts of the whole product'],
    [W(TA({ list: ['Files', 'Feedback', 'Invoices'] })), 'Tabs', '', 'The parts of one page, side by side'],
    [`<div class="mock"><a class="crumb-link" data-muted href="#/link">Back to projects</a></div>`, 'Link', 'muted', 'Only one level up'],
  ]);
  const T = (list, o) => el('div', '', W(keep(list, o))).firstChild;
  const states = stateTiles(['one'], [
    ['Default', 'The current page is darker and isn’t a link', [], () => T(S3)], ['Hover', 'The pointer is over a link', [], () => T(S3, { look: [1, 'hover'] })],
    ['Focus', 'Keyboard focus', [], () => T(S3, { look: [1, 'focus'] })], ['Truncated', 'The name doesn’t fit', [], () => T(LONG)],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const crumbs = d => d.querySelector('.crumb-card'), up = ['Projects', 'Harbour'], at = (list, title) => W(keep(list), name(title)).replace(/^<div class="fill-w">|<\/div>$/g, '');
  const between = el('div', 'fill-w trail-open', W(keep(S5, { max: 4 })).replace(/^<div class="fill-w">|<\/div>$/g, '') + OM([{ t: 'Harbour' }, { t: 'Brand' }])), pop = between.querySelector(':scope > .crumb-menu'), dots = between.querySelector('.crumb-button'), show = on => { pop.toggleAttribute('data-open', on); dots.setAttribute('aria-expanded', on); }; show(true);
  const less = T(LONG), phone = el('div', 'fill-w', W(`<div class="back-only">${BC(S3)}</div>`, name('Logo final')).replace(/^<div class="fill-w">|<\/div>$/g, ''));
  const behaviour = behaviourTiles([
    ['Following a link', 'That page opens and becomes the last item.', el('div', 'fill-w', at(up, 'Harbour')), again(at(S3, 'Logo final'), async d => { await rest(900); const a = d.querySelectorAll('.crumb-breadcrumb-link')[1]; a.dataset.look = 'hover'; await rest(600); d.innerHTML = at(up, 'Harbour'); await rest(500); }), 'mid-tall'],
    ['Opening the menu', 'Items over <code class="chip">max</code> are in a Menu, in the same order.', between, async () => { show(false); await rest(900); await press(dots); show(true); await rest(600); }, 'mid-tall'],
    ['Less space', 'Names are truncated with “…”. The current page is truncated the least.', less, async d => { crumbs(d).style.width = '288px'; await rest(700); crumbs(d).animate([{ width: '288px' }, { width: '240px' }], { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 800, easing: 'ease-in-out' }); crumbs(d).style.width = '240px'; await rest(1200); }, 'mid-tall'],
    ['Under 340 wide', 'Only a link back to the parent page shows.', phone, async d => { const c = d.querySelector('.back-only'); c.className = 'trail-keep'; await rest(1200); c.className = 'back-only'; await rest(700); }, 'mid-tall'],
  ]);
  crumbs(less).style.cssText = 'box-sizing:border-box;margin-inline:auto;width:240px';

  // The menu, the underline and the pale shape are measured, so they wait until the page is showing
  requestAnimationFrame(() => { const a = dots.getBoundingClientRect(), b = between.getBoundingClientRect(); pop.style.left = `${a.left - b.left}px`; pop.style.top = `${a.bottom - b.top + 4}px`; similar.querySelectorAll('.crumb-tabs-row').forEach(r => underline(r, true)); similar.querySelectorAll('.crumb-nav').forEach(n => place(n, true)); });
  return pageOf({
    top: { title: 'Breadcrumbs', lead: 'Where this page is, and the way back up.', md: 'breadcrumbs.md', stage, controls },
    add, usage,
    similar: ['Choose by where the links go.', similar],
    states: ['No prop sets these.', states],
    behaviour,
    access: [
      [tab, 'Moves between links'], [enter, 'Opens the page or the menu'], ['Screen readers', 'Read a list named “Breadcrumbs”. The last item is read as the current page'],
      ['Touch', 'Links are 44 high on phones'], ['Arrows', 'Hidden from screen readers'],
    ],
    props: {
      Breadcrumbs: [
        ['items', 'BreadcrumbItem[]', 'Required', 'Pages from the top level to the current one'],
        ['max', 'number', '4', 'Most items shown, including the menu. Minimum 3'],
        ['linkAs', 'ElementType', null, 'Your router’s link component'],
        ['labels', '{ label, more }', 'English', 'Overrides the screen reader labels, for translation'],
      ],
      BreadcrumbItem: [
        ['label', 'string', 'Required', 'Visible label. The name of the page'],
        ['href', 'string', null, 'URL. Required for every item except the last'],
      ],
    },
  });
}
