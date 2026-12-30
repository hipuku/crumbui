import { ANY, BUTTONS, el, chip, tab, enter, space, svg, propControls, given, attr, quote, safe, button as kitButton, I, fourWays, imports, sheets, tag, rest, press, KEYS, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { D, DELETE } from './dialog.js';
import { TT } from './tooltip.js';
import { smallScreen, together } from '../small-screen.js';
import { M } from './menu.js';
import { G } from './checkbox.js';
import { T } from './text-field.js';

const FILE = svg('<path d="M4 2.500h5L12.500 6v6A1.500 1.500 0 0 1 11 13.500H5A1.500 1.500 0 0 1 3.500 12V4A1.500 1.500 0 0 1 5 2.500zM9 2.500V6h3.500"/>');
const button = (t, { variant, close, open, opens, submit } = {}) => `<button type="${submit ? 'submit' : 'button'}" class="crumb-button"${variant ? ` data-variant="${variant}"` : ''}${close ? ' data-close' : ''}${opens ? ` aria-haspopup="dialog" aria-expanded="${!!open}"` : ''}><span class="crumb-button-label">${t}</span></button>`;
/** What's inside a popover */
const inside = ({ title, description, content, actions }) => `${title ? `<div class="crumb-popover-title">${title}</div>` : ''}${description ? `<div class="crumb-popover-text">${description}</div>` : ''}${content ? `<div class="crumb-popover-content">${content}</div>` : ''}${actions ? `<div class="crumb-popover-actions">${actions}</div>` : ''}`;
/** A popover held open, for examples */
export const P = o => `<div class="crumb-popover" role="group" aria-label="${o.title || 'Popover'}" data-open>${inside(o)}</div>`;
const LIST = ['PDFs', 'Images', 'Videos'], SHARED = { title: 'Shared with 3 people', description: 'Mia, Tom and Ana can open this file and leave feedback.' };

export default function () {
  // What goes with each kind of content: the button, the title, and the Buttons at the bottom
  const WITH = { CheckboxGroup: ['Filter', 'Filter by type', ''], TextField: ['Rename', 'Rename file', '2 Buttons'], '': ['Sharing', 'Shared with 3 people', ''] }, TITLES = Object.values(WITH).map(w => w[1]);
  const save = button('Save', { variant: 'primary', close: true }), both = button('Cancel', { variant: 'ghost', close: true }) + save, three = button('Reset', { variant: 'ghost' }) + both;
  // The example at the top. It starts on the defaults
  const set = { title: WITH.CheckboxGroup[1], description: '', children: 'CheckboxGroup', actions: '', side: 'bottom', align: 'start' }; let it;
  const has = k => set[k].trim(), content = () => ({ CheckboxGroup: G({ label: 'Type', list: LIST, on: ['PDFs'], hide: !!has('title') }), TextField: T({ label: 'Name', value: 'Logo final', hide: !!has('title') }) })[set.children];
  const stage = smallScreen('Popover', ({ popover }, page, win) => {
    it?.stop(); page.innerHTML = `${button(WITH[set.children][0], { opens: true })}<div class="crumb-popover" data-side="${set.side}" data-align="${set.align}">${inside({ title: safe(has('title')), description: safe(has('description')), content: content(), actions: { '1 Button': save, '2 Buttons': both, '3 Buttons': three }[set.actions] })}</div>`;
    const [b, panel] = page.children; it = popover(b, panel); together(win, b, panel, set.side, set.align); it.set(true);
  }, 336);
  const controls = propControls(set, k => {
    // The title and the Buttons follow the content, unless someone has changed the title
    if (k === 'children') { if (TITLES.includes(set.title) || !has('title') && !set.children) controls.put('title', WITH[set.children][1]); controls.put('actions', WITH[set.children][2]); }
    stage.show(); add.draw();
  }, [['title', null, () => set.children || has('description') ? '' : WITH[''][1]], ['description', null, null, 'Shows only these files'], ['children', ['', 'CheckboxGroup', 'TextField']], ['side', ['bottom', 'top', 'left', 'right']], ['align', ['start', 'center', 'end']], ['actions', ['', '1 Button', '2 Buttons', '3 Buttons']]], { children: ANY, actions: BUTTONS });
  const react = () => {
    const hid = has('title') ? ' hideLabel' : '', form = set.children === 'TextField' && set.actions, main = form ? '\n    <Button variant="primary" type="submit" data-close>Save</Button>' : '\n    <Button variant="primary" data-close onClick={save}>Save</Button>', two = '\n    <Button variant="ghost" data-close>Cancel</Button>' + main, acts = { '1 Button': main, '2 Buttons': two, '3 Buttons': '\n    <Button variant="ghost" onClick={reset}>Reset</Button>' + two }[set.actions];
    const body = { CheckboxGroup: `  <CheckboxGroup label="Type"${hid}>\n${LIST.map(l => `    <Checkbox label="${l}" value="${l.toLowerCase()}" onChange={filter} />`).join('\n')}\n  </CheckboxGroup>`, TextField: `  <TextField label="Name"${hid} defaultValue="Logo final" />` }[set.children];
    return imports('Button', 'Popover', ...({ CheckboxGroup: ['Checkbox', 'CheckboxGroup'], TextField: ['TextField'] }[set.children] || [])) + tag('Popover', [`trigger={<Button>${WITH[set.children][0]}</Button>}`, given(set, 'title'), given(set, 'description'), set.side !== 'bottom' && `side="${set.side}"`, set.align !== 'start' && `align="${set.align}"`, form && 'onSubmit={rename}', acts && `actions={<>${acts}\n  </>}`], body);
  };
  const html = () => sheets('button', 'popover') + `<button type="button" class="crumb-button" id="open">\n  <span class="crumb-button-label">${WITH[set.children][0]}</span>\n</button>\n<div class="crumb-popover" id="panel" popover="manual"${set.side === 'bottom' ? '' : ` data-side="${set.side}"`}${set.align === 'start' ? '' : ` data-align="${set.align}"`}>\n${has('title') ? `  <h2 class="crumb-popover-title">${quote(has('title'))}</h2>\n` : ''}${has('description') ? `  <p class="crumb-popover-text">${quote(has('description'))}</p>\n` : ''}${set.children ? `  <div class="crumb-popover-content">\n    <!-- ${set.children === 'TextField' ? 'a Text field' : 'a group of Checkboxes'}${has('title') ? ', with data-hidden on its label' : ''} -->\n  </div>\n` : ''}${set.actions ? '  <div class="crumb-popover-actions"><!-- Buttons. data-close closes it --></div>\n' : ''}</div>\n\n<script type="module">\n  import { popover } from "../../src/popover/popover-panel.js"\n  popover(document.querySelector("#open"), document.querySelector("#panel"))\n</script>`;
  const add = fourWays('popover', react, html, 'Needs popover-panel.js and select-list.js, which places it on the page.', 'Includes the usage rules, such as when to use Dialog instead.', 'Installs as a package. A Button with data-close also closes the popover.');

  // Examples held open
  const flat = (o, { up, end, label = 'Sharing', low, shut } = {}) => { const b = label ? button(label, { opens: true, open: !shut }) : '', p = P(o).replace('data-open', `${shut ? '' : 'data-open'} style="${up ? '--from:1;' : ''}${low ? `max-height:${low}` : ''}"`); return `<div class="held${end ? ' held-end' : ' held-start'}">${up ? p + b : b + p}</div>`; };
  const held = (o, at) => { const d = el('div', '', flat(o, at)).firstChild; d.pop = d.querySelector('.crumb-popover'); d.btn = d.querySelector('[aria-haspopup]'); d.open = yes => { d.pop.toggleAttribute('data-open', yes); d.btn?.setAttribute('aria-expanded', yes); }; return d; };
  const FIELD = v => ({ title: 'Rename file', content: T({ label: 'Name', value: v || 'Logo final', hide: true }), actions: both }), TYPES = on => ({ title: 'Filter by type', content: G({ label: 'Type', list: LIST, on, hide: true }) }), CLIENTS = { title: 'Filter by client', content: G({ hide: true, label: 'Client', list: ['Harbour Swim Club', 'Bright Dental', 'Northside Books', 'Fern and Co', 'Tide Coffee', 'Oak Street Gym'], on: ['Bright Dental'] }) };
  // Usage: this kit's own misuses
  const usage = [
    [flat(TYPES(['PDFs']), { label: 'Filter' }), 'Title and label', `With one field or list, the title names it. Set ${chip('hideLabel')} on the field.`, 'Don’t show both. They say the same thing twice.'],
    [flat(FIELD(), { label: 'Rename' }), 'Saving', 'Let changes show at once, or wait for a Save Button.', 'Don’t do both in one popover. People can’t tell if their change was kept.'],
    [flat({ title: 'Share this file', description: 'Anyone with the link can see it.', actions: button('Copy link') + button('Done', { variant: 'primary', close: true }) }, { label: 'Share' }), 'Closing', `Add ${chip('data-close')} to a Button that should also close it.`, 'Don’t expect every Button to close it. Without that, it stays open.'],
    [flat({ title: 'Add a note', content: T({ label: 'Note', value: 'Check the blue', hide: true }) }, { label: 'Note' }), 'Typing', 'What was typed is still there when it opens again.', 'Don’t expect an empty field each time. Clear it in your own code.'],
    [flat(CLIENTS, { label: '', low: '172px' }), 'Width', 'It’s always 288 wide. Longer content scrolls.', 'Don’t put two columns or a long form in it. Use Dialog.'],
    [flat(SHARED, { end: true }), 'Position', `Set ${chip('align')} to end for a Button at the end of a row.`, 'Don’t move it with your own CSS. It already stays inside the window.'],
  ];
  const similar = similarTiles('Popover', [
    [P(SHARED), 'Popover', '', 'A short task or some detail, next to its button'],
    [`<div class="held">${M({ list: [{ t: 'Rename' }, { t: 'Duplicate' }, { t: 'Move to…' }] }).replace(/^.*?<\/button>(?=<div)/, '').replace('class="crumb-list crumb-menu"', 'class="crumb-list crumb-menu" data-open')}</div>`, 'Menu', '', 'A list of actions, such as Rename and Delete'],
    [D(DELETE), 'Dialog', '', 'Something that has to be answered first, or needs more space'],
    [`<div class="held">${TT('Copy link')}${kitButton('Copy link', { icon: I.copy })}</div>`, 'Tooltip', '', 'A few words that name an icon. Nothing inside can be pressed'],
  ]);
  const states = stateTiles(['one'], [
    ['Closed', 'The default. Only the button shows', [], () => held(TYPES(['PDFs']), { label: 'Filter', shut: true })],
    ['Open', 'The button keeps its hover colour', ['open'], () => held(TYPES(['PDFs']), { label: 'Filter' })],
  ], 'windows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const boxes = held(TYPES(['PDFs', 'Images']), { label: 'Filter' }), tick = boxes.querySelectorAll('input')[1], long = held({ ...CLIENTS, actions: button('Apply', { variant: 'primary', close: true }) }, { label: 'Filter', low: '196px' }), rows = long.querySelector('.crumb-popover-content'); rows.dataset.below = '';
  const row = (() => { const d = el('div', 'held held-start', `<div class="live file-row">${FILE}<span>Logo final</span>${button('Rename', { opens: true, variant: 'ghost' })}</div>${P(FIELD()).replace(' data-open', '')}`); d.pop = d.lastChild; d.btn = d.querySelector('[aria-haspopup]'); d.name = d.querySelector('.file-row span'); d.input = d.querySelector('input'); d.main = d.pop.querySelector('[data-variant="primary"]'); d.open = yes => { d.pop.toggleAttribute('data-open', yes); d.btn.setAttribute('aria-expanded', yes); }; return d; })();
  const behaviour = behaviourTiles([
    ['Opening it', 'The popover fades in beside the button. Focus moves to the first text field, except on touch.', held(SHARED), async d => { d.open(false); await rest(800); await press(d.btn); d.open(true); await rest(500); }, 'mid-tall roomy'],
    ['Closing it', 'Escape, pressing the button again, or pressing outside closes it.', held(SHARED, { shut: true }), async d => { d.open(true); await rest(1100); await press(d.btn); d.open(false); await rest(400); }, 'mid-tall roomy'],
    ['Changing an option', 'The page updates immediately, and the popover stays open.', boxes, async () => { tick.checked = false; await rest(900); const r = tick.closest('.crumb-checkbox-row'); await press(r); tick.checked = true; await rest(500); }, 'mid-tall roomy'],
    ['Saving', `The change applies on Save or Return, with ${chip('onSubmit')}. ${chip('data-close')} also closes the popover.`, row, async d => { const now = 'Logo final'; d.name.textContent = 'Logo draft'; d.input.value = 'Logo draft'; await rest(600); await press(d.btn); d.open(true); await rest(600); for (let i = 0; i <= 5; i++) { d.input.value = 'Logo ' + now.slice(5, 5 + i); await rest(90); } await rest(300); await press(d.main); d.open(false); d.name.textContent = now; d.name.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 }); await rest(500); }, 'mid-tall roomy'],
    ['No room below', `It opens above instead. This is automatic, even with ${chip('side')} set to bottom.`, held(SHARED, { up: true }), async d => { d.open(false); await rest(800); await press(d.btn); d.open(true); await rest(500); }, 'mid-tall roomy at-edge'],
    ['Scrolling it', 'The title and Buttons stay in view. A hairline marks the hidden part.', long, async () => { const p = rows, end = p.scrollHeight - p.clientHeight; for (const [a, b] of [[0, end], [end, 0]]) { for (let i = 1; i <= 24; i++) { p.scrollTop = a + (b - a) * (.5 - Math.cos(i / 24 * Math.PI) / 2); p.toggleAttribute('data-above', p.scrollTop > 1); p.toggleAttribute('data-below', end - p.scrollTop > 1); await rest(24); } await rest(500); } }, 'mid-tall roomy'],
  ]);

  return pageOf({
    top: { title: 'Popover', lead: 'A small panel that opens from a button, for a short task or some detail.', md: 'popover.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what’s inside it.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [`<span class="row keys">${space}${enter}</span>`, 'Opens the popover and moves to the first control. On the button again, closes it'], [tab, 'Moves through the controls inside, then to the page, which closes it'], [enter, 'In a form, submits it'],
      [KEYS.escape, 'Closes the popover and returns to the button. An open list inside closes first'], ['Screen readers', 'Read that the button opens a dialog, then the title and description. Without a <code class="chip">title</code>, they read the <code class="chip">label</code> or the button’s text'],
      ['Icon buttons', 'Need an <code class="chip">aria-label</code>'], ['Touch', 'A text field isn’t focused on open, so the keyboard stays closed'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The popover fades in without moving'],
    ],
    props: [
      ['trigger', 'Button', 'Required', 'Button that opens it'],
      ['title', 'ReactNode', null, 'Heading. Also the name read by screen readers'],
      ['description', 'ReactNode', null, 'Text under the title'],
      ['children', 'ReactNode', null, 'Any content, such as fields or text. Scrolls when it’s long'],
      ['side', '"bottom" | "top" | "left" | "right"', '"bottom"', 'Preferred side. If there’s no room, it opens on the opposite side automatically'],
      ['align', '"start" | "center" | "end"', '"start"', 'Alignment with the button'],
      ['actions', 'ReactNode', null, 'Up to three Buttons at the bottom, with the main one last. They wrap when there’s no room'],
      ['onSubmit', '(event) => void', null, 'Wraps the content in a form. Called on submit'],
      ['open', 'boolean', null, 'Controlled value. Use with <code class="chip">onOpenChange</code>'],
      ['onOpenChange', '(open) => void', null, 'Called when it opens or closes'],
      ['aria-label', 'string', null, 'Label for screen readers. Not visible. Used when there’s no <code class="chip">title</code>. Defaults to the Button’s text'],
    ],
  });
}
