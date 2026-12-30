import { el, chip, tab, space, rest, similarTiles, stateTiles, behaviourTiles, press, beside, propControls, componentPick, given, attr, noteCode, groupAbout, groupDescription, keepError, fourWays, imports, sheets, tag, safe, quote, pageOf } from '../site.js';
import { R } from './radio.js';
import { WG } from './switch.js';
import { checkbox, checkboxGroup } from '../../src/checkbox/checkbox-html.js';

let count = 0;
const BOX = '<span class="crumb-checkbox-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="crumb-checkbox-tick" d="M3.5 8.5 L6.5 11.5 L12.5 5" pathLength="100"/><path class="crumb-checkbox-line" d="M4 8 L12 8" pathLength="100"/></svg></span>';
const error = (id, t) => `<div class="crumb-field-note" data-kind="error" id="${id}-error" aria-live="polite"${t ? ' data-show' : ''}>${t ? `<span><span>${t}</span></span>` : ''}</div>`;
// One checkbox. `row` is one inside a group
export const K = ({ label, description, on, some, off, wrong, size = 'default', look, row, all, name, hide }) => {
  const id = 'k' + count++;
  return `<div class="${row ? '' : 'crumb-field '}crumb-checkbox"${size === 'default' ? '' : ` data-size="${size}"`}${wrong ? ' data-error' : ''}${look ? ` data-look="${look}"` : ''}${all ? ' data-all' : ''}${some ? ' data-some' : ''}><label class="crumb-checkbox-row"${hide ? ' data-hide-label' : ''}><input type="checkbox" class="crumb-checkbox-input" id="${id}"${name ? ` name="${name}"` : ''}${on ? ' checked' : ''}${off ? ' disabled' : ''}${wrong ? ' aria-invalid="true"' : ''} aria-labelledby="${id}-label"${description ? ` aria-describedby="${id}-description"` : ''}>${BOX}<span class="crumb-checkbox-words"><span id="${id}-label">${label}</span>${description ? `<span class="crumb-checkbox-description" id="${id}-description">${description}</span>` : ''}</span></label>${row ? '' : error(id, wrong)}</div>`;
};
// list: labels, or what K takes for one of them
export const G = ({ label, list, on = [], all, description, wrong, off, required, size = 'default', optional, hide }) => {
  const id = 'g' + count++;
  return `<fieldset class="crumb-field crumb-checkbox-group"${size === 'default' ? '' : ` data-size="${size}"`}${required ? ' data-required' : ''}${wrong ? ' data-error' : ''}${off ? ' disabled' : ''}${wrong || description ? ` aria-describedby="${[description && `${id}-description`, wrong && `${id}-error`].filter(Boolean).join(' ')}"` : ''}><legend class="crumb-field-label"${hide ? ' data-hidden' : ''}>${label}${optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</legend>${description ? `<p class="crumb-group-description" id="${id}-description">${description}</p>` : ''}${all ? K({ label: all, row: true, all: true, on: on.length === list.length }) : ''}${list.map(l => K({ row: true, name: 'files', ...(typeof l === 'string' ? { label: l, on: on.includes(l) } : l) })).join('')}${error(id, wrong)}</fieldset>`;
};
const some = d => { d.querySelectorAll('[data-some] input').forEach(i => { i.indeterminate = true; }); return d; };   // partly ticked can only be set by a script

export default function () {
  const LABEL = 'Email me about new feedback', EMPTY = 'Tick this to continue', NONE = 'Choose at least one', FILES = ['Logo', 'Guidelines', 'Packaging'], MORE = [...FILES, 'Website', 'Social posts', 'Signage'], GROUP = 'Files to share';
  // The example at the top. Each component has its own props, and starts on the defaults
  const one = { label: LABEL, hideLabel: false, description: '', size: 'default', defaultChecked: false, indeterminate: false, error: '', disabled: false }, several = { label: GROUP, hideLabel: false, optional: false, description: '', children: '3', selectAll: '', size: 'default', error: '', disabled: false };
  const paper = el('div', 'paper from-top'), t = (set, k) => safe(set[k].trim()), files = () => MORE.slice(0, Math.min(MORE.length, Math.max(1, Math.round(parseFloat(several.children)) || 3))); let live, was = '', shown = '';
  const draw = () => {
    const single = which.now() === 'Checkbox', set = single ? one : several, error = set.error.trim(), same = shown === which.now(); if (!same) was = error; shown = which.now();
    const ticked = !single && same ? [...paper.querySelectorAll('[name="files"]:checked')].map(i => i.closest('label').textContent.trim()) : ['Logo'], old = was && safe(was);
    paper.innerHTML = single ? K({ label: t(set, 'label') || LABEL, hide: set.hideLabel, description: t(set, 'description'), size: set.size, on: set.defaultChecked, some: set.indeterminate, wrong: old, off: set.disabled })
      : G({ label: t(set, 'label') || GROUP, hide: set.hideLabel, optional: set.optional, description: t(set, 'description'), all: t(set, 'selectAll'), list: files(), on: ticked, size: set.size, wrong: old, off: set.disabled });
    some(paper); const mine = live = (single ? checkbox : checkboxGroup)(paper.firstChild, { onError: keepError(error, () => mine) }); live.setError(error); was = error;
    // The prop decides, so pressing it doesn't change the line
    if (single && set.indeterminate) paper.querySelector('input').addEventListener('change', e => { e.target.indeterminate = true; });
  };
  const change = () => { draw(); add.draw(); };
  const which = componentPick({
    Checkbox: propControls(one, change, [['label', null, LABEL], ['hideLabel'], ['description', null, null, 'One email a day at most'], ['size', ['small', 'default']], ['defaultChecked'], ['indeterminate'], ['error', null, null, 'Tick this to continue'], ['disabled']]),
    CheckboxGroup: propControls(several, change, [['label', null, GROUP], ['hideLabel'], ['optional'], ['description', null, null, 'The client gets a link'], ['children', Number, '3', '3', [1, MORE.length]], ['size', ['small', 'default']], ['error', null, null, NONE], ['disabled'], ['selectAll']], { children: 'Any number. Up to 6 here', selectAll: 'Label of one that ticks all' }),
  }, change);
  const react = () => which.now() === 'Checkbox'
    ? imports('Checkbox') + tag('Checkbox', [given(one, 'label') || attr('label', LABEL), one.hideLabel && 'hideLabel', given(one, 'description'), one.size !== 'default' && `size="${one.size}"`, one.defaultChecked && 'defaultChecked', one.indeterminate && 'indeterminate', given(one, 'error'), one.disabled && 'disabled'])
    : imports('Checkbox', 'CheckboxGroup') + tag('CheckboxGroup', [given(several, 'label') || attr('label', GROUP), several.hideLabel && 'hideLabel', several.optional && 'optional', given(several, 'description'), given(several, 'selectAll'), several.size !== 'default' && `size="${several.size}"`, given(several, 'error'), several.disabled && 'disabled'], files().map((f, i) => `  <Checkbox label="${f}" name="files" value="${f.toLowerCase().replace(' ', '-')}"${i ? '' : ' defaultChecked'} />`).join('\n'));
  const htmlRow = (pad, label, attrs, { description, hide, id } = {}) => `${pad}<label class="crumb-checkbox-row"${hide ? ' data-hide-label' : ''}>\n${pad}  <input type="checkbox" class="crumb-checkbox-input"${attrs}>\n${pad}  <span class="crumb-checkbox-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="crumb-checkbox-tick" d="M3.5 8.5 L6.5 11.5 L12.5 5" pathLength="100"/><path class="crumb-checkbox-line" d="M4 8 L12 8" pathLength="100"/></svg></span>\n${pad}  <span class="crumb-checkbox-words">\n${pad}    <span${id ? ` id="${id}"` : ''}>${label}</span>\n${description ? `${pad}    <span class="crumb-checkbox-description" id="it-description">${description}</span>\n` : ''}${pad}  </span>\n${pad}</label>`;
  const script = text => `\n\n<script type="module">\n${text}\n</script>`;
  const html = () => {
    const single = which.now() === 'Checkbox', set = single ? one : several, description = quote(set.description.trim()), bad = quote(set.error.trim()), size = set.size === 'default' ? '' : ` data-size="${set.size}"`, css = sheets('text-field', 'checkbox');
    if (single) return `${css}<div class="crumb-field crumb-checkbox"${size}${bad ? ' data-error' : ''}>\n${htmlRow('  ', quote(set.label.trim() || LABEL), `${description ? ' aria-labelledby="it-label"' : ''}${description || bad ? ` aria-describedby="${[description && 'it-description', bad && 'it-error'].filter(Boolean).join(' ')}"` : ''}${bad ? ' aria-invalid="true"' : ''}${set.defaultChecked ? ' checked' : ''}${set.disabled ? ' disabled' : ''}`, { description, hide: set.hideLabel, id: description && 'it-label' })}\n${noteCode('', bad)}</div>${set.indeterminate ? script('  document.querySelector(".crumb-checkbox-input").indeterminate = true') : ''}`;
    const all = quote(set.selectAll.trim());
    return `${css}<fieldset class="crumb-field crumb-checkbox-group"${size}${bad ? ' data-error' : ''}${groupAbout(description, bad)}${set.disabled ? ' disabled' : ''}>\n  <legend class="crumb-field-label"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || GROUP)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</legend>\n${groupDescription(description)}${all ? `  <div class="crumb-checkbox" data-all>\n${htmlRow('    ', all, '')}\n  </div>\n` : ''}  <div class="crumb-checkbox">\n${htmlRow('    ', FILES[0], ' name="files" value="logo" checked')}\n  </div>\n${files().length > 1 ? '  <!-- and the rest -->\n' : ''}${noteCode('', bad)}</fieldset>`;
  };
  const add = fourWays('checkbox', react, html, 'One checkbox needs no script. Errors and the All checkbox need checkbox-html.js.', 'Includes the usage rules, such as when to use Switch instead.', 'Installs as a package. Accepts every checkbox attribute, such as name, checked and required.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`;
  const usage = [
    [m(K({ label: LABEL, on: true })), 'Checkbox', 'Yes or no, in a form that gets sent.', 'Don’t use it for a setting that changes as soon as it’s pressed. Use Switch.'],
    [m(G({ label: GROUP, list: FILES, on: ['Logo'] })), 'CheckboxGroup', `Related choices. Set ${chip('size')} and ${chip('error')} on the group.`, 'Don’t set them on each Checkbox inside. The group ignores them.'],
    [m(G({ label: GROUP, list: FILES.slice(0, 2), on: FILES.slice(0, 2), all: 'All files' })), 'All', `Pass ${chip('selectAll')}. It ticks the others, and shows a line when only some are ticked.`, `Don’t build your own with ${chip('indeterminate')}.`],
    [m(G({ label: GROUP, list: FILES, wrong: NONE })), 'Required', `Pass ${chip('required')} to the group, so at least one has to be ticked.`, 'Don’t pass it to each Checkbox. Then every one of them has to be ticked.'],
    [m(`<div class="file-row">${K({ label: 'Choose Logo final.pdf', hide: true, on: true })}<span>Logo final.pdf</span></div>`), 'Hidden label', `Pass ${chip('hideLabel')} in a table or a list, where the row explains it.`, `Don’t leave ${chip('label')} out. Screen readers still read it.`],
    [m(K({ label: LABEL, look: 'hover' })), 'Space', 'Leave 12 clear on both sides. The hover colour reaches past the words.', 'Don’t put it right against an edge. The hover colour gets cut off.'],
  ];
  const similar = similarTiles('Checkbox', [
    [m(G({ label: GROUP, list: ['Logo', 'Guidelines'], on: ['Logo', 'Guidelines'] })), 'Checkbox', '', 'Any number of options, or one yes or no in a form'],
    [m(R({ label: 'Send the files by', list: ['Email', 'Download link'], on: 0 })), 'Radio', '', 'Only one of 2 to 4 options'],
    [m(WG({ label: 'Settings', hide: true, list: [['Comments', '', true], ['Downloads']] })), 'Switch', '', 'A setting that changes as soon as it’s pressed'],
  ]);

  // Every state
  const F = (o, first) => () => some(el('div', 'mock', G({ label: GROUP, hide: true, list: [{ label: 'Unticked', ...o, ...first }, { label: 'Ticked', on: true, ...o }, { label: 'Partly ticked', on: true, some: true, ...o }] })));
  const states = stateTiles(['selectAll'], [
    ['Default', 'No interaction', [], F()],
    ['Hover', 'The pointer is over one row', [], F({}, { look: 'hover' })],
    ['Pressed', 'One row is held down', [], F({}, { look: 'press' })],
    ['Focus', 'Keyboard focus on one row', [], F({}, { look: 'focus' })],
    ['Error', 'Required, and nothing is ticked', ['required', 'error'], () => G({ label: GROUP, hide: true, wrong: NONE, list: ['Unticked', 'Unticked', 'Unticked'] })],
    ['Disabled', 'Not interactive', ['disabled'], F({ off: true })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const hold = (html, d = some(el('div', 'mock', html))) => { const f = d.querySelector('.crumb-field'); d.api = (f.matches('fieldset') ? checkboxGroup : checkbox)(f); d.boxes = [...d.querySelectorAll('input')]; d.press = i => press(d.boxes[i].closest('.crumb-checkbox')).then(() => d.boxes[i].click()); return d; };
  const group = (on, list = FILES) => hold(G({ label: GROUP, list, on, all: 'All files', hide: true })), set = (d, on) => { d.boxes.slice(1).forEach((b, i) => { b.checked = on.includes(i); }); d.api.sync(); };
  const form = hold('', beside(K({ label: 'These are final', wrong: EMPTY }), 'Share'));
  const behaviour = behaviourTiles([
    ['Ticking it', 'Blue grows from the middle, then the tick draws. The whole row can be pressed, including the words.', hold(K({ label: LABEL, on: true })), async d => { d.boxes[0].checked = false; await rest(800); await d.press(0); await rest(600); }, 'tall-group'],
    ['Ticking all of them', 'They tick one after another, from the top. Pressed again, it clears them.', group(FILES), async d => { set(d, []); await rest(800); await d.press(0); await rest(900); }, 'tall-group'],
    ['Clearing one of them', 'The tick on All files flattens into a line.', group(FILES.slice(0, 2)), async d => { set(d, [0, 1, 2]); await rest(900); await d.press(3); await rest(500); }, 'tall-group'],
    ['With one disabled', 'It stays as it is when All files is pressed.', group([FILES[0], FILES[2]], [FILES[0], { label: FILES[1], off: true }, FILES[2]]), async d => { set(d, []); await rest(800); await d.press(0); await rest(900); }, 'tall-group'],
    ['Submitting it unticked', 'The box turns red, and the error lines up with the words.', form, async d => { d.api.setError(''); await rest(700); await press(d.send); d.api.setError(EMPTY); await rest(400); }],
    ['Fixing the error', 'The error goes as soon as it’s ticked.', hold(K({ label: 'I agree to the terms', on: true })), async d => { d.boxes[0].checked = false; d.api.setError(EMPTY); await rest(1200); await d.press(0); await rest(500); }],
  ]);

  return pageOf({
    top: { title: 'Checkbox', lead: 'Choosing any number of options, or saying yes to one thing, such as terms.', md: 'checkbox.md', stage: paper, controls: which.controls, which: which.which },
    add, usage, tall: true,
    similar: ['Choose by how many answers are allowed, and when the change happens.', similar],
    states: ['Each tile shows it unticked, ticked and partly ticked. A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [space, 'Ticks it, or clears it'],
      [tab, 'Moves to the next checkbox'],
      ['Screen readers', 'Read the label, whether it’s ticked, then the description. In a group, they read its name first'],
      ['Touch', 'Each row becomes 44 high, with 16 text'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The blue and the tick fade in without moving'],
    ],
    props: {
      Checkbox: [
        ['label', 'ReactNode', 'Required', 'Visible label. Can include a link'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['description', 'ReactNode', null, 'Text under the label'],
        ['size', '"small" | "default"', '"default"', 'Height: 32 or 36. In a group, set it on the group'],
        ['defaultChecked', 'boolean', 'false', 'Initial state (uncontrolled)'],
        ['checked', 'boolean', null, 'Controlled state. Use with <code class="chip">onChange</code>'],
        ['indeterminate', 'boolean', 'false', 'Shows a line instead of a tick. Controlled by the prop'],
        ['error', 'string', null, 'Error message. Shows until the prop is cleared. In a group, set it on the group'],
        ['disabled', 'boolean', 'false', 'Disables the control'],
        ['required', 'boolean', 'false', 'Blocks form submission until it’s ticked. In a group, set it on the group'],
        ['onChange', '(event) => void', null, `Called when it’s toggled. Other checkbox attributes are passed through, such as ${chip('name')} and ${chip('value')}`],
        ['labels', '{ empty }', 'English', 'Overrides the built-in text, for translation'],
      ],
      CheckboxGroup: [
        ['label', 'string', 'Required', 'Visible label, above the group'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
        ['description', 'ReactNode', null, 'Text under the label. It stays when an error shows'],
        ['children', 'Checkbox', 'Required', 'The checkboxes'],
        ['size', '"small" | "default"', '"default"', 'Height of each row: 32 or 36'],
        ['error', 'string', null, 'Error message. Shows until the prop is cleared'],
        ['disabled', 'boolean', 'false', 'Disables every option'],
        ['required', 'boolean', 'false', 'Blocks form submission until at least one is ticked'],
        ['labels', '{ optional, none }', 'English', 'Overrides the built-in text, for translation'],
        ['selectAll', 'string', null, 'Label of a checkbox that ticks all the others'],
      ],
    },
  });
}
