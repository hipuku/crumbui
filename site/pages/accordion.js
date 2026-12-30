import { el, chip, propParts, attr, inside, quote, safe, fourWays, imports, sheets, tag, rest, press, tab, enter, space, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { CA } from './card.js';
import { TA } from './tabs.js';
import { underline } from '../../src/tabs/tab-row.js';

const FLIP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 6.500 3.500 3.500 3.500-3.500"/></svg>';
let count = 0;
/** An accordion. `list` is [title, words], `open` is which ones are open */
export const AC = (list, { open = [], one, lines, look, off = [] } = {}) => { const name = 'ac' + count++; return `<div class="crumb-accordion"${lines ? ' data-dividers' : ''}>${list.map(([t, w], i) => `<details class="crumb-accordion-item"${one ? ` name="${name}"` : ''}${open.includes(i) ? ' open' : ''}${off.includes(i) ? ' data-disabled' : ''}><summary class="crumb-accordion-row"${look && look[0] === i ? ` data-look="${look[1]}"` : ''}${off.includes(i) ? ' aria-disabled="true" tabindex="-1"' : ''}><h3 class="crumb-accordion-title">${t}</h3>${FLIP}</summary><div class="crumb-accordion-inside">${w}</div></details>`).join('')}</div>`; };
const ASK = [['Who can see my files?', 'Only people you’ve shared them with. Clients see the files in their own project, and nothing else.'], ['How many rounds of feedback are there?', 'As many as you agree with the client. Each round is saved, so you can go back to an older version.'], ['Can a client approve on their phone?', 'Yes. They get a link by email and don’t need an account.'], ['Who gets an email?', 'Everyone on the project, once a day at most.'], ['Can I undo an approval?', 'Yes, until the next round starts.'], ['Where do old versions go?', 'They stay in the project, under the newest one.']];

export default function () {
  // The example at the top. It starts on the defaults
  const set = { type: 'multiple', children: '3', dividers: false }, item = { title: ASK[0][0], children: ASK[0][1], defaultOpen: false, disabled: false }, stage = el('div', 'table-stage from-top');
  const list = () => [[item.title.trim() || ASK[0][0], item.children.trim() || ASK[0][1]], ...ASK.slice(1, Math.min(ASK.length, Math.max(1, Math.round(parseFloat(set.children)) || 3)))];
  const draw = () => { stage.innerHTML = CA({ wide: true, content: AC(list().map(r => r.map(safe)), { open: item.defaultOpen ? [0] : [], one: set.type === 'single', lines: set.dividers, off: item.disabled ? [0] : [] }) }); };
  const controls = propParts([
    { name: 'Accordion', set, list: [['type', ['multiple', 'single']], ['children', Number, '3', '3', [1, ASK.length]], ['dividers']], hints: { children: 'Any number. Up to 6 here' } },
    { name: 'AccordionItem', note: 'The first one', set: item, list: [['title', null, ASK[0][0]], ['children', null, ASK[0][1]], ['defaultOpen'], ['disabled']] },
  ], k => {
    // One that's disabled couldn't be closed again
    if (k === 'disabled' && item.disabled) controls.put('defaultOpen', false, 1); if (k === 'defaultOpen' && item.defaultOpen) controls.put('disabled', false, 1);
    draw(); add.draw();
  });
  const react = () => imports('Accordion', 'AccordionItem') + tag('Accordion', [set.type === 'single' && 'type="single"', set.dividers && 'dividers'], list().map(([t, w], i) => `  <AccordionItem ${attr('title', t)}${!i && item.defaultOpen ? ' defaultOpen' : ''}${!i && item.disabled ? ' disabled' : ''}>\n    ${inside(w)}\n  </AccordionItem>`).join('\n'));
  const html = () => sheets('accordion') + `<div class="crumb-accordion"${set.dividers ? ' data-dividers' : ''}>\n${list().map(([t, w], i) => `  <details class="crumb-accordion-item"${set.type === 'single' ? ' name="questions"' : ''}${!i && item.defaultOpen ? ' open' : ''}${!i && item.disabled ? ' data-disabled' : ''}>\n    <summary class="crumb-accordion-row"${!i && item.disabled ? ' aria-disabled="true" tabindex="-1"' : ''}>\n      <h3 class="crumb-accordion-title">${quote(t)}</h3>\n      <!-- the arrow -->\n    </summary>\n    <div class="crumb-accordion-inside">${quote(w)}</div>\n  </details>`).join('\n')}\n</div>`;
  const add = fourWays('accordion', react, html, 'No script. It’s the browser’s own details element, so the page’s search can find words inside closed rows.', 'Includes the usage rules, such as when to leave everything open.', 'Installs as a package. In a Card, set its padding to wide.');
  draw();

  // Usage: this kit's own misuses
  const w = (l, o) => `<div class="fill-w">${CA({ wide: true, content: AC(l, o) })}</div>`, A = ['Who can see my files?', 'Only people you’ve shared them with.'], Z = ['Can I undo an approval?', 'Yes, until the next round.'], short = [A, Z];
  const usage = [
    [w(short), 'Title', `Say what’s inside in ${chip('title')}, or ask what it answers.`, `Don’t put a Link or a Button in ${chip('title')}. Pressing it would open the row as well.`],
    [w(short, { open: [0], one: true }), 'Single', `Set ${chip('type')} to single when each part is read by itself.`, `Don’t set ${chip('defaultOpen')} on several with it. Only the first stays open.`],
    [w(short, { lines: true }), 'Dividers', `Set ${chip('dividers')} when what’s inside is long.`, 'Don’t put a Divider between the items. There would be two lines.'],
    [w(short, { look: [0, 'hover'] }), 'In a Card', `Set the Card’s ${chip('padding')} to ${chip('wide')}. The titles line up with everything else on it.`, 'Don’t use the default one. The hover colour almost touches the edge.'],
    [w(short), 'Heading level', `Set ${chip('level')} to one below the heading above it.`, 'Don’t choose it for its size. The titles look the same at every level.'],
    [w(short, { off: [1] }), 'Disabled', `Set ${chip('disabled')} on one that can be opened at other times, and say why nearby.`, 'Don’t use it for one that never has anything inside. Leave it out.'],
  ];
  const similar = similarTiles('Accordion', [
    [w([['Who can see it?', 'Only people you invite.'], ['Can I undo it?', '']], { open: [0] }), 'Accordion', '', 'Several short parts, and most people only need one or two'],
    [`<div class="fill-w"><div class="crumb-card" data-padding="wide">${TA({ list: ['Files', 'Feedback'], panels: ['8 files', ''] })}</div></div>`, 'Tabs', '', 'Parts people switch between. One is always open'],
    [`<div class="fill-w">${CA({ title: 'Who can see it?', description: 'Only people you’ve shared it with. They get a link by email.' })}</div>`, 'Card', '', 'Most people need to read all of it'],
  ]);
  const T = (o, l = short) => el('div', 'fill-w', CA({ wide: true, content: AC(l, o) }));
  const states = stateTiles(['one'], [
    ['Default', 'Items are closed', [], () => T()], ['Open', 'The content is visible', ['defaultOpen'], () => T({ open: [0] })],
    ['Hover', 'The pointer is over the row', [], () => T({ look: [0, 'hover'] })], ['Pressed', 'The row is being pressed', [], () => T({ look: [0, 'press'] })],
    ['Focus', 'Keyboard focus', [], () => T({ look: [0, 'focus'] })], ['Disabled', 'Can’t be opened', ['disabled'], () => T({ off: [1] })],
  ], 'windows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const row = (d, i) => d.querySelectorAll('details')[i], turn = async (d, i) => { const s = row(d, i).firstElementChild; await press(s); row(d, i).open = !row(d, i).open; };
  const behaviour = behaviourTiles([
    ['Opening', 'The content slides down and the arrow flips.', T({ open: [0] }), async d => { row(d, 0).open = false; await rest(900); await turn(d, 0); await rest(600); }, 'tall-table'],
    ['Closing', 'The content slides up, slightly faster than it opens.', T(), async d => { row(d, 0).open = true; await rest(1100); await turn(d, 0); await rest(500); }, 'tall-table'],
    ['Opening another', 'The first item stays open.', T({ open: [0, 1] }), async d => { row(d, 1).open = false; await rest(900); await turn(d, 1); await rest(600); }, 'tall-table'],
    ['Single', `With ${chip('type')} set to single, the open item closes as another opens.`, T({ open: [1], one: true }), async d => { row(d, 0).open = true; await rest(1000); await turn(d, 1); await rest(600); }, 'tall-table'],
  ]);

  // The underline in the picture of Tabs is measured, so it waits until the page is showing
  requestAnimationFrame(() => similar.querySelectorAll('.crumb-tabs-row').forEach(r => underline(r, true)));
  return pageOf({
    top: { title: 'Accordion', lead: 'Rows that open to show more.', md: 'accordion.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by how much of it people need.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves between rows, and through controls inside open ones'], [`<span class="row keys">${space}${enter}</span>`, 'Opens or closes the item'],
      ['Screen readers', 'Read the title as a heading, and whether the item is open'], ['Find in page', 'In Chrome and Edge, find in page searches closed items and opens them'],
      ['Touch', 'Rows are at least 44 high'], ['Reduced motion', 'The content fades in without sliding'],
    ],
    props: {
      Accordion: [
        ['type', '"single" | "multiple"', '"multiple"', 'How many items can be open at once'],
        ['children', 'AccordionItem', 'Required', 'AccordionItem elements'],
        ['dividers', 'boolean', 'false', 'Lines between the items'],
        ['level', '2 | 3 | 4', '3', 'Heading level of the titles'],
      ],
      AccordionItem: [
        ['title', 'ReactNode', 'Required', 'Heading of the item'],
        ['children', 'ReactNode', 'Required', 'Content shown when it’s open'],
        ['defaultOpen', 'boolean', 'false', 'Open on first render'],
        ['disabled', 'boolean', 'false', 'Prevents opening'],
        ['onOpenChange', '(open) => void', null, 'Called after it opens or closes'],
      ],
    },
  });
}
