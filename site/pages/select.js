import { keyed, el, chip, svg, tab, enter, space, rest, slow, similarTiles, stateTiles, behaviourTiles, press, beside, propControls, given, attr, noteCode, aboutCode, keepError, fourWays, imports, sheets, tag, safe, quote, key, pageOf } from '../site.js';
import { M } from './menu.js';
import { select } from '../../src/select/select-html.js';
import { fillList, moveTo } from '../../src/select/select-list.js';
import { C } from './combobox.js';
import { R } from './radio.js';

let count = 0;
// Options are words, or [group, [words]]
const opts = (list, value) => list.map(o => Array.isArray(o) ? `<optgroup label="${o[0]}">${opts(o[1], value)}</optgroup>` : `<option${o === value ? ' selected' : ''}>${o}</option>`).join('');
export const S = ({ label, list = [], placeholder, value, description, error, size = 'default', look, off, optional, hide } = {}) => {
  const id = 's' + count++;
  return `<div class="crumb-field crumb-select"${size === 'default' ? '' : ` data-size="${size}"`}${error ? ' data-error' : ''}${look ? ` data-look="${look}"` : ''}><label class="crumb-field-label" for="${id}"${hide ? ' data-hidden' : ''}>${label}${optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label><div class="crumb-field-box"><select class="crumb-field-input" id="${id}"${off ? ' disabled' : ''}${error ? ' aria-invalid="true"' : ''}${error || description ? ` aria-describedby="${id}-${error ? 'error' : 'description'}"` : ''}>${placeholder ? `<option value="" hidden>${placeholder}</option>` : ''}${opts(list, value)}</select><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg></div>${description ? `<div class="crumb-field-note" data-kind="description" id="${id}-description"${error ? '' : ' data-show'}><span><span>${description}</span></span></div>` : ''}<div class="crumb-field-note" data-kind="error" id="${id}-error" aria-live="polite"${error ? ' data-show' : ''}>${error ? `<span><span>${error}</span></span>` : ''}</div></div>`;
};
const ROLES = ['Viewer', 'Commenter', 'Approver'], EMPTY = 'Nothing chosen yet';
const WORK = [['Brand', ['Logo', 'Guidelines', 'Packaging']], ['Digital', ['Website', 'App', 'Social posts']]];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const keys = (...k) => `<span class="row keys">${k.join('')}</span>`, DOWN = key('<path d="M8 3v10M4.5 9.5 8 13l3.5-3.5"/>', 'Down'), UP = key('<path d="M8 13V3M4.5 6.5 8 3l3.5 3.5"/>', 'Up'), ESC = key('<path d="M4.5 4.5h7v7M11.5 4.5l-7 7"/>', 'Escape');

export default function () {
  // The example at the top. Every value is the prop's own, and it starts on the defaults
  const KINDS = { option: { label: 'Role', placeholder: 'Choose a role', list: ROLES }, optgroup: { label: 'Type of work', placeholder: 'Choose a type', list: WORK } };
  const set = { label: 'Role', hideLabel: false, optional: false, placeholder: 'Choose a role', description: '', children: 'option', size: 'default', error: '', disabled: false, defaultValue: '' };
  const paper = el('div', 'paper from-top'), text = k => safe(set[k].trim()), base = () => KINDS[set.children]; let live, was = '', shown = 'option';
  const names = () => base().list.flatMap(o => Array.isArray(o) ? o[1] : o);
  const draw = k => {
    const chosen = k === 'defaultValue' || !live || shown !== set.children ? set.defaultValue : live.input.value, error = set.error.trim(); shown = set.children; live?.remove();
    paper.innerHTML = S({ label: text('label') || base().label, hide: set.hideLabel, optional: set.optional, placeholder: text('placeholder'), list: base().list, value: chosen, description: text('description'), size: set.size, error: was && safe(was), off: set.disabled });
    const mine = live = select(paper.firstChild, { onError: keepError(error, () => mine) }); live.setError(error); was = error;
  };
  const controls = propControls(set, k => {
    // Groups come with their own words, unless you've written some
    if (k === 'children') { const [a, b] = set.children === 'option' ? [KINDS.optgroup, KINDS.option] : [KINDS.option, KINDS.optgroup]; for (const w of ['label', 'placeholder']) if (set[w] === a[w]) controls.put(w, b[w]); set.defaultValue = ''; controls.choices('defaultValue', ['', ...names()]); }
    draw(k); add.draw();
  }, [['label', null, () => base().label], ['hideLabel'], ['optional'], ['description', null, null, 'You can change this later'], ['placeholder', null, null, 'Choose a role'], ['children', ['option', 'optgroup']], ['size', ['small', 'default']], ['error', null, null, 'Choose a role'], ['disabled'], ['defaultValue', ['', ...names()]]], { placeholder: 'First option if left empty', defaultValue: 'The value of any option' });
  const lines = (list, pad, on) => list.map(o => Array.isArray(o) ? `${pad}<optgroup label="${o[0]}">\n${lines(o[1], pad + '  ', on)}\n${pad}</optgroup>` : `${pad}<option${o === on ? ' selected' : ''}>${o}</option>`).join('\n');
  const react = () => imports('Select') + tag('Select', [given(set, 'label') || attr('label', base().label), set.hideLabel && 'hideLabel', set.optional && 'optional', given(set, 'description'), given(set, 'placeholder'), set.size !== 'default' && `size="${set.size}"`, given(set, 'error'), set.disabled && 'disabled', set.defaultValue && `defaultValue="${set.defaultValue}"`], lines(base().list, '  '));
  const html = () => {
    const description = quote(set.description.trim()), bad = quote(set.error.trim()), placeholder = quote(set.placeholder.trim());
    return `${sheets('spinner', 'text-field', 'select')}<div class="crumb-field crumb-select"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${bad ? ' data-error' : ''}>\n  <label class="crumb-field-label" for="it"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || base().label)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label>\n  <div class="crumb-field-box">\n    <select class="crumb-field-input" id="it"${aboutCode(description, bad)}${set.disabled ? ' disabled' : ''}>\n${placeholder ? `      <option value="" hidden>${placeholder}</option>\n` : ''}${lines(base().list, '      ', set.defaultValue)}\n    </select>\n    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>\n  </div>\n${noteCode(description, bad)}</div>`;
  };
  const add = fourWays('select', react, html, 'The list also needs select-html.js and select-list.js. Without them, the browser’s own list opens.', 'Includes the usage rules, such as when to use Radio instead.', 'Installs as a package. Accepts every select attribute, such as name and required.');
  draw();

  // A field with its list open, held still inside a small card. The highlight needs measuring, so it waits for the page to show
  const all = [];
  const opened = (o, { at, up } = {}) => {
    const d = el('div', 'mock', S(o)), f = d.firstChild, list = el('div', 'crumb-list'), s = f.querySelector('select'); f.append(list); fillList(list, s); if (up) list.dataset.up = '';
    d.rows = () => [...list.querySelectorAll('[role="option"]')]; d.list = list; d.select = s;
    d.to = (i, jump) => moveTo(list, i === undefined ? null : d.rows()[i], jump);
    d.open = yes => { f.toggleAttribute('data-open', yes); list.toggleAttribute('data-open', yes); };
    d.open(true); all.push(() => d.to(at, true)); return d;
  };
  const tall = t => { t.querySelector('.scene').classList.add('tall'); return t; };
  requestAnimationFrame(() => all.forEach(f => f()));

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`;
  const usage = [
    [m(S({ label: 'Month it ends', list: MONTHS, value: 'March' })), 'Length', 'About 5 to 15 options, such as months.', 'Don’t use it for more than 15. Combobox finds an option by typing any word in it.'],
    [m(S({ label: 'Role', list: ROLES, placeholder: 'Choose a role' })), 'Prompt', `Pass ${chip('placeholder')} when there’s no safe default.`, 'Don’t add an empty option for it. People could choose it, and it would show in the list.'],
    [m(S({ label: 'Type of work', list: WORK, placeholder: 'Choose a type' })), 'Groups', `Put related options in an ${chip('optgroup')}.`, 'Don’t use a disabled option as a title. It looks like an option that can’t be chosen.'],
    [m(`<div class="in-row">${S({ label: 'Show', list: ['All feedback'], hide: true, size: 'small' })}</div>`), 'Hidden label', `Pass ${chip('hideLabel')} for a filter whose options explain it.`, `Don’t use ${chip('placeholder')} as the label. It’s gone once something is chosen.`],
    [m(S({ label: 'Role', list: ROLES, value: 'Viewer' })), 'One answer', 'Only one option can be chosen.', `Don’t pass ${chip('multiple')}. It isn’t supported. Use Checkbox.`],
    [m(S({ label: 'Role', list: ROLES, placeholder: 'Choose a role' })), 'Background', 'Put it on a card.', 'Don’t put it straight on the page. The field’s fill is too close to the page colour.'],
  ];
  const similar = similarTiles('Select', [
    [m(S({ label: 'Month it ends', list: ['March'] })), 'Select', '', 'One of about 5 to 15 options, such as months'],
    [m(C({ label: 'Client', text: 'Harbour Swim Club' })), 'Combobox', '', 'One of more than 15 options, found by typing'],
    [m(R({ label: 'Send the files by', list: ['Email', 'Download link'], on: 0 })), 'Radio', '', 'One of 2 to 4 options, all visible'],
    [m(`<div class="file-row">${svg('<path d="M4 2.500h5L12.500 6v6A1.500 1.500 0 0 1 11 13.500H5A1.500 1.500 0 0 1 3.500 12V4A1.500 1.500 0 0 1 5 2.500zM9 2.500V6h3.500"/>')}<span>Logo final.pdf</span>${M({ dots: true, list: [] })}</div>`), 'Menu', '', 'A list of actions, such as Rename and Delete'],
  ]);

  // Every state
  const Q = { label: 'Role', list: ROLES, placeholder: 'Choose a role', hide: true }, F = o => () => S({ ...Q, ...o });
  const states = stateTiles(['one'], [
    ['Default', 'Nothing is chosen, so the placeholder shows', [], F()],
    ['Chosen', 'An option has been chosen', ['value', 'defaultValue'], F({ value: 'Viewer' })],
    ['Hover', 'The pointer is over it', [], F({ look: 'hover' })],
    ['Focus', 'Keyboard focus, or just used', [], F({ look: 'focus' })],
    ['Open', 'The list is showing. A tick marks the chosen option', [], () => opened({ ...Q, value: 'Viewer' }, { at: 1 }), 'tall'],
    ['Open, no room below', 'The list opens above the field', [], () => opened({ ...Q, value: 'Viewer' }, { at: 1, up: true }), 'tall low'],
    ['Error', 'The value is invalid', ['required', 'error'], F({ error: EMPTY })],
    ['Disabled', 'Not interactive', ['disabled'], F({ value: 'Viewer', off: true })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const say = (d, v) => { d.select.value = v; d.rows().forEach(r => r.setAttribute('aria-selected', String(r.option.selected))); };
  const wrap = (html, d = el('div', 'mock', html)) => { d.f = d.querySelector('.crumb-field'); d.api = select(d.f); return d; }, focus = (d, on) => on ? d.f.dataset.look = 'focus' : delete d.f.dataset.look;
  const again = async d => { delete d.list.dataset.picked; d.open(false); await rest(700); }, scroll = async (list, to) => { const from = list.scrollTop, t0 = performance.now(), time = 900 * slow(); for (let p = 0; p < 1;) { await new Promise(requestAnimationFrame); p = Math.min(1, (performance.now() - t0) / time); list.scrollTop = from + (to - from) * p * p * (3 - 2 * p); } };
  const months = opened({ label: 'Month', list: MONTHS, value: 'January', hide: true, size: 'small' }, { at: 0 }); months.list.classList.add('long');
  const SHORT = [['Brand', ['Logo', 'Guidelines']], ['Digital', ['Website', 'App', 'Social posts']]], form = beside(S({ ...Q, hide: false, error: EMPTY, look: 'focus' }), 'Save'); wrap('', form);
  const behaviour = behaviourTiles([
    ['Opening it', 'The arrow flips, and the list moves down from the field. With no room below, it moves up.', opened({ label: 'Role', list: ROLES, value: 'Viewer' }, { at: 0 }), async d => { await again(d); d.open(true); await rest(500); }, 'tall'],
    ['Moving through the list', 'The highlight slides from one option to the next.', opened({ label: 'Role', list: ROLES, value: 'Viewer' }, { at: 2 }), async d => { d.to(0); await rest(800); for (const i of [1, 2]) { d.to(i); await rest(450); } }, 'tall'],
    ['Typing a letter', 'It finds an option by its first letters. J finds Jess, and J again finds Jon.', ...keyed(opened({ label: 'Designer', list: ['Jess', 'Kim', 'Jon'], value: 'Kim' }, { at: 2 }), '<kbd>J</kbd>', async (d, k) => { k.lift(); d.to(1); await rest(900); await k.type(() => d.to(0)); await rest(900); await k.type(() => d.to(2)); await rest(500); }), 'tall roomy'],
    ['Choosing', 'The tick draws on the new choice while the list fades out.', opened({ label: 'Role', list: ROLES, value: 'Approver' }, { at: 2 }), async d => {
      await again(d); say(d, 'Viewer'); d.to(0, true); d.open(true); await rest(700); d.to(1); await rest(250); d.to(2); await rest(450);
      d.list.dataset.picked = ''; say(d, 'Approver'); d.open(false); await rest(900); d.open(true); await rest(300); }, 'tall roomy'],
    ['A long list', 'It scrolls after eight options. Half of one shows at the end, so it’s clear there’s more.', months, async d => { d.open(false); await rest(700); d.open(true); await rest(700); await scroll(d.list, d.list.scrollHeight - d.list.clientHeight); await rest(600); await scroll(d.list, 0); }, 'long'],
    ['Moving to another group', 'The highlight fades out of one group, and into the next.', opened({ label: 'Type of work', list: SHORT, value: 'Logo', hide: true, size: 'small' }, { at: 2 }), async d => { d.to(0); await rest(800); for (const i of [1, 2]) { d.to(i); await rest(600); } }, 'long'],
    ['Submitting it empty', 'The error shows only now. Focus moves to the first field with an error.', form, async d => { focus(d, false); d.api.setError(''); await rest(700); await press(d.send); d.api.setError(EMPTY); focus(d, true); await rest(400); }],
    ['Fixing the error', 'The error goes as soon as an option is chosen.', wrap(S({ ...Q, hide: false, description: 'You can change this later', value: 'Approver' })), async d => { d.api.input.value = ''; d.api.setError(EMPTY); await rest(1200); d.api.input.value = 'Approver'; d.api.setError(''); await rest(400); }],
  ]);

  return pageOf({
    top: { title: 'Select', lead: 'Choosing one option from a list, such as a role, a month or a status.', md: 'select.md', stage: paper, controls },
    add, usage,
    similar: ['Choose by the number of options.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [keys(space, enter), 'Opens the list. Pressed again, chooses the highlighted option'],
      [keys(DOWN, UP), 'Opens the list, and moves the highlight'],
      [tab, 'Chooses the highlighted option and moves to the next field'],
      [ESC, 'Closes the list without changing anything'],
      ['Screen readers', 'Read the label, the option and its place in the list'],
      ['Touch', 'Both sizes become 44 high, and the device’s own list opens'],
      ['High contrast', 'Adds outlines with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The list fades in without moving, and the highlight doesn’t slide'],
    ],
    props: [
      ['label', 'string', 'Required', 'Visible label, above the field'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
      ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
      ['description', 'ReactNode', null, 'Text under the field. An error replaces it'],
      ['placeholder', 'string', null, 'Shown while nothing is chosen. Without it, the first option is chosen'],
      ['children', '<option> | <optgroup>', 'Required', 'Native option and optgroup elements'],
      ['size', '"small" | "default"', '"default"', 'Height: 32 or 36'],
      ['error', 'string', null, 'Error message. Shows until the prop is cleared'],
      ['disabled', 'boolean', 'false', 'Disables the field'],
      ['required', 'boolean', 'false', 'Blocks form submission until an option is chosen'],
      ['defaultValue', 'string', null, 'Initial value (uncontrolled)'],
      ['value', 'string', null, 'Controlled value. Use with <code class="chip">onChange</code>'],
      ['onChange', '(event) => void', null, `Called when an option is chosen. Other select attributes are passed through, such as ${chip('name')}`],
      ['labels', '{ optional, empty }', 'English', 'Overrides the built-in text, for translation'],
    ],
  });
}
