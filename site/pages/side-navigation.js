import { LISTENED, el, chip, svg, bar, propParts, attr, quote, safe, fourWays, imports, sheets, tag, rest, press, button, tab, enter, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { place, sideNavigation } from '../../src/side-navigation/nav.js';
import { over, playable, shut } from './dialog.js';
import { BC } from './breadcrumbs.js';
import { OM } from './menu.js';
import { DR } from './drawer.js';
import { TA } from './tabs.js';
import { underline } from '../../src/tabs/tab-row.js';

const ICON = {
  Projects: '<path d="M2.500 11.500v-7A1.500 1.500 0 0 1 4 3h2.200l1.500 1.800H12a1.500 1.500 0 0 1 1.500 1.500v5.200A1.500 1.500 0 0 1 12 13H4a1.500 1.500 0 0 1-1.500-1.500z"/>', Feedback: '<path d="M3 4.500A1.500 1.500 0 0 1 4.500 3h7A1.500 1.500 0 0 1 13 4.500v5a1.500 1.500 0 0 1-1.500 1.500H7l-3 2.500V11A1.500 1.500 0 0 1 3 9.500z"/>', Calendar: '<rect x="2.500" y="3.500" width="11" height="10" rx="2"/><path d="M2.500 7h11M5.500 2v2.500M10.500 2v2.500"/>',
  Clients: '<circle cx="8" cy="5.500" r="2.500"/><path d="M3 13.500c.5-2.600 2.500-4 5-4s4.500 1.400 5 4"/>', Invoices: '<path d="M4 2.500h8v11l-2-1.300-2 1.300-2-1.300-2 1.300zM6.500 6h3M6.500 8.500h3"/>', Settings: '<path d="M2.500 5h6M11.500 5h2M2.500 11h2M7.500 11h6"/><circle cx="10" cy="5" r="1.500"/><circle cx="6" cy="11" r="1.500"/>',
};
const BAR = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.500" y="3" width="11" height="10" rx="2"/><path d="M6.500 3v10"/></svg>';
let count = 0;
/** Side navigation. `groups` is [title, [[name, address, count, other words to show]…]] */
export const SN = (groups, { on, icons, toggle, collapsed, look, label = 'Main', id } = {}) => `<nav class="crumb-nav" aria-label="${label}"${id ? ` id="${id}"` : ''}${collapsed ? ' data-collapsed' : ''}>${links(groups, { on, icons, look })}${toggle ? `<button type="button" class="crumb-nav-link crumb-nav-toggle" ${collapsed ? ' aria-label="Expand"' : ''}>${BAR}<span class="crumb-nav-label">Collapse</span></button>` : ''}</nav>`;
/** What's inside it */
export const links = (groups, { on, icons, look } = {}) => '<span class="crumb-nav-mark" aria-hidden="true"></span>' + groups.map(([title, list]) => { const id = 'sn' + count++; return `<div class="crumb-nav-group">${title ? `<h2 class="crumb-nav-title" id="${id}"><span class="crumb-nav-words">${title}</span></h2>` : ''}<ul class="crumb-nav-list"${title ? ` aria-labelledby="${id}"` : ''}>${list.map(([n, href = '#/side-navigation', c, words = n]) => `<li><a class="crumb-nav-link" href="${href}"${n === on ? ' aria-current="page"' : ''}${look?.[0] === n ? ` data-look="${look[1]}"` : ''}>${icons ? svg(ICON[n]) : ''}<span class="crumb-nav-label">${words}</span>${c || c === 0 ? `<span class="crumb-nav-count">${c}</span>` : ''}</a></li>`).join('')}</ul></div>`; }).join('');
const L = (...n) => n.map(x => [].concat(x)).map(([a, c]) => [a, undefined, c]);

export default function () {
  // The example at the top. It starts on the defaults, on the first page
  const set = { 'aria-label': 'Main', current: '/projects', collapsible: false, defaultCollapsed: false }, every = { icon: false }, second = { label: 'Studio' }, third = { label: 'Feedback', count: '4' }, stage = el('div', 'nav-stage'); let live;
  const GROUPS = [['Projects', 'Feedback', 'Calendar'], ['Clients', 'Invoices', 'Settings']], to = n => '/' + n.toLowerCase(), label = () => set['aria-label'].trim() || 'Main', title = () => second.label.trim(), count = () => { const n = Math.round(parseFloat(third.count)); return Number.isFinite(n) ? n : null; }, words = n => n === 'Feedback' ? third.label.trim() || n : n, name = () => GROUPS.flat().find(n => to(n) === set.current);
  const draw = () => {
    live?.stop(); stage.innerHTML = SN(GROUPS.map((g, i) => [i ? safe(title()) : '', g.map(n => [n, undefined, n === 'Feedback' && count(), safe(words(n))])]), { on: name(), icons: every.icon, toggle: set.collapsible, collapsed: set.defaultCollapsed, label: quote(label()) }) + `<div class="nav-page"><p class="trail-title">${name() ? safe(words(name())) : 'Another page'}</p><div class="lines">${[72, 90, 56].map(w => bar(w + '%')).join('')}</div></div>`;
    live = sideNavigation(stage.firstChild);
    // A link would open its page. Here only the title changes
    stage.querySelectorAll('a').forEach((a, i) => { a.onclick = e => { e.preventDefault(); const n = GROUPS.flat()[i]; controls.put('current', to(n)); stage.querySelector('.trail-title').textContent = words(n); live.go(a); add.draw(); }; });
  };
  const controls = propParts([
    { name: 'SideNavigation', set, list: [['aria-label', null, 'Main'], ['collapsible'], ['current', ['', ...GROUPS.flat().map(to)]], ['defaultCollapsed']], hints: { 'aria-label': LISTENED, collapsible: 'Adds the Collapse button', current: 'The href of any link', defaultCollapsed: 'Needs collapsible' } },
    { name: 'SideNavigationLink', note: 'All of them', set: every, list: [['icon']], hints: { icon: 'Required with collapsible' } },
    { name: 'SideNavigationLink', note: 'The second one', set: third, list: [['label', null, 'Feedback'], ['count', Number]] },
    { name: 'SideNavigationGroup', note: 'The second one', set: second, list: [['label', null, null, 'Studio']] },
  ], k => {
    // Only the icons can be left, so there have to be some. Starting that way needs the button that brings the names back
    if (k === 'icon' && !every.icon) { controls.put('collapsible', false); controls.put('defaultCollapsed', false); }
    if (k === 'collapsible' && !set.collapsible) controls.put('defaultCollapsed', false);
    if (k === 'defaultCollapsed' && set.defaultCollapsed) controls.put('collapsible', true); if (set.collapsible) controls.put('icon', true, 1);
    draw(); add.draw();
  });
  const react = () => imports('SideNavigation') + tag('SideNavigation', [attr('aria-label', label()), set.current && `current="${set.current}"`, set.collapsible && 'collapsible', set.defaultCollapsed && 'defaultCollapsed', `groups={[\n${GROUPS.map((g, i) => `    { ${i && title() ? `label: ${JSON.stringify(title())}, ` : ''}links: [\n${g.map(n => `      { label: ${JSON.stringify(words(n))}, href: "${to(n)}"${every.icon ? `, icon: <${n}Icon />` : ''}${n === 'Feedback' && count() !== null ? `, count: ${count()}` : ''} },`).join('\n')}\n    ] },`).join('\n')}\n  ]}`]);
  const html = () => {
    const a = n => `      <li>\n        <a class="crumb-nav-link" href="${to(n)}"${to(n) === set.current ? ' aria-current="page"' : ''}>\n${every.icon ? '          <!-- an icon, 16 wide -->\n' : ''}          <span class="crumb-nav-label">${safe(words(n))}</span>\n${n === 'Feedback' && count() !== null ? `          <span class="crumb-nav-count">${count()}</span>\n` : ''}        </a>\n      </li>\n`;
    return sheets(...(set.collapsible ? ['tooltip'] : []), 'side-navigation') + `<nav class="crumb-nav" aria-label="${quote(label())}"${set.defaultCollapsed ? ' data-collapsed' : ''} id="main-nav">\n  <div class="crumb-nav-group">\n    <ul class="crumb-nav-list">\n${GROUPS[0].slice(0, 2).map(a).join('')}    </ul>\n  </div>\n  <div class="crumb-nav-group">\n${title() ? `    <h2 class="crumb-nav-title" id="second"><span class="crumb-nav-words">${quote(title())}</span></h2>\n` : ''}    <ul class="crumb-nav-list"${title() ? ' aria-labelledby="second"' : ''}>\n${a('Clients')}    </ul>\n  </div>\n${set.collapsible ? `  <button type="button" class="crumb-nav-link crumb-nav-toggle" data-expand="Expand"${set.defaultCollapsed ? ' aria-label="Expand"' : ''}>\n    <!-- an icon, 16 wide -->\n    <span class="crumb-nav-label">Collapse</span>\n  </button>\n` : ''}</nav>\n\n<script type="module">\n  import { sideNavigation } from "../../src/side-navigation/nav.js"\n  sideNavigation(document.querySelector("#main-nav"))\n</script>`;
  };
  const add = fourWays('side-navigation', react, html, 'The script moves the pale shape, and shows the names when only the icons are left.', 'Includes the usage rules, such as when to use Tabs instead.');
  draw();

  // Usage: this kit's own misuses
  const one = [['', L('Projects', 'Feedback', 'Clients')]], counted = [['', L('Projects', ['Feedback', 4], 'Clients')]], two = [['', L('Projects', 'Feedback')], ['Studio', L('Clients', 'Invoices')]];
  const N = (g, o) => el('div', 'nav-tile crumb-card', SN(g, { on: 'Projects', ...o })), h = (...a) => N(...a).outerHTML, drawer = DR({ title: 'Studio', content: SN(counted, { on: 'Projects', icons: true }) }, 'left');
  const usage = [
    [h(one), 'Main parts', 'Use it for the main parts of the whole product.', 'Don’t use it for the parts of one thing, such as a project. Use Tabs.'],
    [h(one, { icons: true }), 'Icons', `Pass ${chip('icon')} to every link if you set ${chip('collapsible')}.`, 'Don’t leave any out. That link would be empty when it’s collapsed.'],
    [h(two), 'Groups', `Put links that belong together in one group, and name it with ${chip('label')}.`, 'Don’t put a Divider between groups. The space is built in.'],
    [h(counted), 'Count', `Use ${chip('count')} for things that need someone, such as unread feedback.`, 'Don’t use it for totals, such as how many projects there are.'],
    [h(one), 'This page', `Pass ${chip('current')} the same address as the link’s ${chip('href')}.`, 'Don’t pass the address of a page further in, such as /projects/logo. No link would be marked.'],
    [over(drawer), 'Phones', `Put it in a Drawer from the left, and close that in ${chip('onNavigate')}.`, 'Don’t leave it beside the page. There’s no room for both.'],
  ];
  const similar = similarTiles('Side navigation', [
    [h(one, { icons: true }), 'Side navigation', '', 'The main parts of the whole product'],
    [`<div class="fill-w"><div class="crumb-card">${TA({ list: ['Files', 'Feedback', 'Invoices'] })}</div></div>`, 'Tabs', '', 'The parts of one thing, such as a project'],
    [`<div class="fill-w"><div class="crumb-card"><div class="trail-keep">${BC(['Projects', 'Harbour', 'Logo final'])}</div></div></div>`, 'Breadcrumbs', '', 'The way back up from a page further in'],
    [`<div class="held">${OM([{ t: 'Rename' }, { t: 'Duplicate' }, { t: 'Move to…' }]).replace('Pages in between', 'Options')}</div>`, 'Menu', '', 'Actions on one thing, not places to go'],
  ]);
  const S = o => N(one, { icons: true, ...o });
  const states = stateTiles(['one'], [
    ['Default', 'The current page is highlighted', ['current'], () => S()], ['Hover', 'The pointer is over a link', [], () => S({ look: ['Clients', 'hover'] })],
    ['Focus', 'Keyboard focus', [], () => S({ look: ['Clients', 'focus'] })], ['Collapsed', 'Only the icons show. Each label is in a Tooltip', ['defaultCollapsed'], () => S({ collapsed: true })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const find = (d, n) => [...d.querySelectorAll('a')].find(a => a.textContent.startsWith(n)), nav = d => d.querySelector('.crumb-nav'), mark = async (d, n, still) => { nav(d).querySelector('[aria-current]').removeAttribute('aria-current'); find(d, n).setAttribute('aria-current', 'page'); await place(nav(d), still); };
  const visit = (from, to) => async d => { await mark(d, from, true); await rest(900); find(d, to).dataset.look = 'hover'; await rest(400); delete find(d, to).dataset.look; await mark(d, to); await rest(600); };
  const behaviour = behaviourTiles([
    ['Changing page', 'The highlight slides to the new link, within a group.', N(two, { on: 'Feedback' }), visit('Projects', 'Feedback'), 'tall'],
    ['Changing group', 'The highlight fades out, then in at the new link.', N(two, { on: 'Clients' }), visit('Projects', 'Clients'), 'tall'],
    ['Collapsing', 'The labels fade and the width shrinks. The icons don’t move.', N(two, { icons: true, collapsed: true }), async d => { delete nav(d).dataset.collapsed; await rest(1300); nav(d).dataset.collapsed = ''; await rest(700); }, 'tall'],
    ['In a Drawer', 'Close the Drawer in <code class="chip">onNavigate</code>, so it closes when a page opens.', shut(playable(drawer, button('Menu', { size: 'small' }))), async d => { await rest(400); await press(d.opener); d.open(true); await place(nav(d), true); await rest(1000); await mark(d, 'Clients'); await rest(500); d.open(false); await rest(500); await mark(d, 'Projects', true); }, 'tall'],
  ]);

  // The shapes and the underline are measured, so they wait until the page is showing
  requestAnimationFrame(() => { live.place(true); parts.forEach(p => { p.querySelectorAll('.scene .crumb-nav').forEach(n => place(n, true)); p.querySelectorAll('.scene .crumb-tabs-row').forEach(r => underline(r, true)); }); });
  const parts = pageOf({
    top: { title: 'Side navigation', lead: 'The main parts of a product, down the side of the screen.', md: 'side-navigation.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what it moves through.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves between links'], [enter, 'Opens the page'], ['Screen readers', 'Read the <code class="chip">aria-label</code>, each group’s label, and which page is current'],
      ['Collapsed', 'The button is read as “Expand”. Labels are still read, and show in a Tooltip on hover and focus'], ['Touch', 'Links are 44 high on phones'], ['Reduced motion', 'The highlight and width change without animating'],
    ],
    props: {
      SideNavigation: [
        ['aria-label', 'string', 'Required', 'Label for screen readers. Not visible'],
        ['groups', 'SideNavigationGroup[]', 'Required', 'Groups of links'],
        ['collapsible', 'boolean', 'false', 'Adds a Collapse button. Collapsed, only the icons show'],
        ['current', 'string', null, 'URL of the current page. Must match a link’s <code class="chip">href</code>'],
        ['defaultCollapsed', 'boolean', 'false', 'Collapsed on first render (uncontrolled)'],
        ['collapsed', 'boolean', null, 'Controlled value. Use with <code class="chip">onCollapsedChange</code>'],
        ['onCollapsedChange', '(collapsed) => void', null, 'Called when it collapses or expands'],
        ['linkAs', 'ElementType', null, 'Your router’s link component'],
        ['onNavigate', '(href) => void', null, 'Called when a link is pressed, such as to close a Drawer'],
        ['labels', '{ collapse, expand }', 'English', 'Overrides the Collapse button’s text, for translation'],
      ],
      SideNavigationGroup: [
        ['label', 'string', null, 'Visible label, above the group'],
        ['links', 'SideNavigationLink[]', 'Required', 'Links in the group'],
      ],
      SideNavigationLink: [
        ['label', 'string', 'Required', 'Visible label. The name of the page'],
        ['href', 'string', 'Required', 'URL of the page'],
        ['icon', 'ReactNode', null, 'Icon before the label, 16 by 16. Required with <code class="chip">collapsible</code>'],
        ['count', 'number', null, 'Number after the label'],
      ],
    },
  });
  return parts;
}
