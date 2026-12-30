import { el, chip, rest, tab, enter, similarTiles, stateTiles, behaviourTiles, press, beside, propControls, given, attr, noteCode, aboutCode, keepError, fourWays, imports, sheets, tag, safe, quote, pageOf } from '../site.js';
import { T } from './text-field.js';
import { S } from './select.js';
import { textArea } from '../../src/text-area/text-area-html.js';

let count = 0;
export const A = ({ label, value = '', hint = ' ', description, error, size = 'default', rows = 3, max, look, off, read, hide, optional, tally, over } = {}) => {
  const id = 'a' + count++;
  return `<div class="crumb-field crumb-text-area" style="--rows:${rows}${max ? `;--max:${max}` : ''}"${size === 'default' ? '' : ` data-size="${size}"`}${error ? ' data-error' : ''}${look ? ` data-look="${look}"` : ''}><label class="crumb-field-label" for="${id}"${hide ? ' data-hidden' : ''}>${label}${optional ? '<span class="crumb-field-optional">Optional</span>' : ''}${tally ? `<span class="crumb-text-area-count" aria-hidden="true" data-show${over ? ' data-over' : ''}>${tally}</span>` : ''}</label><div class="crumb-field-box"><textarea class="crumb-field-input" id="${id}" rows="${rows}" placeholder="${hint}"${off ? ' disabled' : ''}${read ? ' readonly' : ''}${error ? ' aria-invalid="true"' : ''}${error || description ? ` aria-describedby="${id}-${error ? 'error' : 'description'}"` : ''}>${value}</textarea></div>${description ? `<div class="crumb-field-note" data-kind="description" id="${id}-description"${error ? '' : ' data-show'}><span><span>${description}</span></span></div>` : ''}<div class="crumb-field-note" data-kind="error" id="${id}-error" aria-live="polite"${error ? ' data-show' : ''}>${error ? `<span><span>${error}</span></span>` : ''}</div></div>`;
};
const LABEL = 'Your feedback', GOOD = 'The navy works well. Could the lane ropes be a little thinner?', LONG = 'The navy works well on the caps and the towels. Could the lane ropes be a little thinner?';

export default function () {
  // The example at the top. Every value is the prop's own, and it starts on the defaults
  const set = { label: LABEL, hideLabel: false, optional: false, description: '', placeholder: '', defaultValue: GOOD, rows: '3', maxRows: '10', characterLimit: '', size: 'default', error: '', disabled: false, readOnly: false };
  const paper = el('div', 'paper from-top'), text = k => safe(set[k].trim()), num = (k, or) => Math.min(Math.max(Math.round(parseFloat(set[k])) || or, 1), 40); let live, was = '';
  const draw = k => {
    const typed = live && k !== 'defaultValue' && k !== 'placeholder' ? live.input.value : set.defaultValue, error = set.error.trim(), limit = set.characterLimit && num('characterLimit', 0) && Math.max(1, Math.round(parseFloat(set.characterLimit)) || 0);
    paper.innerHTML = A({ label: text('label') || LABEL, hide: set.hideLabel, optional: set.optional, description: text('description'), hint: quote(set.placeholder) || ' ', rows: num('rows', 3), max: num('maxRows', 10), size: set.size, error: was && safe(was), off: set.disabled, read: set.readOnly });
    const mine = live = textArea(paper.firstChild, { characterLimit: limit || undefined, onError: keepError(error, () => mine) }); live.input.value = typed; live.refresh(true); live.setError(error); was = error;
  };
  const controls = propControls(set, k => {
    // The placeholder only shows while the field is empty
    if (k === 'placeholder') controls.put('defaultValue', text(k) ? '' : GOOD);
    draw(k); add.draw();
  }, [['label', null, LABEL], ['hideLabel'], ['optional'], ['description', null, null, 'The studio sees this'], ['placeholder', null, null, 'What works, and what doesn’t'], ['rows', Number, '3'], ['maxRows', Number, '10'], ['defaultValue', null, null, GOOD], ['size', ['small', 'default']], ['error', null, null, 'Add your feedback'], ['disabled'], ['readOnly'], ['characterLimit', Number]], { rows: 'Lines before it grows', maxRows: 'Lines before it scrolls', characterLimit: 'No limit if left empty' });
  // Leaving a number that can't be used puts the nearest one that can in its place, so the field and the code agree
  controls.addEventListener('change', () => { for (const [k, or] of [['rows', 3], ['maxRows', 10]]) if (parseFloat(set[k]) !== num(k, or)) controls.put(k, String(num(k, or))); if (set.characterLimit && !(parseFloat(set.characterLimit) >= 1)) { controls.put('characterLimit', ''); draw(); } add.draw(); });
  const react = () => imports('TextArea') + tag('TextArea', [given(set, 'label') || attr('label', LABEL), set.hideLabel && 'hideLabel', set.optional && 'optional', given(set, 'description'), given(set, 'placeholder'), num('rows', 3) !== 3 && `rows={${num('rows', 3)}}`, num('maxRows', 10) !== 10 && `maxRows={${num('maxRows', 10)}}`, parseFloat(set.characterLimit) > 0 && `characterLimit={${parseFloat(set.characterLimit)}}`, set.size !== 'default' && `size="${set.size}"`, given(set, 'error'), set.disabled && 'disabled', set.readOnly && 'readOnly', given(set, 'defaultValue')]);
  const html = () => {
    const description = quote(set.description.trim()), bad = quote(set.error.trim()), r = num('rows', 3), m = num('maxRows', 10), lines = [r !== 3 && `--rows:${r}`, m !== 10 && `--max:${m}`].filter(Boolean).join('; ');
    return `${sheets('spinner', 'text-field', 'text-area')}<div class="crumb-field crumb-text-area"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${lines ? ` style="${lines}"` : ''}${bad ? ' data-error' : ''}>\n  <label class="crumb-field-label" for="it"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || LABEL)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label>\n  <div class="crumb-field-box">\n    <textarea class="crumb-field-input" id="it" rows="${r}" placeholder="${quote(set.placeholder.trim()) || ' '}"${aboutCode(description, bad)}${set.disabled ? ' disabled' : ''}${set.readOnly ? ' readonly' : ''}>${text('defaultValue')}</textarea>\n  </div>\n${noteCode(description, bad)}</div>${parseFloat(set.characterLimit) > 0 ? `\n\n<script type="module">\n  import { textArea } from "../../src/text-area/text-area-html.js"\n  textArea(document.querySelector(".crumb-text-area"), { characterLimit: ${parseFloat(set.characterLimit)} })\n</script>` : ''}`;
  };
  const add = fourWays('text-area', react, html, 'Also needs text-area-html.js, which handles growing, the count and errors.', 'Includes the usage rules, such as when to set a limit.', 'Installs as a package. Accepts every textarea attribute, such as name and required.');
  draw();

  // Usage: this kit's own misuses
  const m = html => `<div class="mock">${html}</div>`;
  const usage = [
    [m(A({ label: 'Your feedback', rows: 3 })), 'Height', `Set ${chip('rows')} to the length of a usual answer. It grows from there.`, `Don’t set ${chip('rows')} to 1. It looks like a Text field, but Return starts a new line.`],
    [m(A({ label: 'Your feedback', value: 'The navy works well on the caps. Could the lane ropes be a little thinner?', rows: 3, look: 'focus' })), 'Growing', `It grows by itself, then scrolls after ${chip('maxRows')}.`, 'Don’t set a height in your own CSS. It stops the field from growing.'],
    [m(A({ label: 'Your feedback', value: 'Could the lane ropes be thinner?', rows: 2, tally: '8 left' })), 'Limit', `Pass ${chip('characterLimit')}. The count and the error are built in.`, `Don’t use ${chip('maxLength')}. It cuts pasted text without a warning.`],
    [m(A({ label: 'Notes', rows: 2, optional: true })), 'Optional', `Pass ${chip('optional')}. It adds the word beside the label.`, 'Don’t write “(optional)” in the label, or mark the required ones with a star.'],
    [m(A({ label: 'Your feedback', value: 'Nice', rows: 2, error: 'Add a few more words' })), 'Error', `Pass ${chip('validate')}, for rules of your own.`, `Don’t check the length there. ${chip('characterLimit')} does it, with its own error.`],
    [m(A({ label: 'Your feedback', value: 'The navy works well.', rows: 3 })), 'Background', 'Put it on a card.', 'Don’t put it straight on the page. The field’s fill is too close to the page colour.'],
  ];
  const similar = similarTiles('Text area', [
    [m(A({ label: 'Your feedback', value: 'Could the ropes be a bit thinner?' })), 'Text area', '', 'The answer can be more than one line, such as feedback'],
    [m(T({ label: 'Brand name', value: 'Harbour' })), 'Text field', '', 'The answer is one line of text'],
    [m(S({ label: 'Month it ends', list: ['March'] })), 'Select', '', 'The answer is chosen from a list, such as months'],
  ]);

  // Every state
  const F = o => () => A({ label: LABEL, rows: 2, hide: true, value: 'The navy works well.', ...o });
  const states = stateTiles(['one'], [
    ['Default', 'No interaction', [], F()],
    ['Hover', 'The pointer is over it', [], F({ look: 'hover' })],
    ['Focus', 'The field has focus', [], F({ look: 'focus' })],
    ['Error', 'The value is invalid', ['validate', 'error'], F({ value: 'Nice', error: 'Add a few more words' })],
    ['Near the limit', 'The last fifth of the characters', ['characterLimit'], F({ hide: false, look: 'focus', tally: '6 left' })],
    ['Over the limit', 'Too long, while still typing', ['characterLimit'], F({ hide: false, look: 'focus', tally: '4 over', over: true })],
    ['Disabled', 'Not interactive', ['disabled'], F({ off: true })],
    ['Read-only', 'The text can be selected and copied, but not changed', ['readOnly'], F({ read: true })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const wrap = (o, more = {}, d = el('div', 'mock', A({ label: LABEL, rows: 2, ...o }))) => { d.f = d.querySelector('.crumb-field'); d.go = () => { d.api = textArea(d.f, more); d.ready?.(); }; return d; };
  const focus = (d, on) => on ? d.f.dataset.look = 'focus' : delete d.f.dataset.look;
  const put = (d, value) => { d.api.input.value = value; d.api.refresh(true); }, down = d => { d.api.input.scrollTop = 1e4; };
  const start = async (d, value, on) => { focus(d, on); d.api.setError(''); put(d, value); await rest(700); };
  const type = async (d, words, ms = 28) => { const i = d.api.input; for (const c of words) { i.value += c; d.api.refresh(true); down(d); await rest(ms); } };
  const bad = 'Add a few more words', near = 'Could the ropes ', more = 'be thinner?', over = ' They’re heavy.', full = 'The navy works well.\nThe caps look great.\nThe towels too.', last = '\nThinner ropes, please.';
  const long = wrap({ value: full + last, max: 3, look: 'focus' }), past = wrap({ value: near + more + over, error: 'Keep it to 30 characters' }, { characterLimit: 30 }), form = beside(A({ label: LABEL, rows: 2, error: 'Add your feedback', look: 'focus' }), 'Send');
  long.ready = () => down(long); wrap({}, {}, form);
  const pictures = [
    ['Typing', 'The fill gets lighter, and the edge turns blue. The height follows the text, one line at a time.', wrap({ value: LONG, look: 'focus' }), async d => { await start(d, ''); focus(d, true); await rest(500); await type(d, LONG); await rest(300); }],
    ['Reaching the last line', `After ${chip('maxRows')}, it stops growing and scrolls.`, long, async d => { await start(d, full, true); await type(d, last, 60); await rest(300); }],
    ['Getting near the limit', `With ${chip('characterLimit')}, a count fades in for the last fifth of the characters.`, wrap({ value: near + more, look: 'focus' }, { characterLimit: 30 }), async d => { await start(d, near, true); await type(d, more, 80); await rest(300); }],
    ['Going over the limit', 'Typing isn’t blocked. The count turns red, and the error shows on leaving the field.', past, async d => { await start(d, near + more, true); await type(d, over, 60); await rest(900); focus(d, false); d.api.setError('Keep it to 30 characters'); await rest(400); }],
    ['Leaving the field', `If ${chip('validate')} finds a problem, its error replaces the description.`, wrap({ value: 'Nice', description: 'The studio sees this', error: bad }), async d => { await start(d, 'Nice', true); focus(d, false); d.api.setError(bad); await rest(400); }],
    ['Submitting it empty', 'The error shows only now, and goes once something is typed. Focus moves to the first field with an error.', form, async d => { await start(d, ''); await press(d.send); d.api.setError('Add your feedback'); focus(d, true); await rest(400); }],
  ], behaviour = behaviourTiles(pictures);
  // Measuring needs the page to be showing
  requestAnimationFrame(() => pictures.forEach(([, , d]) => d.go()));

  return pageOf({
    top: { title: 'Text area', lead: 'Several lines of text, such as feedback, a description or a message.', md: 'text-area.md', stage: paper, controls },
    add, usage,
    similar: ['Choose by the answer you need.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [[tab, 'Moves focus to the field, and out of it'], [enter, 'Starts a new line. It doesn’t send the form'], ['Screen readers', 'Read the label, then the description or the error. The count is read when typing pauses'], ['Touch', 'Text is 16, so iPhones don’t zoom in'], ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The new height applies at once, without moving there']],
    props: [
      ['label', 'string', 'Required', 'Visible label, above the field'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label and the count. Screen readers still read them'],
      ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
      ['description', 'ReactNode', null, 'Text under the field. An error replaces it'],
      ['placeholder', 'string', null, 'Shown while the field is empty. It doesn’t replace the label'],
      ['rows', 'number', '3', 'Minimum number of lines'],
      ['maxRows', 'number', '10', 'Maximum number of lines before it scrolls'],
      ['defaultValue', 'string', null, 'Initial value (uncontrolled)'],
      ['value', 'string', null, 'Controlled value. Use with <code class="chip">onChange</code>'],
      ['size', '"small" | "default"', '"default"', 'Font size and corner radius'],
      ['validate', '(value) => string | undefined', null, 'Returns an error message, or undefined if the value is valid. Called on blur'],
      ['error', 'string', null, `Error message, instead of <code class="chip">validate</code>. Shows until the prop is cleared`],
      ['disabled', 'boolean', 'false', 'Disables the field'],
      ['readOnly', 'boolean', 'false', 'Makes the value read-only. It can still be selected and copied'],
      ['required', 'boolean', 'false', 'Blocks form submission while the field is empty'],
      ['onChange', '(event) => void', null, `Called on every change. Other textarea attributes are passed through, such as ${chip('name')} and ${chip('value')}`],
      ['labels', '{ optional, left, over, tooLong }', 'English', 'Overrides the built-in text, for translation'],
      ['characterLimit', 'number', null, `Maximum number of characters. Adds a count and an error`],
    ],
  });
}
