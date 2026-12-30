import { ANY_FUNCTION, el, chip, tab, rest, slow, similarTiles, stateTiles, behaviourTiles, propControls, given, attr, fourWays, imports, sheets, tag, safe, quote, key, pageOf } from '../site.js';
import { SG } from './segmented-control.js';
import { T } from './text-field.js';
import { slider } from '../../src/slider/slider-html.js';
import { placeOf } from '../../src/slider/follow.js';
import { words } from '../../src/slider/words.js';

let count = 0;
// One slider. `prefix` and `suffix` go around the number, `format` changes the number itself
export const L = ({ label, min = 0, max = 100, step = 1, value = 50, prefix, suffix, format, hideValue, hide, description, marks, off, size = 'default', look }) => {
  const id = 'l' + count++, at = placeOf(value, min, max), text = words(value, { prefix, suffix, format, min, step });
  return `<div class="crumb-field crumb-slider"${prefix ? ` data-prefix="${prefix}"` : ''}${suffix ? ` data-suffix="${suffix}"` : ''}${size === 'default' ? '' : ` data-size="${size}"`}${look ? ` data-look="${look}"` : ''}><div class="crumb-field-label"${hide ? ' data-hidden' : ''}><label for="${id}">${label}</label>${hideValue ? '' : `<span class="crumb-slider-value" aria-hidden="true">${text}</span>`}</div><div class="crumb-slider-box" style="--at:${at}"><input type="range" class="crumb-slider-input" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" aria-valuetext="${text}"${off ? ' disabled' : ''}${description ? ` aria-describedby="${id}-description"` : ''}><span class="crumb-slider-track" aria-hidden="true">${marks ? `<span class="crumb-slider-marks">${'<i></i>'.repeat(Math.floor((max - min) / step) + 1)}</span>` : ''}<span class="crumb-slider-handle"></span></span></div>${description ? `<div class="crumb-field-note" data-kind="description" id="${id}-description" data-show><span><span>${description}</span></span></div>` : ''}</div>`;
};
// 90 to 1 h 30 min
const duration = minutes => { const h = Math.floor(minutes / 60), m = minutes % 60; return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ') || '0 min'; };
const DURATION = 'const duration = minutes => {\n  const h = Math.floor(minutes / 60), m = minutes % 60\n  return [h && h + " h", m && m + " min"].filter(Boolean).join(" ") || "0 min"\n}\n\n';

export default function () {
  const LABEL = 'Time limit';
  // The example at the top. Every value is the prop's own
  const set = { label: LABEL, hideLabel: false, description: '', min: '15', max: '180', step: '15', defaultValue: '90', prefix: '', suffix: 'min', format: '', hideValue: false, marks: false, size: 'default', disabled: false };
  const paper = el('div', 'paper from-top'); let now = 90;
  // Numbers that can be drawn while someone's still typing them
  const numbers = () => { const n = (k, or) => { const v = parseFloat(set[k]); return Number.isFinite(v) ? v : or; }, min = n('min', 0), step = n('step', 1) > 0 ? n('step', 1) : 1, max = Math.max(n('max', 100), min + step); return { min, max, step, value: n('defaultValue', min + Math.round((max - min) / 2 / step) * step) }; };
  const draw = k => {
    const { min, max, step, value } = numbers(); if (k === 'defaultValue') now = value;
    const o = { min, max, step, prefix: set.prefix, suffix: set.suffix, format: set.format ? duration : undefined };
    now = Math.min(max, Math.max(min, min + Math.round((now - min) / step) * step));
    paper.innerHTML = L({ ...o, prefix: quote(set.prefix), suffix: quote(set.suffix), label: safe(set.label.trim()) || LABEL, hide: set.hideLabel, description: safe(set.description.trim()), value: now, hideValue: set.hideValue, marks: set.marks && (max - min) / step <= 60, size: set.size, off: set.disabled });
    const { input } = slider(paper.firstChild, o); input.addEventListener('input', () => { now = input.valueAsNumber; });
  };
  const controls = propControls(set, k => {
    // The format writes its own unit, so the suffix would say it twice
    if (k === 'format' && set.format && set.suffix.trim() === 'min') controls.put('suffix', ''); if (k === 'format' && !set.format && !set.suffix) controls.put('suffix', 'min');
    draw(k); add.draw();
  }, [['label', null, LABEL], ['hideLabel'], ['description', null, null, 'How long a session lasts'], ['min', Number, '0'], ['max', Number, '100'], ['step', Number, '1'], ['defaultValue', Number, null, '90'], ['hideValue'], ['format', ['', 'duration']], ['prefix', null, null, '$'], ['suffix', null, null, '%'], ['size', ['small', 'default']], ['disabled'], ['marks']], { hideLabel: 'Hides the value too', defaultValue: 'Halfway if left empty', format: ANY_FUNCTION, marks: 'For 12 values or fewer' });
  // Leaving a number that can't be used puts the nearest one that can in its place, so the field and the code agree
  controls.addEventListener('change', () => { const n = numbers(), value = Math.min(n.max, Math.max(n.min, n.value)); let moved = false; for (const [k, v] of [['min', n.min], ['max', n.max], ['step', n.step], ['defaultValue', value]]) if (set[k] && parseFloat(set[k]) !== v) { controls.put(k, String(v)); moved = true; } if (moved) { draw(); add.draw(); } });
  const react = () => {
    const { min, max, step } = numbers(), first = parseFloat(set.defaultValue), affix = k => set[k] && attr(k, set[k]);
    return imports('Slider') + (set.format ? DURATION : '') + tag('Slider', [given(set, 'label') || attr('label', LABEL), set.hideLabel && 'hideLabel', given(set, 'description'), min !== 0 && `min={${min}}`, max !== 100 && `max={${max}}`, step !== 1 && `step={${step}}`, Number.isFinite(first) && `defaultValue={${first}}`, affix('prefix'), affix('suffix'), set.format && 'format={duration}', set.hideValue && 'hideValue', set.marks && 'marks', set.size !== 'default' && `size="${set.size}"`, set.disabled && 'disabled']);
  };
  const html = () => {
    const { min, max, step, value } = numbers(), description = quote(set.description.trim()), o = { min, step, prefix: quote(set.prefix), suffix: quote(set.suffix), format: set.format ? duration : undefined };
    return `${sheets('text-field', 'slider')}<div class="crumb-field crumb-slider"${o.prefix ? ` data-prefix="${o.prefix}"` : ''}${o.suffix ? ` data-suffix="${o.suffix}"` : ''}${set.size === 'default' ? '' : ` data-size="${set.size}"`}>\n  <div class="crumb-field-label"${set.hideLabel ? ' data-hidden' : ''}>\n    <label for="it">${quote(set.label.trim() || LABEL)}</label>\n${set.hideValue ? '' : `    <span class="crumb-slider-value" aria-hidden="true">${words(value, o)}</span>\n`}  </div>\n  <div class="crumb-slider-box">\n    <input type="range" class="crumb-slider-input" id="it" min="${min}" max="${max}"${step !== 1 ? ` step="${step}"` : ''} value="${value}"${description ? ' aria-describedby="it-description"' : ''}${set.disabled ? ' disabled' : ''}>\n    <span class="crumb-slider-track" aria-hidden="true">\n${set.marks ? '      <span class="crumb-slider-marks"><i></i><!-- one for each value --></span>\n' : ''}      <span class="crumb-slider-handle"></span>\n    </span>\n  </div>\n${description ? `  <div class="crumb-field-note" data-kind="description" id="it-description" data-show><span><span>${description}</span></span></div>\n` : ''}</div>`;
  };
  const add = fourWays('slider', react, html, 'Needs slider-html.js, which moves the handle and updates the value. For format, give it your own function.', 'Includes the usage rules, such as when to use Text field instead.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`, QUALITY = 'Image quality';
  const usage = [
    [m(L({ label: QUALITY, value: 80, suffix: '%' })), 'Amount', 'An amount that can be roughly right.', 'Don’t use it for an exact number, such as a price. Use Text field.'],
    [m(L({ label: 'Text size', min: 12, max: 32, value: 16, suffix: 'px' })), 'Unit', `Pass ${chip('prefix')} or ${chip('suffix')}, such as $, % or px. Letters get a space beside the number.`, 'Don’t write the value or the unit in the label. The value already shows beside it.'],
    [m(L({ label: LABEL, min: 15, max: 180, step: 15, value: 90, format: duration })), 'Format', `Pass ${chip('format')} to change the number itself, such as 90 to 1 h 30 min.`, `Don’t change it in ${chip('value')}. That’s always a plain number.`],
    [m(L({ label: 'Columns', min: 1, max: 6, value: 3, marks: true })), 'Marks', `Pass ${chip('marks')} when there are 12 values or fewer.`, 'Don’t use it with more. The dots get too close to tell apart.'],
    [m(L({ label: QUALITY, value: 60, suffix: '%' })), 'Saving', `Save in ${chip('onChangeEnd')}. It runs once the handle is let go.`, `Don’t save in ${chip('onChange')}. It runs at every value on the way.`],
    [m(L({ label: 'Volume', value: 60, hideValue: true })), 'Hidden value', `Pass ${chip('hideValue')} where the number means little, such as volume.`, `Don’t use ${chip('hideLabel')} for that. It hides the label and the value.`],
  ];
  const similar = similarTiles('Slider', [
    [m(L({ label: QUALITY, value: 80, suffix: '%' })), 'Slider', '', 'An amount that can be roughly right'],
    [m(T({ label: 'Price', value: '1,249', prefix: '$' })), 'Text field', '', 'An exact number, such as a price'],
    [m(SG({ label: 'Text size', list: ['Small', 'Medium', 'Large'], on: 1, full: true, showLabel: true })), 'Segmented control', '', 'A few sizes or levels that have names'],
  ]);

  // Every state
  const Q = { label: QUALITY, value: 60, suffix: '%' }, F = o => () => L({ ...Q, ...o });
  const states = stateTiles(['one'], [
    ['Default', 'No interaction', [], F()],
    ['Hover', 'The pointer is over the row', [], F({ look: 'hover' })],
    ['Pressed', 'The handle is held', [], F({ look: 'press' })],
    ['Focus', 'Keyboard focus', [], F({ look: 'focus' })],
    ['Disabled', 'Not interactive', ['disabled'], F({ off: true })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const hold = o => { const d = el('div', 'mock', L(o)); d.api = slider(d.firstChild, o); return d; }, STEPS = { label: 'Columns', min: 1, max: 6, value: 5, marks: true };
  // What the pointer does: takes the handle, and moves it
  const drag = async (d, from, to) => {
    const field = d.firstChild, box = d.querySelector('.crumb-slider-box'), shown = d.querySelector('.crumb-slider-value'); field.dataset.look = 'press'; await rest(300);
    const t0 = performance.now(), time = 1100 * slow();
    for (let p = 0; p < 1;) { await new Promise(requestAnimationFrame); p = Math.min(1, (performance.now() - t0) / time); const v = from + (to - from) * p * p * (3 - 2 * p); box.style.setProperty('--at', v / 100); shown.textContent = Math.round(v) + '%'; }
    d.api.set(to); await rest(300); delete field.dataset.look;
  };
  const saved = hold({ ...Q, value: 80, description: 'Saved 80%' }), note = t => { saved.querySelector('[data-kind="description"] span span').textContent = t; };
  const behaviour = behaviourTiles([
    ['Dragging the handle', 'The dot grows, and the handle follows the pointer exactly. The value updates on the way.', hold({ ...Q, value: 70 }), async d => { d.api.set(20); await rest(900); await drag(d, 20, 70); await rest(300); }],
    ['Pressing the track', 'The handle glides to that place, and can be dragged from there. The full height of the row can be pressed.', hold({ ...Q, value: 85 }), async d => { d.api.set(20); await rest(1000); d.api.set(85); await rest(600); }],
    ['With few values', 'With 20 steps or fewer, the handle glides from one to the next.', hold(STEPS), async d => { d.api.set(2); await rest(900); for (const v of [3, 4, 5]) { d.api.set(v); await rest(600); } }],
    ['Letting go', `${chip('onChangeEnd')} runs once, after dragging or after each key. Here it saves the value.`, saved, async d => { note('Not saved yet'); d.api.set(30); await rest(900); await drag(d, 30, 80); note('Saved 80%'); await rest(400); }],
  ]);

  const keys = (...k) => `<span class="row keys">${k.join('')}</span>`, plain = t => `<kbd>${t}</kbd>`;
  return pageOf({
    top: { title: 'Slider', lead: 'Choosing an approximate number from a range.', md: 'slider.md', stage: paper, controls },
    add, usage,
    similar: ['Choose by how exact the value has to be.', similar],
    states: ['It has no error, because only allowed values can be chosen. A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [keys(key('<path d="M13 8H3M6.5 4.5 3 8l3.5 3.5"/>', 'Left'), key('<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"/>', 'Right')), 'Moves by one step. Down and Up do the same'],
      [keys(plain('Page Down'), plain('Page Up')), 'Moves by a larger step'],
      [keys(plain('Home'), plain('End')), 'Moves to the lowest or highest value'],
      [tab, 'Moves to the next control'],
      ['Screen readers', 'Read the label, the value with its unit, then the description'],
      ['Touch', 'The row becomes 44 high. Swiping up or down still scrolls the page'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'],
      ['Reduced motion', 'The handle changes place without gliding'],
    ],
    props: [
      ['label', 'string', 'Required', 'Visible label, above the track'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label and the value. Screen readers still read them'],
      ['description', 'ReactNode', null, 'Text under the control'],
      ['min', 'number', '0', 'Minimum value'],
      ['max', 'number', '100', 'Maximum value'],
      ['step', 'number', '1', 'Increment. A step of 0.1 shows one decimal'],
      ['defaultValue', 'number', 'Midpoint', 'Initial value (uncontrolled)'],
      ['value', 'number', null, 'Controlled value. Use with <code class="chip">onChange</code>'],
      ['hideValue', 'boolean', 'false', 'Visually hides the value. Screen readers still read it'],
      ['format', '(value) => string', null, 'Formats the value, such as 90 as 1 h 30 min. The prefix and suffix are still added'],
      ['prefix', 'string', null, 'Text before the value, such as “$”'],
      ['suffix', 'string', null, 'Text after the value, such as “%” or “px”. Letters get a space before them'],
      ['size', '"small" | "default"', '"default"', 'Height of the row: 32 or 36'],
      ['disabled', 'boolean', 'false', 'Disables the control'],
      ['onChange', '(event) => void', null, `Called at every value while dragging. Other range attributes are passed through, such as ${chip('name')}`],
      ['onChangeEnd', '(value) => void', null, 'Called once on release, or after each key press. Use it for saving'],
      ['marks', 'boolean', 'false', 'Shows a dot at each step. Use it for 12 values or fewer'],
    ],
  });
}
