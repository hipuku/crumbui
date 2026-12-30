import { keyed, KEYS, el, chip, svg, tab, rest, similarTiles, stateTiles, behaviourTiles, press, propParts, given, attr, fourWays, imports, sheets, tag, safe, quote, key, pageOf } from '../site.js';
import { S } from './select.js';
import { R } from './radio.js';
import { TA } from './tabs.js';
import { underline } from '../../src/tabs/tab-row.js';

const ICONS = {
  List: '<path d="M5.500 4h8M5.500 8h8M5.500 12h8M2.500 4h.01M2.500 8h.01M2.500 12h.01"/>',
  Board: '<rect x="2.500" y="2.500" width="4.500" height="11" rx="1.500"/><rect x="9" y="2.500" width="4.500" height="7" rx="1.500"/>',
  Calendar: '<rect x="2.500" y="3.500" width="11" height="10" rx="2"/><path d="M2.500 7h11M5.500 2v2.500M10.500 2v2.500"/>',
  Timeline: '<path d="M2.500 4h6M5.500 8h6M8.500 12h5"/>',
  Map: '<path d="M8 14s4.500-4 4.500-7.500a4.500 4.500 0 0 0-9 0C3.500 10 8 14 8 14z"/><circle cx="8" cy="6.500" r="1.500"/>',
};
let count = 0;
// list: labels. on, look, offOne: which option, from 0. content: words, both or icons
export const SG = ({ label, list, on = 0, look, offOne = -1, content = 'words', showLabel, off, full, description, size = 'default', icons = ICONS }) => {
  const id = 'sg' + count++;
  return `<fieldset class="crumb-field crumb-segmented"${size === 'default' ? '' : ` data-size="${size}"`}${full ? ' data-full-width' : ''}${off ? ' disabled' : ''}${description ? ` aria-describedby="${id}-description"` : ''}><legend class="crumb-field-label"${showLabel ? '' : ' data-hidden'}>${label}</legend><div class="crumb-segmented-track"${look === 'press' ? ' data-look="press"' : ''}>${list.map(x => [].concat(x)).map(([t, words = t], i) => `<label class="crumb-segment"${look?.[0] === i ? ` data-look="${look[1]}"` : ''}><input type="radio" class="crumb-segment-input" name="${id}" value="${t.toLowerCase()}"${i === on ? ' checked' : ''}${i === offOne ? ' disabled' : ''}>${content === 'words' ? '' : svg(icons[t])}<span class="crumb-segment-label"${content === 'icons' ? ' data-hidden' : ''}>${words}</span></label>`).join('')}<span class="crumb-segmented-piece" aria-hidden="true"></span></div>${description ? `<div class="crumb-field-note" data-kind="description" id="${id}-description" data-show><span><span>${description}</span></span></div>` : ''}</fieldset>`;
};

export default function () {
  const ALL = Object.keys(ICONS), LABEL = 'View';
  // The example at the top. The control's props, then the ones for each option. It starts on the defaults
  const set = { label: LABEL, hideLabel: false, description: '', children: '3', defaultValue: '', size: 'default', fullWidth: false, disabled: false }, one = { icon: false, hideLabel: false }, last = { label: 'Map', disabled: false };
  const paper = el('div', 'paper fit from-top'), n = () => Math.min(ALL.length, Math.max(2, Math.round(parseFloat(set.children)) || 3)), values = () => ALL.slice(0, n()).map(t => t.toLowerCase()), end = () => ALL[n() - 1], words = t => t === end() && last.label.trim() || t; let now = 0;
  const draw = k => {
    if (k === 'defaultValue') now = Math.max(0, values().indexOf(set.defaultValue)); now = Math.min(now, n() - 1); if (last.disabled && now === n() - 1) now = 0;
    paper.innerHTML = SG({ label: safe(set.label.trim()) || LABEL, showLabel: !set.hideLabel, description: safe(set.description.trim()), list: ALL.slice(0, n()).map(t => [t, safe(words(t))]), on: now, offOne: last.disabled ? n() - 1 : undefined, content: one.icon ? one.hideLabel ? 'icons' : 'both' : 'words', size: set.size, full: set.fullWidth, off: set.disabled });
    paper.onchange = e => { now = [...paper.querySelectorAll('input')].indexOf(e.target); };
  };
  const controls = propParts([
    { name: 'SegmentedControl', set, list: [['label', null, LABEL], ['hideLabel'], ['description', null, null, 'How files are shown'], ['children', Number, '3', '3', [2, ALL.length]], ['size', ['small', 'default']], ['fullWidth'], ['disabled'], ['defaultValue', ['', ...ALL.map(t => t.toLowerCase())]]], hints: { children: '2 to 5, or use Select', defaultValue: 'The value of any Segment' } },
    { name: 'Segment', note: 'All of them', set: one, list: [['icon'], ['hideLabel']], hints: { hideLabel: 'Needs icon' } },
    { name: 'Segment', note: 'The last one', set: last, list: [['label', null, end], ['disabled']] },
  ], k => {
    // The last one changes with the number of them, so its label does too, unless someone has changed it
    if (ALL.includes(last.label)) controls.put('label', end(), 2);
    // Without words there has to be an icon, or nothing is left
    if (k === 'hideLabel' && one.hideLabel && !one.icon) controls.put('icon', true, 1); if (k === 'icon' && !one.icon && one.hideLabel) controls.put('hideLabel', false, 1);
    // The one chosen at the start has to be one of the options
    if (k === 'children' && set.defaultValue && !values().includes(set.defaultValue)) controls.put('defaultValue', ''); if (k === 'defaultValue' && set.defaultValue && !values().includes(set.defaultValue)) controls.put('children', String(ALL.findIndex(t => t.toLowerCase() === set.defaultValue) + 1));
    // One that's disabled can't be chosen at the start
    if (last.disabled && set.defaultValue === end().toLowerCase()) k === 'disabled' ? controls.put('defaultValue', '') : controls.put('disabled', false, 2);
    draw(k); add.draw();
  });
  const react = () => imports('Segment', 'SegmentedControl') + (one.icon ? `import { ${ALL.slice(0, n()).join(', ')} } from "your-icons"\n\n` : '') + tag('SegmentedControl', [given(set, 'label') || attr('label', LABEL), set.hideLabel && 'hideLabel', given(set, 'description'), set.defaultValue && `defaultValue="${set.defaultValue}"`, set.size !== 'default' && `size="${set.size}"`, set.fullWidth && 'fullWidth', set.disabled && 'disabled', 'onValueChange={changeView}'], ALL.slice(0, n()).map(t => `  <Segment ${attr('label', words(t))} value="${t.toLowerCase()}"${one.icon ? ` icon={<${t} />}` : ''}${one.hideLabel ? ' hideLabel' : ''}${last.disabled && t === end() ? ' disabled' : ''} />`).join('\n'));
  const html = () => {
    const description = quote(set.description.trim()), first = set.defaultValue || values()[0];
    return `${sheets('text-field', 'segmented-control')}<fieldset class="crumb-field crumb-segmented"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${set.fullWidth ? ' data-full-width' : ''}${description ? ' aria-describedby="it-description"' : ''}${set.disabled ? ' disabled' : ''}>\n  <legend class="crumb-field-label"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || LABEL)}</legend>\n  <div class="crumb-segmented-track">\n${ALL.slice(0, n()).map(t => `    <label class="crumb-segment">\n      <input type="radio" class="crumb-segment-input" name="view" value="${t.toLowerCase()}"${t.toLowerCase() === first ? ' checked' : ''}${last.disabled && t === end() ? ' disabled' : ''}>\n${one.icon ? `      <svg aria-hidden="true"><!-- ${t.toLowerCase()} icon --></svg>\n` : ''}      <span class="crumb-segment-label"${one.hideLabel ? ' data-hidden' : ''}>${quote(words(t))}</span>\n    </label>\n`).join('')}    <span class="crumb-segmented-piece" aria-hidden="true"></span>\n  </div>\n${description ? `  <div class="crumb-field-note" data-kind="description" id="it-description" data-show><span><span>${description}</span></span></div>\n` : ''}</fieldset>`;
  };
  const add = fourWays('segmented-control', react, html, 'Needs no script. Give every option in one control the same name.', 'Includes the usage rules, such as when to use Tabs instead.', 'Installs as a package. Read the choice from event.target.value.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`;
  const usage = [
    [m(SG({ label: LABEL, list: ['Day', 'Week', 'Month'], on: 1, full: true })), 'Same content', 'The same content, shown another way. It changes at once.', 'Don’t use it to open different content. Use Tabs.'],
    [m(SG({ label: 'Day', list: ['M', 'T', 'W', 'Th', 'F', 'S', 'Su'], on: 2, full: true })), 'Number', 'Two to five options. Seven is the most, for short sets such as days.', 'Don’t go past seven. The raised piece stops moving, and React logs an error.'],
    [m(SG({ label: 'Show', list: ['All', 'Open', 'Closed'], full: true })), 'Words', 'One or two short words for each.', 'Don’t use phrases. Every option is as wide as the longest, and long ones are cut short.'],
    [m(SG({ label: LABEL, list: ['List', 'Board', 'Map'], content: 'both', full: true })), 'Icons', `Pass ${chip('icon')} to every Segment, or to none.`, `Don’t use ${chip('hideLabel')} without an icon. Nothing shows.`],
    [m(SG({ label: LABEL, list: ['List', 'Board'], full: true })), 'Full width', `Pass ${chip('fullWidth')} in a narrow card or on a phone.`, 'Don’t use it on a wide page. Leave it off, and the options stay close together.'],
    [m(SG({ label: 'Text size', list: ['Small', 'Medium', 'Large'], on: 1, full: true })), 'Named options', 'Each option has a name of its own.', 'Don’t use On and Off as two options. Use Switch.'],
  ];
  const similar = similarTiles('Segmented control', [
    [m(SG({ label: LABEL, list: ['Day', 'Week', 'Month'], on: 1, full: true })), 'Segmented control', '', 'The same content shown another way, or a setting with a few short options'],
    [m(TA({ list: ['Files', 'Feedback', 'Notes'] })), 'Tabs', '', 'Different content behind each one'],
    [m(R({ label: 'Send the files by', list: ['Email', 'Download link'], on: 0 })), 'Radio', '', 'A question in a form, or options that need explaining'],
    [m(S({ label: 'Role', list: ['Viewer'], value: 'Viewer' })), 'Select', '', 'More than five options, or long names'],
  ]);
  // The underline is measured, so it waits until the page is showing
  requestAnimationFrame(() => similar.querySelectorAll('.crumb-tabs-row').forEach(r => underline(r, true)));

  // Every state
  const Q = { label: LABEL, list: ['List', 'Board', 'Map'], full: true }, F = o => () => SG({ ...Q, ...o });
  const states = stateTiles(['one'], [
    ['Default', 'No interaction. The chosen option is raised', [], F()],
    ['Hover', 'The pointer is over Board', [], F({ look: [1, 'hover'] })],
    ['Pressed', 'One is held down', [], F({ look: 'press' })],
    ['Focus', 'Keyboard focus', [], F({ look: [0, 'focus'] })],
    ['One disabled', 'Map can’t be chosen', ['disabled'], F({ offOne: 2 })],
    ['Disabled', 'No option is interactive', ['disabled'], F({ off: true })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const hold = (o, more = '') => { const d = el('div', 'mock', SG({ ...Q, ...o }) + more); d.track = d.querySelector('.crumb-segmented-track'); d.choose = i => { d.querySelectorAll('input')[i].checked = true; }; d.press = async i => { await press(d.track); d.choose(i); }; return d; };
  const files = `<div class="files" data-view="list" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<div style="--i:${i}"><i></i><span></span></div>`).join('')}</div>`;
  const held = hold({}), focus = (d, i) => d.querySelectorAll('.crumb-segment').forEach((s, n) => { if (n === i) s.dataset.look = 'focus'; else delete s.dataset.look; }); held.track.dataset.look = 'press';
  const behaviour = behaviourTiles([
    ['Changing the choice', 'It changes at once. The front edge of the raised piece moves first, and the back catches up.', hold({ on: 2 }), async d => { d.choose(0); await rest(900); await d.press(2); await rest(500); }],
    ['Holding it down', 'The raised piece gets slightly smaller.', held, async d => { delete d.track.dataset.look; await rest(800); d.track.dataset.look = 'press'; await rest(400); }],
    ['Pressing it again', `It stays chosen. One is always chosen: the first, unless you set ${chip('defaultValue')}.`, hold({}), async d => { await rest(200); await d.press(0); await rest(600); await d.press(0); await rest(300); }],
    ['Skipping a disabled one', 'It can’t be chosen, and the arrow keys go past it.', ...keyed(hold({ on: 2, offOne: 1, look: [2, 'focus'] }), KEYS.right, async (d, k) => { k.lift(); d.choose(0); focus(d, 0); await rest(1000); await k.type(() => { d.choose(2); focus(d, 2); }); await rest(500); })],
    ['With long words', 'They’re cut short with three dots when there’s no room.', hold({ list: ['Drafts', 'Presentations', 'Photos'], on: 1 }), async d => { d.choose(0); await rest(900); await d.press(1); await rest(500); }, 'views-tile'],
    ['Changing the view', 'The same files, as a list and as a board. The files are part of this example, not the component.', hold({ list: ['List', 'Board'], content: 'both' }, files), async d => { const f = d.querySelector('.files'); for (const [i, v] of [[1, 'board'], [0, 'list']]) { await d.press(i); f.dataset.view = v; await rest(1400); } }, 'views-tile'],
  ]);

  const keys = (...k) => `<span class="row keys">${k.join('')}</span>`;
  return pageOf({
    top: { title: 'Segmented control', lead: 'Choosing one of a few short options, where the change shows at once.', md: 'segmented-control.md', stage: paper, controls },
    add, usage,
    similar: ['Choose by what changes when it’s pressed.', similar],
    states: ['It has no error, because one is always chosen. A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [keys(key('<path d="M13 8H3M6.5 4.5 3 8l3.5 3.5"/>', 'Left'), key('<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"/>', 'Right')), 'Moves to another option and chooses it. Up and Down do the same'],
      [tab, 'Moves to the chosen option, then out of the control'],
      ['Screen readers', 'Read the label of the control, then the option, whether it’s chosen, and its place, such as 1 of 3'],
      ['Icons only', 'Each one still has a label for screen readers'],
      ['Touch', 'It becomes 44 high, with 14 text'],
      ['High contrast', 'Adds outlines with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The raised piece changes place without moving'],
    ],
    props: {
      SegmentedControl: [
        ['label', 'string', 'Required', 'Visible label, above the control'],
        ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
        ['description', 'ReactNode', null, 'Text under the control'],
        ['children', 'Segment', 'Required', 'The options. Two to five, seven at most'],
        ['size', '"small" | "default"', '"default"', 'Height: 32 or 36'],
        ['fullWidth', 'boolean', 'false', 'Fills the container’s width. Without it, the longest option sets the width'],
        ['disabled', 'boolean', 'false', 'Disables every option'],
        ['name', 'string', 'Auto-generated', 'Form field name'],
        ['onValueChange', '(value) => void', null, 'Called when an option is chosen'],
        ['defaultValue', 'string', 'First option', 'Initial value (uncontrolled)'],
        ['value', 'string', null, 'Controlled value. Use with <code class="chip">onValueChange</code>'],
      ],
      Segment: [
        ['label', 'string', 'Required', 'Visible label, in one or two words'],
        ['value', 'string', 'Required', 'Value submitted with the form'],
        ['icon', 'ReactNode', null, 'An icon before the label, 16 by 16'],
        ['hideLabel', 'boolean', 'false', 'Shows only the icon. Screen readers still read the label'],
        ['disabled', 'boolean', 'false', 'Disables this option'],
      ],
    },
  });
}
