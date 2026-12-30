import { el, chip, propControls, given, quote, safe, fourWays, imports, sheets, tag, button, similarTiles, pageOf } from '../site.js';
import { CA } from './card.js';
import { AC } from './accordion.js';

/** A divider */
export const DV = ({ label, start, side } = {}) => label ? `<div class="crumb-divider" data-label="${start ? 'start' : 'center'}">${label}</div>` : `<div class="crumb-divider"${side ? ' data-orientation="vertical"' : ''} aria-hidden="true"></div>`;

export default function () {
  // The example at the top. It starts on the defaults
  const set = { orientation: 'horizontal', label: '', labelPosition: 'center' }, WORD = 'Yesterday', stage = el('div', 'paper'), t = () => set.label.trim(), side = () => set.orientation === 'vertical';
  const draw = () => { stage.innerHTML = side() ? `<div class="row line divided"><span>8 files</span>${DV({ side: true })}<span>3 waiting</span>${DV({ side: true })}<span>5 approved</span></div>` : `<p>Mia: The logo reads well at this size.</p>${DV({ label: safe(t()), start: set.labelPosition === 'start' })}<p>Tom: The blue looks darker than the last version.</p>`; };
  const controls = propControls(set, k => {
    // Only one that goes across has a word on it, and only a word has a place
    if (k === 'orientation' && side()) { controls.put('label', ''); controls.put('labelPosition', 'center'); }
    if (k === 'label') { if (t()) controls.put('orientation', 'horizontal'); else controls.put('labelPosition', 'center'); }
    if (k === 'labelPosition' && set.labelPosition === 'start') { controls.put('orientation', 'horizontal'); if (!t()) controls.put('label', WORD); }
    draw(); add.draw();
  }, [['orientation', ['horizontal', 'vertical']], ['label', null, null, 'or'], ['labelPosition', ['center', 'start']]], { label: 'For horizontal only', labelPosition: 'Needs label' });
  const react = () => imports('Divider') + tag('Divider', [side() && 'orientation="vertical"', given(set, 'label'), t() && set.labelPosition === 'start' && 'labelPosition="start"']);
  const html = () => sheets('divider') + (t() ? `<div class="crumb-divider" data-label="${set.labelPosition}">${quote(t())}</div>` : `<div class="crumb-divider"${side() ? ' data-orientation="vertical"' : ''} aria-hidden="true"></div>`);
  const add = fourWays('divider', react, html, 'Works with Vue, Svelte or plain HTML. No script.', 'Includes the usage rules, such as when to use space instead.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`, A = '<p>The logo reads well at this size.</p>', C = '<p>The blue looks darker.</p>';
  const usage = [
    [m(A + DV() + C), 'Between', 'Put it between things people read, one after another.', 'Don’t add one above the first or below the last.'],
    [m(`<p>Logo final</p>${DV()}<p>Guidelines</p>`), 'Space', 'Set the space around it yourself, the same on both sides. It’s usually 16.', 'Don’t leave it out. Divider has none of its own, so it touches the words.'],
    [m(`<div class="row line divided"><span>8 files</span>${DV({ side: true })}<span>3 waiting</span></div>`), 'In a row', `Set ${chip('orientation')} to ${chip('vertical')} between things in a row. It’s as high as the row.`, `Don’t pass ${chip('label')} with it. It doesn’t show.`],
    [m(`${button('Email me a link', { extra: 'data-full-width' })}${DV({ label: 'or' })}${button('Use a password', { extra: 'data-full-width' })}`), 'Word on it', `Pass one word to ${chip('label')}, such as or, or a date.`, 'Don’t use it as a heading. Screen readers don’t read it as one.'],
    [`<div class="fill-w">${CA({ wide: true, content: AC([['Who can see my files?', ''], ['Can I undo an approval?', '']], { lines: true }) })}</div>`, 'Built-in lines', 'Leave the lines to Table, Menu and Accordion. They draw their own.', 'Don’t put a Divider inside them. There would be two lines.'],
    [m(`<div class="tab-rows">${['Logo final', 'Guidelines', 'Packaging'].map(f => `<div class="file-row"><span>${f}</span></div>`).join('')}</div>`), 'Lists', 'Use only space between rows that people scan and open.', 'Don’t put a Divider between every row. The lines are louder than the names.'],
  ];
  const similar = similarTiles('Divider', [
    [m(A + DV() + C), 'Divider', '', 'Things people read, one after another'],
    [`<div class="fill-w stack">${CA({ title: 'Logo final', description: 'Version 3' })}${CA({ title: 'Guidelines', description: 'Version 1' })}</div>`, 'Card', '', 'Separate things, with several parts each'],
    [`<div class="fill-w">${CA({ wide: true, content: AC([['Who can see it?', 'Only people you invite.'], ['Can I undo it?', '']], { open: [0], lines: true }) })}</div>`, 'Accordion', 'dividers', 'Longer parts, and people only open the ones they need'],
  ]);

  return pageOf({
    top: { title: 'Divider', lead: 'A thin line between things you read.', md: 'divider.md', stage, controls },
    add, usage,
    similar: ['Choose by how separate the things are.', similar],
    access: [
      ['Screen readers', 'Skip it by default. Set <code class="chip">decorative</code> to false if it separates two topics'],
      ['Keyboard', 'Not focusable'], ['High contrast', 'Darkens the line with <code class="chip">prefers-contrast: more</code>'],
    ],
    props: [
      ['orientation', '"horizontal" | "vertical"', '"horizontal"', 'Direction of the line'],
      ['label', 'string', null, 'Visible label, on the line. Horizontal only'],
      ['labelPosition', '"center" | "start"', '"center"', 'Position of the label'],
      ['decorative', 'boolean', 'true', 'Hides it from screen readers. Set to false if it separates two topics'],
    ],
  });
}
