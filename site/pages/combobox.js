import { el, chip, tab, enter, rest, similarTiles, stateTiles, behaviourTiles, press, beside, propControls, given, attr, noteCode, aboutCode, keepError, fourWays, imports, sheets, tag, safe, quote, key, pageOf } from '../site.js';
import { fillList, moveTo } from '../../src/select/select-list.js';
import { textField } from '../../src/text-field/text-field-html.js';
import { T } from './text-field.js';
import { S } from './select.js';
import { combobox } from '../../src/combobox/combobox-html.js';
import { filterList } from '../../src/combobox/combo-list.js';

const CLIENTS = ['Alder Street Bakery', 'Bright Dental', 'Café Lune', 'Cedar & Pine', 'Corner Cycle Works', 'Fern Valley Wines', 'Fig Tree Studio', 'Golden Hour Films', 'Harbour Swim Club', 'Hazel Books', 'Kingfisher Kayaks', 'Little Door Theatre', 'Marrow Coffee', 'North Pier Surf', 'Oak & Ember', 'Paper Crane', 'Quiet Garden', 'Red Kite Law', 'Salt Road Pottery', 'Sunday Market', 'Tall Tree Dental', 'Three Rivers Rowing', 'Wattle Yoga', 'Wild Plum'];
const ZONES = [['Australia', ['Adelaide', 'Brisbane', 'Darwin', 'Hobart', 'Melbourne', 'Perth', 'Sydney']], ['Asia', ['Bangkok', 'Hong Kong', 'Jakarta', 'Manila', 'Mumbai', 'Seoul', 'Singapore', 'Tokyo']], ['Europe', ['Amsterdam', 'Berlin', 'Lisbon', 'London', 'Madrid', 'Paris', 'Rome', 'Stockholm']], ['Americas', ['Chicago', 'Denver', 'Los Angeles', 'Mexico City', 'New York', 'São Paulo', 'Toronto', 'Vancouver']]];
const PROMPT = 'Choose a client', MISSING = 'Not in the list', NONE = 'Nothing chosen yet';
// The HTML people start with: a Select with one more class
const start = o => S(o).replace('crumb-field crumb-select', 'crumb-field crumb-select crumb-combobox');
// The same after the script has run, held still for the tiles
export const C = ({ text = '', placeholder = PROMPT, off, ...o }) => {
  const d = el('div', '', start({ list: [], off, ...o })), s = d.querySelector('select'), i = el('input', 'crumb-field-input');
  for (const [k, v] of Object.entries({ id: s.id, type: 'text', placeholder: placeholder, value: text })) i.setAttribute(k, v); i.disabled = !!off; s.replaceWith(i); return d.innerHTML;
};

export default function () {
  // The example at the top. Every value is the prop's own, and it starts on the defaults
  const KINDS = { option: { label: 'Client', placeholder: PROMPT, list: CLIENTS }, optgroup: { label: 'Time zone', placeholder: 'Choose a city', list: ZONES } };
  const set = { label: 'Client', hideLabel: false, optional: false, placeholder: PROMPT, description: '', children: 'option', size: 'default', error: '', disabled: false, defaultValue: '' };
  const paper = el('div', 'paper from-top'), text = k => safe(set[k].trim()), base = () => KINDS[set.children]; let live, was = '', shown = 'option';
  const names = () => base().list.flatMap(o => Array.isArray(o) ? o[1] : o);
  const draw = k => {
    const chosen = k === 'defaultValue' || !live || shown !== set.children ? set.defaultValue : live.select.value, error = set.error.trim(); shown = set.children; live?.remove();
    paper.innerHTML = start({ label: text('label') || base().label, hide: set.hideLabel, optional: set.optional, placeholder: text('placeholder') || ' ', list: base().list, value: chosen, description: text('description'), size: set.size, error: was && safe(was), off: set.disabled });
    const mine = live = combobox(paper.firstChild, { onError: keepError(error, () => mine) }); live.setError(error); was = error;
  };
  const controls = propControls(set, k => {
    // Groups come with their own words, unless you've written some
    if (k === 'children') { const [a, b] = set.children === 'option' ? [KINDS.optgroup, KINDS.option] : [KINDS.option, KINDS.optgroup]; for (const w of ['label', 'placeholder']) if (set[w] === a[w]) controls.put(w, b[w]); set.defaultValue = ''; controls.choices('defaultValue', ['', ...names()]); }
    draw(k); add.draw();
  }, [['label', null, () => base().label], ['hideLabel'], ['optional'], ['description', null, null, 'You can change this later'], ['placeholder', null, null, 'Choose a client'], ['children', ['option', 'optgroup']], ['size', ['small', 'default']], ['error', null, null, 'Choose a client'], ['disabled'], ['defaultValue', ['', ...names()]]], { defaultValue: 'The value of any option' });
  // Long lists are cut short in the code, with a note
  const first = (l, n) => [...l.slice(0, n), ...l.slice(n).filter(o => o === set.defaultValue)], lines = (pad, note, on) => { const l = set.children === 'option' ? first(CLIENTS, 3).map(o => `${pad}<option${on === o ? ' selected' : ''}>${o.replace('&', '&amp;')}</option>`) : ZONES.filter(([, o], i) => set.defaultValue ? o.includes(set.defaultValue) : !i).flatMap(([g, o]) => [`${pad}<optgroup label="${g}">`, ...first(o, 2).map(x => `${pad}  <option${on === x ? ' selected' : ''}>${x}</option>`), `${pad}</optgroup>`]); return [...l, pad + note].join('\n'); };
  const react = () => imports('Combobox') + tag('Combobox', [given(set, 'label') || attr('label', base().label), set.hideLabel && 'hideLabel', set.optional && 'optional', given(set, 'description'), given(set, 'placeholder'), set.size !== 'default' && `size="${set.size}"`, given(set, 'error'), set.disabled && 'disabled', set.defaultValue && `defaultValue="${set.defaultValue}"`], lines('  ', '{/* and the rest */}'));
  const html = () => {
    const description = quote(set.description.trim()), bad = quote(set.error.trim());
    return `${sheets('spinner', 'text-field', 'select', 'combobox')}<div class="crumb-field crumb-select crumb-combobox"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${bad ? ' data-error' : ''}>\n  <label class="crumb-field-label" for="it"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || base().label)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label>\n  <div class="crumb-field-box">\n    <select class="crumb-field-input" id="it"${aboutCode(description, bad)}${set.disabled ? ' disabled' : ''}>\n      <option value="" hidden>${quote(set.placeholder.trim())}</option>\n${lines('      ', '<!-- and the rest -->', set.defaultValue)}\n    </select>\n    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>\n  </div>\n${noteCode(description, bad)}</div>`;
  };
  const add = fourWays('combobox', react, html, 'The same HTML as Select, plus the class crumb-combobox. Finding needs combobox-html.js. Without it, this is a normal select.', 'Includes the usage rules, such as when to use Select instead.', 'Installs as a package. The props are the same as Select’s, so one can replace the other.');
  draw();

  // A field with its list open, held still inside a small card
  const all = [];
  const opened = (o, { list: names, query = '', at, chosen } = {}) => {
    const d = el('div', 'mock', C({ label: 'Client', text: query, ...o })), f = d.firstChild, list = el('div', 'crumb-list'), s = document.createElement('select'); s.innerHTML = names.map(n => `<option${n === chosen ? ' selected' : ''}>${n}</option>`).join(''); if (!chosen) s.selectedIndex = -1;
    f.append(list); fillList(list, s); d.list = list; d.input = f.querySelector('input'); d.select = s;
    d.rows = () => [...list.querySelectorAll('[role="option"]:not([hidden])')];
    d.to = (i, jump) => moveTo(list, i === undefined ? null : d.rows()[i], jump);
    d.find = q => { d.input.value = q; filterList(list, q); d.to(q ? 0 : undefined, true); };
    d.open = yes => { f.toggleAttribute('data-open', yes); list.toggleAttribute('data-open', yes); };
    d.open(true); all.push(() => { if (query) d.find(query); d.to(at, true); }); return d;
  };
  const tall = t => { t.querySelector('.scene').classList.add('tall'); return t; };
  requestAnimationFrame(() => all.forEach(f => f()));

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`, HARBOUR = 'Harbour Swim Club';
  const usage = [
    [m(C({ label: 'Client', text: HARBOUR })), 'Length', 'More than 15 options, such as clients or cities.', 'Don’t use it for a few options. Select needs no typing.'],
    [m(C({ label: 'Client' })), 'Prompt', 'Say what to choose, such as “Choose a client”.', 'Don’t use it as a search box. Text that isn’t in the list is an error. Use a search Text field.'],
    [m(C({ label: 'Client', text: 'Harbor Swim', error: MISSING })), 'Answers', 'The answer has to be in the list.', 'Don’t use it to add new answers. They’re an error, and nothing gets sent. Use Text field.'],
    [m(C({ label: 'Time zone', text: 'Melbourne' })), 'Loading', 'Have all the options on the page from the start. Up to 1,000 is fine.', 'Don’t load them while people type. That isn’t supported yet.'],
    [m(C({ label: 'Client', text: 'Bright Dental' })), 'Changes', `${chip('onChange')} runs once an option is chosen.`, 'Don’t use it to follow each letter. It doesn’t run while people type.'],
    [m(C({ label: 'Client', text: 'Hazel Books' })), 'One answer', 'Only one option can be chosen.', `Don’t pass ${chip('multiple')}. It isn’t supported yet.`],
  ];
  const similar = similarTiles('Combobox', [
    [m(C({ label: 'Client', text: 'Harbour' })), 'Combobox', '', 'One of more than 15 options, such as clients or cities'],
    [m(S({ label: 'Month it ends', list: ['March'] })), 'Select', '', 'One of about 5 to 15 options, such as months'],
    [m(T({ label: 'Brand name', value: 'Harbour' })), 'Text field', '', 'Any answer, not only ones from a list'],
  ]);

  // Every state
  const FEW = ['Bright Dental', 'Hazel Books', 'Tall Tree Dental'], Q = { label: 'Client', hide: true }, F = o => () => C({ ...Q, ...o });
  const states = stateTiles(['one'], [
    ['Default', 'Nothing is chosen, so the placeholder shows', [], F()],
    ['Chosen', 'An option has been chosen', ['value', 'defaultValue'], F({ text: HARBOUR })],
    ['Hover', 'The pointer is over it', [], F({ look: 'hover' })],
    ['Focus', 'The field has focus', [], F({ text: 'Har', look: 'focus' })],
    ['Open', 'The list is filtered. Matching letters stay dark', [], () => opened({ ...Q, look: 'focus' }, { list: FEW, query: 'dental', at: 0 }), 'tall'],
    ['No matches', 'No option matches the text', [], () => opened({ ...Q, look: 'focus' }, { list: FEW, query: 'dentist' }), 'tall'],
    ['Error', 'The value is invalid', ['required', 'error'], F({ text: 'Harbor Swim', error: MISSING })],
    ['Disabled', 'Not interactive', ['disabled'], F({ text: HARBOUR, off: true })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const type = async (d, word) => { for (let i = 1; i <= word.length; i++) { d.find(word.slice(0, i)); await rest(110); } };
  const field = d => { d.f = d.querySelector('.crumb-field'); d.api = textField(d.f); return d; }, focus = (d, on) => on ? d.f.dataset.look = 'focus' : delete d.f.dataset.look;
  const finds = (list, query) => [opened({}, { list, query, at: 0 }), async d => { d.find(''); await rest(900); await type(d, query); await rest(500); }, 'tall'];
  const HELP = 'You can change this later', left = field(opened({ text: 'Harbor', error: MISSING, description: HELP }, { list: FEW })), form = field(beside(C({ label: 'Client', error: NONE, look: 'focus' }), 'Save'));
  { const box = left.f.querySelector('.crumb-field-box'); box.style.position = 'relative'; box.append(left.list); }   // so it opens over the description, as the real one does
  left.open(false);
  const behaviour = behaviourTiles([
    ['Opening it', 'The arrow flips, and the list moves down from the field. With no room below, it moves up.', opened({}, { list: FEW }), async d => { d.open(false); await rest(700); d.open(true); await rest(500); }, 'tall'],
    ['Typing a word', 'The list gets shorter. It looks at the start of every word, then inside words if nothing starts that way.', ...finds(FEW, 'dental')],
    ['Typing several words', 'Each one starts a word, so “ha sw” finds Harbour Swim Club.', ...finds(['Harbour Swim Club', 'Hazel Books', 'Salt Road Pottery'], 'ha sw')],
    ['Leaving out accents', 'Accents and capitals aren’t needed. “cafe” finds Café Lune.', ...finds(['Café Lune', 'Cedar & Pine', 'Corner Cycle Works'], 'cafe')],
    ['Finding nothing', 'The list says so, and the entry stays.', ...finds(FEW, 'dentist')],
    ['Choosing', 'The name fills the field, and the tick draws while the list fades out.', opened({ text: 'Tall Tree Dental' }, { list: FEW, chosen: 'Tall Tree Dental', at: 2 }), async d => {
      const tick = on => d.list.querySelectorAll('[role="option"]')[2].setAttribute('aria-selected', String(on));
      delete d.list.dataset.picked; tick(false); d.find('dental'); await rest(800); d.to(1); await rest(450);
      d.list.dataset.picked = ''; tick(true); d.input.value = 'Tall Tree Dental'; d.open(false); await rest(900); filterList(d.list, ''); d.to(2, true); d.open(true); await rest(300); }, 'tall'],
    ['Leaving the field', 'A full name is chosen, even without pressing it. Anything else stays, with an error.', left, async d => { d.api.setError(''); d.find('Harbor'); focus(d, true); d.open(true); await rest(1200); d.open(false); focus(d, false); d.api.setError(MISSING); await rest(400); }],
    ['Submitting it empty', 'The error shows only now, and goes once something is typed. Focus moves to the first field with an error.', form, async d => { focus(d, false); d.api.setError(''); await rest(700); await press(d.send); d.api.setError(NONE); focus(d, true); await rest(400); }],
  ]);

  const keys = (...k) => `<span class="row keys">${k.join('')}</span>`;
  return pageOf({
    top: { title: 'Combobox', lead: 'Finding one option in a long list by typing, such as a client, a city or a country.', md: 'combobox.md', stage: paper, controls },
    add, usage,
    similar: ['Choose by the number of options.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [keys(key('<path d="M8 3v10M4.5 9.5 8 13l3.5-3.5"/>', 'Down'), key('<path d="M8 13V3M4.5 6.5 8 3l3.5 3.5"/>', 'Up')), 'Opens the list, and moves the highlight'],
      [enter, 'Chooses the highlighted option'],
      [tab, 'Chooses the highlighted option and moves to the next field'],
      [key('<path d="M4.5 4.5h7v7M11.5 4.5l-7 7"/>', 'Escape'), 'Closes the list and puts back the last choice'],
      ['Screen readers', 'Read the label and the highlighted option, and how many match after a pause in typing'],
      ['Touch', 'Both sizes become 44 high. The list stays above the keyboard'],
      ['High contrast', 'Adds outlines with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The list changes height at once, and the highlight doesn’t slide'],
    ],
    props: [
      ['label', 'string', 'Required', 'Visible label, above the field'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
      ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
      ['description', 'ReactNode', null, 'Text under the field. An error replaces it'],
      ['placeholder', 'string', null, 'Shown while nothing is chosen, such as “Choose a client”'],
      ['children', '<option> | <optgroup>', 'Required', 'Native option and optgroup elements'],
      ['size', '"small" | "default"', '"default"', 'Height: 32 or 36'],
      ['error', 'string', null, 'Error message. Shows until the prop is cleared'],
      ['disabled', 'boolean', 'false', 'Disables the field'],
      ['required', 'boolean', 'false', 'Blocks form submission until an option is chosen'],
      ['defaultValue', 'string', null, 'Initial value (uncontrolled)'],
      ['value', 'string', null, 'Controlled value. Use with <code class="chip">onChange</code>'],
      ['onChange', '(event) => void', null, `Called when an option is chosen, not on every keystroke. Other select attributes are passed through, such as ${chip('name')}`],
      ['labels', '{ optional, empty, missing, none, count }', 'English', 'Overrides the built-in text, for translation'],
    ],
  });
}
