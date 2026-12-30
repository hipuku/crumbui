import { keyed, KEYS, el, chip, tab, space, rest, similarTiles, stateTiles, behaviourTiles, press, beside, propParts, given, attr, noteCode, groupAbout, groupDescription, keepError, fourWays, imports, sheets, tag, safe, quote, key, pageOf } from '../site.js';
import { SG } from './segmented-control.js';
import { S } from './select.js';
import { G } from './checkbox.js';
import { radioGroup } from '../../src/radio/radio-html.js';

let count = 0;
const note = (id, kind, t, show) => `<div class="crumb-field-note" data-kind="${kind}" id="${id}-${kind}"${kind === 'error' ? ' aria-live="polite"' : ''}${show ? ' data-show' : ''}>${t ? `<span><span>${t}</span></span>` : ''}</div>`;
// list: [label, description, disabled]. on: which option, from 0. look: a state for all of them, or [which one, state]
export const R = ({ label, list, on = -1, look, description, wrong, off, required, size = 'default', hide, optional }) => {
  const id = 'r' + count++;
  const one = ([l, h, no], i) => `<div class="crumb-checkbox crumb-radio"${look && (!Array.isArray(look) || look[0] === i) ? ` data-look="${Array.isArray(look) ? look[1] : look}"` : ''}><label class="crumb-checkbox-row"><input type="radio" class="crumb-checkbox-input" name="${id}" id="${id}-${i}" value="${i}"${i === on ? ' checked' : ''}${no ? ' disabled' : ''}${required ? ' required' : ''} aria-labelledby="${id}-${i}-label"${h ? ` aria-describedby="${id}-${i}-description"` : ''}><span class="crumb-checkbox-box" aria-hidden="true"></span><span class="crumb-checkbox-words"><span id="${id}-${i}-label">${l}</span>${h ? `<span class="crumb-checkbox-description" id="${id}-${i}-description">${h}</span>` : ''}</span></label></div>`;
  return `<fieldset class="crumb-field crumb-checkbox-group crumb-radio-group"${size === 'default' ? '' : ` data-size="${size}"`}${wrong ? ' data-error' : ''}${off ? ' disabled' : ''}${wrong || description ? ` aria-describedby="${[description && `${id}-description`, wrong && `${id}-error`].filter(Boolean).join(' ')}"` : ''}><legend class="crumb-field-label"${hide ? ' data-hidden' : ''}>${label}${optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</legend>${description ? `<p class="crumb-group-description" id="${id}-description">${description}</p>` : ''}${list.map((o, i) => one([].concat(o), i)).join('')}${note(id, 'error', wrong, wrong)}</fieldset>`;
};

export default function () {
  const LABEL = 'Who can see this project', NONE = 'Choose one', NAMES = ['Only me', 'My studio', 'Anyone with the link', 'Anyone on the web'], VALUES = ['me', 'studio', 'link', 'web'];
  // The example at the top. The group's props, then the first option's. It starts on the defaults
  const set = { label: LABEL, hideLabel: false, optional: false, description: '', children: '3', defaultValue: 'studio', size: 'default', error: '', disabled: false }, one = { label: NAMES[0], description: '', disabled: false };
  const paper = el('div', 'paper from-top'), t = (s, k) => safe(s[k].trim()), n = () => Math.min(NAMES.length, Math.max(2, Math.round(parseFloat(set.children)) || 3)); let was = '';
  const draw = k => {
    const at = k === 'defaultValue' || !paper.firstChild ? VALUES.indexOf(set.defaultValue) : [...paper.querySelectorAll('input')].findIndex(i => i.checked), error = set.error.trim();
    paper.innerHTML = R({ label: t(set, 'label') || LABEL, hide: set.hideLabel, optional: set.optional, description: t(set, 'description'), list: NAMES.slice(0, n()).map((n, i) => i ? n : [t(one, 'label') || n, t(one, 'description'), one.disabled]), on: at, size: set.size, wrong: was && safe(was), off: set.disabled });
    const mine = radioGroup(paper.firstChild, { onError: keepError(error, () => mine) }); mine.setError(error); was = error;
  };
  const controls = propParts([
    { name: 'RadioGroup', set, list: [['label', null, LABEL], ['hideLabel'], ['optional'], ['description', null, null, 'You can change this later'], ['children', Number, '3', '3', [2, NAMES.length]], ['size', ['small', 'default']], ['error', null, null, 'Choose one'], ['disabled'], ['defaultValue', ['', ...VALUES]]], hints: { children: '2 to 4, or use Select', defaultValue: 'The value of any Radio' } },
    { name: 'Radio', note: 'The first one', set: one, list: [['label', null, NAMES[0]], ['description', null, null, 'Hidden from your team'], ['disabled']] },
  ], k => {
    // The one chosen at the start has to be one of the options
    const at = VALUES.indexOf(set.defaultValue); if (k === 'children' && at >= n()) controls.put('defaultValue', ''); if (k === 'defaultValue' && at >= n()) controls.put('children', String(at + 1));
    draw(k); add.draw();
  });
  const react = () => imports('Radio', 'RadioGroup') + tag('RadioGroup', [given(set, 'label') || attr('label', LABEL), 'name="access"', set.hideLabel && 'hideLabel', set.optional && 'optional', given(set, 'description'), set.defaultValue && `defaultValue="${set.defaultValue}"`, set.size !== 'default' && `size="${set.size}"`, given(set, 'error'), set.disabled && 'disabled'], NAMES.slice(0, n()).map((n, i) => `  <Radio ${[i ? `label="${n}"` : given(one, 'label') || attr('label', n), `value="${VALUES[i]}"`, !i && given(one, 'description'), !i && one.disabled && 'disabled'].filter(Boolean).join(' ')} />`).join('\n'));
  const html = () => {
    const description = quote(set.description.trim()), bad = quote(set.error.trim()), more = quote(one.description.trim());
    return `${sheets('text-field', 'checkbox', 'radio')}<fieldset class="crumb-field crumb-checkbox-group crumb-radio-group"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${bad ? ' data-error' : ''}${groupAbout(description, bad)}${set.disabled ? ' disabled' : ''}>\n  <legend class="crumb-field-label"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || LABEL)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</legend>\n${groupDescription(description)}  <div class="crumb-checkbox crumb-radio">\n    <label class="crumb-checkbox-row">\n      <input type="radio" class="crumb-checkbox-input" name="access" value="me"${more ? ' aria-labelledby="me-label" aria-describedby="me-description"' : ''}${set.defaultValue === 'me' ? ' checked' : ''}${one.disabled ? ' disabled' : ''}>\n      <span class="crumb-checkbox-box" aria-hidden="true"></span>\n      <span class="crumb-checkbox-words">\n        <span${more ? ' id="me-label"' : ''}>${quote(one.label.trim() || NAMES[0])}</span>\n${more ? `        <span class="crumb-checkbox-description" id="me-description">${more}</span>\n` : ''}      </span>\n    </label>\n  </div>\n  <!-- and the rest, with the same name${set.defaultValue && set.defaultValue !== 'me' ? `. The one with the value ${set.defaultValue} is checked` : ''} -->\n${noteCode('', bad)}</fieldset>`;
  };
  const add = fourWays('radio', react, html, 'Choosing needs no script. Errors need radio-html.js.', 'Includes the usage rules, such as when to use Select instead.', 'Installs as a package. Read the choice from event.target.value, the same as Select.');
  draw('defaultValue');

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`, SEND = 'Send the files by';
  const usage = [
    [m(R({ label: 'Paper size', list: ['A4', 'A3', 'A2'], on: 0 })), 'Length', '2 to 4 options, all visible.', 'Don’t use it for more. Select takes up one line.'],
    [m(R({ label: SEND, list: ['Email', 'Download link', 'Post'], on: 0 })), 'Column', 'Options go one under another. The dot moves up or down between them.', 'Don’t put them in a row with your own CSS. Use Segmented control.'],
    [m(R({ label: 'Best time to call', list: ['Morning', 'Afternoon', 'Any time'], on: 2 })), 'No answer', 'Add an option for it, such as “Any time”.', 'Don’t count on people clearing it. Pressing a chosen option again does nothing.'],
    [m(R({ label: 'Who can see it', list: ['Only me', 'My studio'], on: 1 })), 'First choice', `Set ${chip('defaultValue')} on RadioGroup, if one suits most people.`, `Don’t set ${chip('checked')} or ${chip('defaultChecked')} on a Radio. The group ignores them.`],
    [m(R({ label: SEND, list: [['Email', 'In a few minutes'], ['Post', 'In about a week']], on: 0 })), 'Description', `Pass ${chip('description')} to a Radio to explain that option.`, `Don’t explain one option in the group’s ${chip('description')}. That’s for all of them.`],
    [m(R({ label: SEND, list: ['Email', 'Download link'], look: [1, 'hover'] })), 'Space', 'Leave 12 clear on both sides. The hover colour reaches past the words.', 'Don’t put it right against an edge. The hover colour gets cut off.'],
  ];
  const similar = similarTiles('Radio', [
    [m(R({ label: SEND, list: ['Email', 'Download link'], on: 0 })), 'Radio', '', 'Only one of 2 to 4 options, all visible'],
    [m(S({ label: 'Month it ends', list: ['March'], value: 'March' })), 'Select', '', 'Only one of about 5 to 15 options'],
    [m(G({ label: 'Files to share', list: ['Logo', 'Guidelines'], on: ['Logo', 'Guidelines'] })), 'Checkbox', '', 'Any number of options'],
    [m(SG({ label: 'View', list: ['Day', 'Week', 'Month'], on: 1, full: true })), 'Segmented control', '', 'Switching a view, such as day, week and month'],
  ]);

  // Every state
  const F = o => () => R({ label: SEND, hide: true, list: ['Chosen', 'Not chosen'], on: 0, ...o });
  const states = stateTiles(['both'], [
    ['Default', 'No interaction', [], F()],
    ['Hover', 'The pointer is over one row', [], F({ look: [1, 'hover'] })],
    ['Pressed', 'One row is held down', [], F({ look: [1, 'press'] })],
    ['Focus', 'Keyboard focus on the chosen option', [], F({ look: [0, 'focus'] })],
    ['Error', 'Required, and nothing is chosen', ['required', 'error'], F({ on: -1, list: ['Not chosen', 'Not chosen'], wrong: NONE })],
    ['Disabled', 'No option is interactive', ['disabled'], F({ off: true })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const hold = (html, d = el('div', 'mock', html)) => { d.api = radioGroup(d.querySelector('.crumb-field')); d.dots = [...d.querySelectorAll('input')]; d.row = i => d.dots[i].closest('.crumb-radio'); d.clear = () => d.dots.forEach(i => { i.checked = false; }); d.press = async i => { await press(d.row(i)); d.dots[i].checked = true; d.api.setError(''); }; return d; };
  const Q = { label: SEND, list: ['Email', 'Download link', 'Post'], hide: true }, TWO = { ...Q, list: ['Email', 'Post'] }, form = hold('', beside(R({ ...TWO, wrong: NONE }), 'Send'));
  const skips = hold(R({ ...Q, list: ['Email', ['Download link', '', true], 'Post'], on: 2, look: [2, 'focus'] }));
  const behaviour = behaviourTiles([
    ['Choosing the first time', 'The blue fades in, and the dot grows.', hold(R({ ...Q, on: 0 })), async d => { d.clear(); await rest(800); await d.press(0); await rest(500); }],
    ['Changing the choice', 'The dot leaves towards the new option, and arrives there from the same side.', hold(R({ ...Q, on: 2 })), async d => { d.dots[0].checked = true; await rest(900); await d.press(2); await rest(500); }],
    ['Pressing it again', 'It stays chosen. A choice can’t be cleared.', hold(R({ ...Q, on: 0 })), async d => { await rest(200); await d.press(0); await rest(600); await d.press(0); await rest(300); }, 'mid-tall'],
    ['Skipping a disabled one', 'It can’t be chosen, and the arrow keys go past it.', ...keyed(skips, KEYS.down, async (d, k) => { const at = i => { [0, 2].forEach(n => { delete d.row(n).dataset.look; }); d.dots[i].checked = true; d.row(i).dataset.look = 'focus'; }; k.lift(); at(0); await rest(1000); await k.type(() => at(2)); await rest(500); }), 'mid-tall'],
    ['Submitting it empty', 'The circles turn red, and the error slides in under the last option.', form, async d => { d.api.setError(''); await rest(700); await press(d.send); d.api.setError(NONE); await rest(400); }],
    ['Fixing the error', 'The error goes as soon as one is chosen.', hold(R({ ...TWO, on: 0 })), async d => { d.clear(); d.api.setError(NONE); await rest(1200); await d.press(0); await rest(500); }],
  ]);

  const keys = (...k) => `<span class="row keys">${k.join('')}</span>`;
  return pageOf({
    top: { title: 'Radio', lead: 'Choosing only one of a few options, all of them visible.', md: 'radio.md', stage: paper, controls },
    add, usage, tall: true,
    similar: ['Choose by how many answers are allowed, and how many options there are.', similar],
    states: ['Each tile shows one that’s chosen, then one that isn’t. A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [keys(key('<path d="M8 3v10M4.5 9.5 8 13l3.5-3.5"/>', 'Down'), key('<path d="M8 13V3M4.5 6.5 8 3l3.5 3.5"/>', 'Up')), 'Moves to another option and chooses it'],
      [tab, 'Moves to the chosen option, or to the first one. Then moves out of the group'],
      [space, 'Chooses the option in focus, when nothing is chosen yet'],
      ['Screen readers', 'Read the group’s label, then the option, whether it’s chosen, and its place, such as 2 of 3'],
      ['Touch', 'Each row becomes 44 high, with 16 text'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The dot fades in without moving'],
    ],
    props: {
      RadioGroup: [
        ['label', 'string', 'Required', 'Visible label, above the options'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
        ['description', 'ReactNode', null, 'Text under the label. It stays when an error shows'],
        ['children', 'Radio', 'Required', 'The options, 2 to 4'],
        ['size', '"small" | "default"', '"default"', 'Height of each row: 32 or 36'],
        ['error', 'string', null, 'Error message. Shows until the prop is cleared'],
        ['disabled', 'boolean', 'false', 'Disables every option'],
        ['required', 'boolean', 'false', 'Blocks form submission until an option is chosen'],
        ['name', 'string', 'Auto-generated', 'Form field name'],
        ['onValueChange', '(value) => void', null, 'Called when an option is chosen'],
        ['labels', '{ optional, none }', 'English', 'Overrides the built-in text, for translation'],
        ['defaultValue', 'string', null, 'Initial value (uncontrolled). Without it, nothing is chosen'],
        ['value', 'string', null, 'Controlled value. Use with <code class="chip">onValueChange</code>'],
      ],
      Radio: [
        ['label', 'ReactNode', 'Required', 'Visible label'],
        ['value', 'string', 'Required', 'Value submitted with the form'],
        ['description', 'ReactNode', null, 'Text under the label'],
        ['disabled', 'boolean', 'false', 'Disables this option'],
      ],
    },
  });
}
