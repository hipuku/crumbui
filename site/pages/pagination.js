import { el, chip, propControls, fourWays, imports, sheets, tag, rest, button, tab, enter, space, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { pagination, places } from '../../src/pagination/page-list.js';
import { TA } from './tabs.js';
import { underline } from '../../src/tabs/tab-row.js';

const make = (o, { hidePages, align } = {}) => { const n = el('nav', 'crumb-pages'); if (hidePages) n.dataset.hidePages = ''; if (align && align !== 'center') n.dataset.align = align; n.api = pagination(n, { page: o.page, pageCount: o.pages }); return n; };

export default function () {
  // The example at the top. It starts on the defaults. Pressing a page moves it, and leaves the props as they are
  const set = { pageCount: '12', defaultPage: '1', hidePages: false, align: 'center' }, stage = el('div', 'pages-stage');
  const pages = () => Math.max(1, Math.round(parseFloat(set.pageCount)) || 12), first = () => Math.min(pages(), Math.max(1, Math.round(parseFloat(set.defaultPage)) || 1));
  const draw = () => { stage.replaceChildren(make({ page: first(), pages: pages() }, set)); };
  const controls = propControls(set, k => { if (k === 'hidePages') { stage.firstChild.toggleAttribute('data-hide-pages', set.hidePages); add.draw(); return; } if (k === 'pageCount' && +set.defaultPage > pages()) controls.put('defaultPage', String(pages())); if (k === 'defaultPage' && +set.defaultPage > pages()) controls.put('pageCount', String(+set.defaultPage)); draw(); add.draw(); }, [['pageCount', Number, '12'], ['defaultPage', Number, '1'], ['hidePages'], ['align', ['center', 'start', 'end']]], { defaultPage: 'From 1 to pageCount' });
  const react = () => imports('Pagination') + tag('Pagination', [`pageCount={${pages()}}`, first() !== 1 && `defaultPage={${first()}}`, set.hidePages && 'hidePages', set.align !== 'center' && `align="${set.align}"`]);
  const html = () => sheets('button', 'pagination') + `<nav class="crumb-pages"${set.hidePages ? ' data-hide-pages' : ''}${set.align !== 'center' ? ` data-align="${set.align}"` : ''} id="pages"></nav>\n\n<script type="module">\n  import { pagination } from "../../src/pagination/page-list.js"\n\n  pagination(document.querySelector("#pages"), {\n    pageCount: ${pages()},${first() !== 1 ? `\n    page: ${first()},` : ''}\n    change: page => { /* show that page */ },\n  })\n</script>`;
  const add = fourWays('pagination', react, html, 'The script draws it and keeps it up to date.', 'Includes the usage rules, such as when to use a Show more button.');
  draw();

  // Usage: this kit's own misuses. A picture is a white card with one inside
  const box = (o, { look, wide, ...s } = {}) => { const d = el('div', 'pages-tile'), n = make(o, s); d.style.setProperty('--n', places(o.page, o.pages).length + 2); if (wide) d.dataset.wide = ''; d.append(n); if (look) d.querySelector(look[0]).dataset.look = look[1]; return d; }, h = (...a) => box(...a).outerHTML, NEXT = '[data-go="next"]', THREE = '[data-page="3"]';
  const usage = [
    [h({ page: 2, pages: 5 }), 'How many', `Pass the number of pages to ${chip('pageCount')}.`, 'Don’t pass how many things are on them. It would show far too many pages.'],
    [h({ page: 1, pages: 2 }), 'One page', 'Show it from two pages.', 'Don’t show it for one. Both arrows are grey, and there’s nowhere to go.'],
    [h({ page: 2, pages: 5 }), 'Addresses', `Pass ${chip('pageHref')} if each page has its own address. They become links, so a page can be shared.`, `Don’t open the address from ${chip('onPageChange')}. They wouldn’t be links.`],
    [h({ page: 3, pages: 5 }), 'Keeping the page', `If your own code keeps which page it is, pass ${chip('page')} with ${chip('onPageChange')}.`, `Don’t pass ${chip('page')} alone. Pressing a number wouldn’t do anything.`],
    [h({ page: 2, pages: 5 }, { hidePages: true }), 'Without numbers', `Set ${chip('hidePages')} where the numbers are too much, such as in a Drawer.`, 'Don’t set it for phones. It changes by itself when there’s no room.'],
    [h({ page: 1, pages: 3 }, { align: 'end', wide: true }), 'Place', `Set ${chip('align')} to match what’s above it.`, `Don’t use your own styles to move it. It’s always as wide as its space, and ${chip('align')} moves what’s inside.`],
  ];
  const similar = similarTiles('Pagination', [
    [h({ page: 2, pages: 3 }), 'Pagination', '', 'A long list people search through and come back to'],
    [`<div class="mock">${['January', 'December'].map(t => `<div class="file-row"><span>${t}</span><span class="quiet-word">Paid</span></div>`).join('')}${button('Show more', { extra: 'data-full-width' })}</div>`, 'Button', '', 'A list people only look through. It gets longer in place'],
    [`<div class="fill-w"><div class="crumb-card">${TA({ list: ['Files', 'Feedback'] })}</div></div>`, 'Tabs', '', 'A few parts that each have a name'],
  ]);
  const states = stateTiles(['one'], [
    ['Default', 'The current page is highlighted', [], () => box({ page: 2, pages: 5 })], ['Hover', 'The pointer is over a page', [], () => box({ page: 2, pages: 5 }, { look: [THREE, 'hover'] })],
    ['Focus', 'Keyboard focus', [], () => box({ page: 2, pages: 5 }, { look: [THREE, 'focus'] })], ['Disabled', 'The arrow is disabled on the first or last page', [], () => box({ page: 5, pages: 5 })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const N = 12, go = (from, ...to) => async d => { const n = d.querySelector('.crumb-pages'), fresh = make({ page: from, pages: +d.dataset.pageCount }); n.replaceWith(fresh); for (const p of to) { await rest(750); fresh.api.go(p); } await rest(600); fresh.querySelector('.crumb-pages-say').textContent = ''; }, B = (page, n, o) => { const d = box({ page, pages: n }, o); d.dataset.pageCount = n; return d; };
  const behaviour = behaviourTiles([
    ['Changing page', 'The highlight slides to the new page.', B(4, 5), go(2, 4)],
    ['In the middle', 'The highlight stays and the numbers change, so the arrow doesn’t move.', B(8, N), go(6, 7, 8)],
    ['At the end', 'The highlight moves to the last number, and the arrow is disabled.', B(N, N), go(9, 10, 11, 12)],
    ['In a narrow space', '“Page 3 of 12” replaces the numbers, the same as <code class="chip">hidePages</code>. The numbers fade, and the arrows glide in.', B(3, 5, { hidePages: true }), async d => { const n = d.querySelector('.crumb-pages'); delete n.dataset.hidePages; await rest(1200); n.dataset.hidePages = ''; await rest(700); }],
  ]);

  // The underline in the picture of Tabs is measured, so it waits until the page is showing
  requestAnimationFrame(() => similar.querySelectorAll('.crumb-tabs-row').forEach(r => underline(r, true)));
  return pageOf({
    top: { title: 'Pagination', lead: 'Moves through a long list, one page at a time.', md: 'pagination.md', stage, controls },
    add, usage,
    similar: ['Choose by what people do with the list.', similar],
    states: ['No prop sets these.', states],
    behaviour,
    access: [
      [tab, 'Moves through the arrows and pages'], [`<span class="row keys">${space}${enter}</span>`, 'Opens the page. With <code class="chip">pageHref</code>, only Return'],
      ['Screen readers', 'Read “Page 3” and which page is current. A change is announced as “Page 4 of 12”'], ['Focus', 'Moves with the pressed page, or stays on the arrow'],
      ['Touch', 'Pages and arrows are 44 by 44 on phones'], ['Reduced motion', 'The highlight moves without animating'],
    ],
    props: [
      ['pageCount', 'number', 'Required', 'Total number of pages'],
      ['defaultPage', 'number', '1', 'Initial page (uncontrolled)'],
      ['page', 'number', null, 'Controlled page, starting from 1. Use with <code class="chip">onPageChange</code>'],
      ['onPageChange', '(page) => void', null, 'Called when another page is chosen'],
      ['pageHref', '(page) => string', null, 'Returns a URL. Makes each page a link'],
      ['linkAs', 'ElementType', null, 'Your router’s link component'],
      ['hidePages', 'boolean', 'false', 'Hides the page buttons and shows “Page 3 of 12”'],
      ['align', '"center" | "start" | "end"', '"center"', 'Horizontal alignment'],
      ['labels', '{ label, previous, next, page, of }', 'English', 'Overrides the built-in text, for translation'],
    ],
  });
}
