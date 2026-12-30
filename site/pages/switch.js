import { el, chip, tab, space, rest, similarTiles, stateTiles, behaviourTiles, press, propControls, componentPick, given, attr, noteCode, groupAbout, groupDescription, keepError, fourWays, imports, sheets, tag, safe, quote, pageOf } from '../site.js';
import { SG } from './segmented-control.js';
import { K } from './checkbox.js';
import { switchField } from '../../src/switch/switch-html.js';

let count = 0;
const error = (id, t) => `<div class="crumb-field-note" data-kind="error" id="${id}-error" aria-live="polite"${t ? ' data-show' : ''}>${t ? `<span><span>${t}</span></span>` : ''}</div>`;
// One switch. `row` is one inside a group
export const W = ({ label, description, on, off, wrong, size = 'default', look, row, hide }) => {
  const id = 'w' + count++;
  return `<div class="${row ? '' : 'crumb-field '}crumb-checkbox crumb-switch"${size === 'default' ? '' : ` data-size="${size}"`}${wrong ? ' data-error' : ''}${look ? ` data-look="${look}"` : ''}><label class="crumb-checkbox-row"${hide ? ' data-hide-label' : ''}><span class="crumb-checkbox-words"><span id="${id}-label">${label}</span>${description ? `<span class="crumb-checkbox-description" id="${id}-description">${description}</span>` : ''}</span><input type="checkbox" role="switch" class="crumb-checkbox-input" id="${id}"${on ? ' checked' : ''}${off ? ' disabled' : ''}${wrong ? ' aria-invalid="true"' : ''} aria-labelledby="${id}-label"${description ? ` aria-describedby="${id}-description"` : ''}><span class="crumb-checkbox-box" aria-hidden="true"></span></label>${error(id, wrong)}</div>`;
};
// list: [label, description, on, wrong], or what W takes for one of them
export const WG = ({ label, list, off, size = 'default', description, hide }) => {
  const id = 'wg' + count++;
  return `<fieldset class="crumb-field crumb-checkbox-group"${size === 'default' ? '' : ` data-size="${size}"`}${off ? ' disabled' : ''}${description ? ` aria-describedby="${id}-description"` : ''}><legend class="crumb-field-label"${hide ? ' data-hidden' : ''}>${label}</legend>${description ? `<p class="crumb-group-description" id="${id}-description">${description}</p>` : ''}${list.map(o => W({ row: true, ...(Array.isArray(o) ? { label: o[0], description: o[1], on: o[2], wrong: o[3] } : o) })).join('')}</fieldset>`;
};

export default function () {
  const LABEL = 'Comments', FAILED = 'Couldn’t save it. Try again', GROUP = 'Project settings', ALL = [LABEL, 'Downloads', 'Weekly summary', 'Public link', 'Reminders'], SAVES = ['Comments', 'Downloads', 'Summary', 'Link', 'Reminders'], ON = [true, true, false, false, true];
  // The example at the top. Each component has its own props, and starts on the defaults
  const one = { label: LABEL, hideLabel: false, description: '', size: 'default', defaultChecked: false, error: '', disabled: false }, several = { label: GROUP, hideLabel: false, children: '3', description: '', size: 'default', disabled: false };
  const paper = el('div', 'paper from-top'), t = (set, k) => safe(set[k].trim()), names = () => ALL.slice(0, Math.min(ALL.length, Math.max(1, Math.round(parseFloat(several.children)) || 3))); let was = '', shown = '';
  const draw = () => {
    const single = which.now() === 'Switch', set = single ? one : several, same = shown === which.now(); if (!same) was = single ? set.error.trim() : ''; shown = which.now();
    const on = !single && same ? ON.map((v, i) => paper.querySelectorAll('input')[i]?.checked ?? v) : ON;
    paper.innerHTML = single ? W({ label: t(set, 'label') || LABEL, hide: set.hideLabel, description: t(set, 'description'), size: set.size, on: set.defaultChecked, wrong: was && safe(was), off: set.disabled }) : WG({ label: t(set, 'label') || GROUP, hide: set.hideLabel, description: t(set, 'description'), size: set.size, off: set.disabled, list: names().map((n, i) => [n, '', on[i]]) });
    if (!single) return; const error = set.error.trim(), mine = switchField(paper.firstChild, { onError: keepError(error, () => mine) }); mine.setError(error); was = error;
  };
  const change = () => { draw(); add.draw(); };
  const which = componentPick({
    Switch: propControls(one, change, [['label', null, LABEL], ['hideLabel'], ['description', null, null, 'Clients can leave comments'], ['size', ['small', 'default']], ['defaultChecked'], ['error', null, null, 'Couldn’t save it. Try again'], ['disabled']]),
    SwitchGroup: propControls(several, change, [['label', null, GROUP], ['hideLabel'], ['children', Number, '3', '3', [1, ALL.length]], ['description', null, null, 'For the whole project'], ['size', ['small', 'default']], ['disabled']], { children: 'Any number. Up to 5 here' }),
  }, change);
  const react = () => which.now() === 'Switch'
    ? imports('Switch') + tag('Switch', [given(one, 'label') || attr('label', LABEL), one.hideLabel && 'hideLabel', given(one, 'description'), one.size !== 'default' && `size="${one.size}"`, one.defaultChecked && 'defaultChecked', given(one, 'error'), one.disabled && 'disabled', 'action={saveComments}'])
    : imports('Switch', 'SwitchGroup') + tag('SwitchGroup', [given(several, 'label') || attr('label', GROUP), several.hideLabel && 'hideLabel', given(several, 'description'), several.size !== 'default' && `size="${several.size}"`, several.disabled && 'disabled'], names().map((n, i) => `  <Switch label="${n}"${ON[i] ? ' defaultChecked' : ''} action={save${SAVES[i]}} />`).join('\n'));
  const htmlRow = (pad, { label, description, bad, on, off, hide }) => { const about = [description && 'it-description', bad && 'it-error'].filter(Boolean).join(' '); return `${pad}<label class="crumb-checkbox-row"${hide ? ' data-hide-label' : ''}>\n${pad}  <span class="crumb-checkbox-words">\n${pad}    <span${description ? ' id="it-label"' : ''}>${label}</span>\n${description ? `${pad}    <span class="crumb-checkbox-description" id="it-description">${description}</span>\n` : ''}${pad}  </span>\n${pad}  <input type="checkbox" role="switch" class="crumb-checkbox-input"${description ? ' aria-labelledby="it-label"' : ''}${about ? ` aria-describedby="${about}"` : ''}${bad ? ' aria-invalid="true"' : ''}${on ? ' checked' : ''}${off ? ' disabled' : ''}>\n${pad}  <span class="crumb-checkbox-box" aria-hidden="true"></span>\n${pad}</label>\n${noteCode('', bad, pad)}`; };
  const html = () => {
    const single = which.now() === 'Switch', set = single ? one : several, size = set.size === 'default' ? '' : ` data-size="${set.size}"`, css = sheets('text-field', 'checkbox', 'switch'), description = quote(set.description.trim());
    if (single) return `${css}<div class="crumb-field crumb-checkbox crumb-switch"${size}${set.error.trim() ? ' data-error' : ''}>\n${htmlRow('  ', { label: quote(set.label.trim() || LABEL), description, bad: quote(set.error.trim()), on: set.defaultChecked, off: set.disabled, hide: set.hideLabel })}</div>`;
    return `${css}<fieldset class="crumb-field crumb-checkbox-group"${size}${groupAbout(description)}${set.disabled ? ' disabled' : ''}>\n  <legend class="crumb-field-label"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || GROUP)}</legend>\n${groupDescription(description)}  <div class="crumb-checkbox crumb-switch">\n${htmlRow('    ', { label: LABEL, on: true })}  </div>\n${names().length > 1 ? '  <!-- and the rest -->\n' : ''}</fieldset>`;
  };
  const add = fourWays('switch', react, html, 'Turning it on and off needs no script. Saving and errors need switch-html.js.', 'Includes the usage rules, such as when to use Checkbox instead.', 'Installs as a package. action is your own function. It gets true or false, and returns a promise.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`;
  const usage = [
    [m(WG({ label: GROUP, list: [['Comments', '', true], ['Downloads']] })), 'Switch', 'A setting that changes as soon as it’s pressed.', 'Don’t use it in a form that gets sent. Use Checkbox.'],
    [m(W({ label: 'Downloads', on: true })), 'Saving', `Pass ${chip('action')}. It runs at every press.`, 'Don’t add a Save button. The change is already saved.'],
    [m(W({ label: 'Downloads', wrong: FAILED })), 'Not saved', `Let ${chip('action')} fail. The switch goes back and shows the error itself.`, `Don’t catch the error inside ${chip('action')}. The switch stays on, as if it had worked.`],
    [m(W({ label: 'Comments', on: true })), 'Your own value', `To keep it yourself, use ${chip('checked')} with ${chip('onChange')} and ${chip('error')}.`, `Don’t pass ${chip('action')} as well. It doesn’t run when ${chip('checked')} is set.`],
    [m(WG({ label: GROUP, list: [['Comments', '', true], ['Downloads', '', true]], size: 'small' })), 'SwitchGroup', `Related settings. Set ${chip('size')} on the group.`, 'Don’t set it on each Switch inside. The group ignores it.'],
    [m(W({ label: 'Comments', description: 'Clients can leave comments', on: true })), 'Width', 'Put it on a narrow card. The switch sits at the end of the row.', 'Don’t let it fill a wide page. The switch ends up far from its label.'],
  ];
  const similar = similarTiles('Switch', [
    [m(WG({ label: GROUP, hide: true, list: [['Comments', '', true], ['Downloads']] })), 'Switch', '', 'On or off, and it changes as soon as it’s pressed'],
    [m(K({ label: 'Email me about feedback', on: true })), 'Checkbox', '', 'Yes or no, in a form that gets sent'],
    [m(SG({ label: 'View', list: ['List', 'Board'], full: true })), 'Segmented control', '', 'Two or more choices with names, such as list or board'],
  ]);

  // Every state
  const F = (o, last) => () => WG({ label: GROUP, hide: true, list: [{ label: 'On', on: true, ...o }, { label: 'Off', ...o, ...last }] });
  const states = stateTiles(['both'], [
    ['Default', 'No interaction', [], F()],
    ['Hover', 'The pointer is over one row', [], F({}, { look: 'hover' })],
    ['Pressed', 'One row is held down', [], F({}, { look: 'press' })],
    ['Focus', 'Keyboard focus on one row', [], F({}, { look: 'focus' })],
    ['Error', 'Saving failed, so it reverted', ['action', 'error'], () => WG({ label: GROUP, hide: true, list: [{ label: 'On', on: true, wrong: FAILED }, { label: 'Off', wrong: FAILED }] })],
    ['Disabled', 'Not interactive', ['disabled'], F({ off: true })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const hold = o => { const d = el('div', 'mock', W({ label: LABEL, ...o })); d.api = switchField(d.firstChild); d.flip = on => { d.querySelector('input').checked = on; }; d.press = async on => { await press(d.firstChild); d.flip(on); }; return d; };
  const behaviour = behaviourTiles([
    ['Turning it on', 'It changes at once, and saves in the background. The front of the circle moves first, and the back catches up.', hold({ on: true }), async d => { d.flip(false); await rest(900); await d.press(true); await rest(500); }],
    ['Holding it down', 'The circle stretches towards the other end. The whole row can be pressed, including the words.', hold({ look: 'press' }), async d => { delete d.firstChild.dataset.look; await rest(800); d.firstChild.dataset.look = 'press'; await rest(500); }],
    ['Failing to save', 'It goes back, with an error underneath until the next press.', hold({ wrong: FAILED }), async d => { d.api.setError(''); await rest(800); await d.press(true); await rest(1000); d.flip(false); d.api.setError(FAILED); await rest(500); }],
    ['Pressing it while it saves', 'It doesn’t wait. The newest position is saved next.', hold({ on: true }), async d => { d.flip(false); await rest(900); for (const on of [true, false, true]) { await d.press(on); await rest(380); } await rest(200); }],
  ]);

  return pageOf({
    top: { title: 'Switch', lead: 'Turning one setting on or off. The change happens as soon as it’s pressed.', md: 'switch.md', stage: paper, controls: which.controls, which: which.which },
    add, usage,
    similar: ['Choose by when the change happens.', similar],
    states: ['Each tile shows it on, then off. A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [space, 'Turns it on or off'],
      [tab, 'Moves to the next switch'],
      ['Screen readers', 'Read the label, that it’s a switch, whether it’s on, then the description. They read the error when it shows'],
      ['Without colour', 'The circle’s place shows whether it’s on'],
      ['Touch', 'Each row becomes 44 high, with 16 text'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The circle changes ends without moving'],
    ],
    props: {
      Switch: [
        ['label', 'ReactNode', 'Required', 'Visible label. Name the setting, not the action'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['description', 'ReactNode', null, 'Text under the label'],
        ['size', '"small" | "default"', '"default"', 'Height: 32 or 36. In a group, set it on the group'],
        ['defaultChecked', 'boolean', 'false', 'Initial state (uncontrolled)'],
        ['action', '(on) => Promise', null, 'Saves the change. If the promise rejects, the switch reverts and shows an error'],
        ['checked', 'boolean', null, `Controlled state. Use with <code class="chip">onChange</code>. <code class="chip">action</code> isn’t called`],
        ['error', 'string', null, 'Error message. Shows until the prop is cleared'],
        ['disabled', 'boolean', 'false', 'Disables the switch'],
        ['onChange', '(event) => void', null, `Called when it’s toggled. Other checkbox attributes are passed through, such as ${chip('name')}`],
        ['labels', '{ error }', 'English', 'Overrides the built-in text, for translation'],
      ],
      SwitchGroup: [
        ['label', 'string', 'Required', 'Visible label, above the group'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['children', 'Switch', 'Required', 'The switches'],
        ['description', 'ReactNode', null, 'Text under the label'],
        ['size', '"small" | "default"', '"default"', 'Height of each row: 32 or 36'],
        ['disabled', 'boolean', 'false', 'Disables every switch'],
      ],
    },
  });
}
