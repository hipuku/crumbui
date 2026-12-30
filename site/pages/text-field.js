import { NOT_YET } from '../published.js';
import { el, wait, bar, slow, tab, stateTiles, similarTiles, behaviourTiles, addIt, field as buttonField, make, svg, tag, pageOf, propControls, attr, safe, quote } from '../site.js';
import { textField } from '../../src/text-field/text-field-html.js';
import { A } from './text-area.js';
import { S } from './select.js';

const CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg>';
const EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/><path class="crumb-field-slash" d="m3 3 10 10" pathLength="100"/></svg>';
const FIND = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>';
let count = 0;
export const T = ({ label, type = 'text', value = '', hint = ' ', description, error, size = 'default', look, prefix, suffix, icon, optional, hide, off, read } = {}) => {
  const id = 'f' + count++, search = type === 'search', pass = type === 'password';
  return `<div class="crumb-field"${size === 'default' ? '' : ` data-size="${size}"`}${error ? ' data-error' : ''}${look ? ` data-look="${look}"` : ''}><label class="crumb-field-label" for="${id}"${hide ? ' data-hidden' : ''}>${label}${optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label><div class="crumb-field-box">${icon || (search ? FIND : '')}${prefix ? `<span class="crumb-field-affix">${prefix}</span>` : ''}<input class="crumb-field-input" id="${id}" type="${type}" value="${value}" placeholder="${hint}" autocomplete="off"${off ? ' disabled' : ''}${read ? ' readonly' : ''}${error ? ' aria-invalid="true"' : ''}${error || description ? ` aria-describedby="${id}-${error ? 'error' : 'description'}"` : ''}>${suffix ? `<span class="crumb-field-affix">${suffix}</span>` : ''}${search ? `<button type="button" class="crumb-field-button crumb-field-clear" aria-label="Clear">${CROSS}</button>` : ''}${pass ? `<button type="button" class="crumb-field-button crumb-field-show" aria-label="Show password">${EYE}</button>` : ''}</div>${description ? `<div class="crumb-field-note" data-kind="description" id="${id}-description"${error ? '' : ' data-show'}><span><span>${description}</span></span></div>` : ''}<div class="crumb-field-note" data-kind="error" id="${id}-error" aria-live="polite"${error ? ' data-show' : ''}>${error ? `<span><span>${error}</span></span>` : ''}</div></div>`;
};
const email = v => !/@.+\..+/.test(v) && (v.includes('@') ? 'Add the ending, like mia@harbour.com' : 'Add the part after the name, like mia@harbour.com');

const MAIL = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="2"/><path d="m2.5 5.5 5.5 3.5 5.5-3.5"/></svg>';

export default function () {
  // The example at the top. Every value is the prop's own, and it starts on the defaults
  const LABEL = 'Client', VALUE = 'mia@harbour.com';
  const set = { label: LABEL, description: '', placeholder: '', defaultValue: VALUE, type: 'text', size: 'default', error: '', status: '', prefix: '', suffix: '', hideLabel: false, optional: false, icon: false, disabled: false, readOnly: false };
  const paper = el('div', 'paper from-top'), text = k => safe(set[k].trim()); let live, was = {};
  const draw = k => {
    const typed = live && k !== 'defaultValue' && k !== 'placeholder' ? live.input.value : set.defaultValue, spin = set.status && set.status === was.status && paper.querySelector('.crumb-spinner');
    // An error slides in the first time, and stays still while its words are being typed
    paper.innerHTML = T({ label: text('label') || LABEL, description: text('description'), hint: quote(set.placeholder) || ' ', type: set.type, size: set.size, error: was.error && safe(was.error), prefix: text('prefix'), suffix: text('suffix'), hide: set.hideLabel, optional: set.optional, icon: set.icon && MAIL, off: set.disabled, read: set.readOnly });
    const f = paper.firstChild, error = set.error.trim();
    live = textField(f, { validate: () => error }); live.input.value = typed;
    if (spin) f.querySelector('.crumb-field-box').insertBefore(spin, f.querySelector('.crumb-field-button'));
    live.setError(error); live.setStatus(set.status);
    live.input.addEventListener('input', () => { if (error) live.setError(error); });   // it's set by a prop, so typing doesn't clear it
    was = { error, status: set.status };
  };
  const controls = propControls(set, k => {
    // The placeholder only shows while the field is empty
    if (k === 'placeholder') controls.put('defaultValue', text(k) ? '' : VALUE);
    draw(k); add.draw();
  }, [['label', null, LABEL], ['hideLabel'], ['optional'], ['description', null, null, 'Shown on invoices'], ['placeholder', null, null, 'mia@harbour.com'], ['type', ['text', 'email', 'search', 'password', 'tel', 'url']], ['size', ['small', 'default']], ['icon'], ['prefix'], ['suffix'], ['error', null, null, 'Add their name'], ['status', ['', 'loading', 'success']], ['disabled'], ['readOnly'], ['defaultValue', null, null, VALUE]]);

  const react = () => {
    const word = k => set[k].trim() && attr(k, set[k].trim());
    return `// npm install crumbui\nimport { TextField } from "crumbui"\n${set.icon ? 'import { Mail } from "your-icons"\n' : ''}\n` + tag('TextField', [word('label') || attr('label', LABEL), word('description'), word('placeholder'), set.type !== 'text' && `type="${set.type}"`, set.size !== 'default' && `size="${set.size}"`, word('error'), set.status && `status="${set.status}"`, word('prefix'), word('suffix'), set.hideLabel && 'hideLabel', set.optional && 'optional', set.icon && 'icon={<Mail />}', set.disabled && 'disabled', set.readOnly && 'readOnly', word('defaultValue')]);
  };
  const html = () => {
    const description = quote(set.description.trim()), bad = quote(set.error.trim()), done = set.status === 'success', affix = k => set[k].trim() && `<span class="crumb-field-affix">${quote(set[k].trim())}</span>`;
    const box = [set.icon ? '<svg><!-- your icon --></svg>' : set.type === 'search' && '<svg><!-- search icon --></svg>', affix('prefix'),
      `<input class="crumb-field-input" id="it" type="${set.type}" ${set.defaultValue.trim() ? `value="${quote(set.defaultValue.trim())}" ` : ''}placeholder="${quote(set.placeholder.trim()) || ' '}"${bad ? ' aria-invalid="true" aria-describedby="it-error"' : description ? ' aria-describedby="it-description"' : ''}${set.disabled ? ' disabled' : ''}${set.readOnly ? ' readonly' : ''}>`, affix('suffix'),
      set.status && !(done && bad) && `<span class="crumb-spinner" role="status" data-hide-label${done ? ' data-state="done"' : ''}><!-- spinner --></span>`,
      set.type === 'search' && '<button class="crumb-field-button crumb-field-clear" type="button" aria-label="Clear"><!-- cross --></button>', set.type === 'password' && '<button class="crumb-field-button crumb-field-show" type="button" aria-label="Show password"><!-- eye --></button>'].filter(Boolean);
    return `<link rel="stylesheet" href="tokens.css">\n<link rel="stylesheet" href="spinner.css">\n<link rel="stylesheet" href="text-field.css">\n\n<div class="crumb-field"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${bad ? ' data-error' : ''}>\n  <label class="crumb-field-label" for="it"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || LABEL)}${set.optional ? '<span class="crumb-field-optional">Optional</span>' : ''}</label>\n  <div class="crumb-field-box">\n    ${box.join('\n    ')}\n  </div>\n${description ? `  <div class="crumb-field-note" data-kind="description" id="it-description"${bad ? '' : ' data-show'}><span><span>${description}</span></span></div>\n` : ''}  <div class="crumb-field-note" data-kind="error" id="it-error" aria-live="polite"${bad ? ` data-show><span><span>${bad}</span></span>` : '>'}</div>\n</div>`;
  };
  const add = addIt({
    React: ['jsx', react, 'Installs as a package. Accepts every input attribute, such as name and required.'],
    'Copy code': ['shell', () => 'npx shadcn@latest add https://crumbui.dev/r/text-field.json', 'Copies the files into your project, where you can edit them.'],
    HTML: ['html', html, 'Also needs text-field-html.js, which handles clearing, showing passwords and errors.'],
    'AI agents': ['shell', () => '# This page, as plain text\nhttps://crumbui.dev/text-field.md\n\n# A list of every page\nhttps://crumbui.dev/llms.txt', 'Includes the usage rules, such as writing errors that explain the fix.'],
  }, `Generated from the example.${NOT_YET}`);
  draw();

  // Usage: a picture of the right way, what to do, and what not to do
  const usage = [
    [`<div class="mock">${T({ label: 'Brand name', value: 'Harbour Swim Club' })}</div>`, 'Text', 'Names, titles and other short answers.', 'Don’t use it for more than one line. Use Text area.'],
    [`<div class="mock">${T({ label: 'Client’s email', type: 'email', value: 'mia@harbour.com' })}</div>`, 'Email', 'Email addresses. Phones show a keyboard with @.', 'Don’t leave <code class="chip">type</code> as text. It looks the same, but phones show the ordinary keyboard.'],
    [`<div class="mock">${T({ label: 'Search feedback', type: 'search', value: 'logo', hide: true })}<div class="in">${bar('72%', 12)}</div></div>`, 'Search', 'Finding something in a list. The icon and the clear button are built in.', 'Don’t add your own icon or clear button.'],
    [`<div class="mock">${T({ label: 'New password', type: 'password', value: 'harbour-swim-club' })}</div>`, 'Password', 'Hides the entry. The button to show it is built in.', 'Don’t switch <code class="chip">type</code> to text to show it. The field does that.'],
    [`<div class="mock">${T({ label: 'Client’s email', value: 'mia@harbour', error: 'Add the ending, like .com' })}</div>`, 'Error', 'Pass <code class="chip">validate</code>. The error shows on leaving the field, and clears when the entry is valid.', 'Don’t put an error in <code class="chip">description</code>. The field won’t turn red, and screen readers won’t hear it’s wrong.'],
    [`<div class="mock">${T({ label: 'Website', prefix: 'https://', value: 'harbour.com' })}</div>`, 'Background', 'Put it on a card.', 'Don’t put it straight on the page. The field’s fill is too close to the page colour.'],
  ];

  // Similar components
  const mock = h => `<div class="mock">${h}</div>`, which = similarTiles('Text field', [
    [mock(T({ label: 'Brand name', value: 'Harbour' })), 'Text field', '', 'The answer is one line of text'],
    [mock(A({ label: 'Your feedback', value: 'Could the ropes be a bit thinner?' })), 'Text area', '', 'The answer can be more than one line, such as feedback'],
    [mock(S({ label: 'Month it ends', list: ['March'] })), 'Select', '', 'The answer is chosen from a list, such as months'],
  ]);

  // Every state
  const F = o => () => T({ label: 'Client’s email', type: 'email', hide: true, ...o });
  const description = 'They’ll get a link to leave feedback', bad = 'Add the ending, like .com', good = 'mia@harbour.com';
  const states = stateTiles(['text'], [
    ['Default', 'No interaction', [], F({})],
    ['Hover', 'The pointer is over it', [], F({ look: 'hover' })],
    ['Focus', 'The field has focus', [], F({ value: 'mia@', look: 'focus' })],
    ['Error', 'The value is invalid', ['validate', 'error'], F({ value: 'mia@harbour', error: bad })],
    ['Loading', 'Async validation is pending', ['validateAsync', 'status'], F({ value: good })],
    ['Success', 'Async validation found no error', ['validateAsync', 'status'], F({ value: good })],
    ['Disabled', 'Not interactive', ['disabled'], F({ value: good, off: true })],
    ['Read-only', 'The text can be selected and copied, but not changed', ['readOnly'], F({ value: good, read: true })],
  ]);
  for (const s of ['loading', 'success']) textField(states.querySelector(`[data-row="${s}"] .crumb-field`)).setStatus(s);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const pause = ms => wait(ms * slow()), type = async (i, t) => { for (const c of t) { i.value += c; await pause(90); } };
  const wrap = o => { const d = el('div', 'mock', T({ label: 'Client’s email', type: 'email', description, ...o })); d.f = d.querySelector('.crumb-field'); d.api = textField(d.f); return d; };
  const focus = (d, on) => on ? d.f.dataset.look = 'focus' : delete d.f.dataset.look;
  // Back to the start: what's in it, and nothing else showing
  const start = async (d, value, on) => { focus(d, on); d.api.setStatus(''); d.api.setError(''); d.api.input.value = value; await pause(700); };
  const END = 'Add the ending, like .com', TAKEN = 'Mia’s already invited';
  const form = wrap({ description: 'We’ll send a link', value: '', error: 'Add their email', look: 'focus' }), send = make('Invite'); form.className = 'live beside'; form.append(buttonField(send));
  const passes = wrap({ value: good }); passes.api.setStatus('success');
  const behaviour = behaviourTiles([
    ['Typing', 'The fill gets lighter, and the edge turns blue. No error shows yet.', wrap({ value: 'mia@har', look: 'focus' }), async d => { await start(d, ''); focus(d, true); await pause(500); await type(d.api.input, 'mia@har'); }],
    ['Leaving the field', 'If the entry isn’t valid, an error replaces the description.', wrap({ value: 'mia@harbour', error: END }), async d => { await start(d, 'mia@harbour', true); focus(d, false); d.api.setError(END); await pause(400); }],
    ['Fixing the error', 'The error goes as soon as the entry is valid, before leaving the field.', wrap({ value: good, look: 'focus' }), async d => { focus(d, true); d.api.input.value = 'mia@harbour'; d.api.setError(END); await pause(1000); await type(d.api.input, '.com'); d.api.setError(''); await pause(400); }],
    ['Submitting it empty', 'The error shows only now. Focus moves to the first field with an error.', form, async d => { await start(d, ''); send.dataset.look = 'press'; await pause(160); delete send.dataset.look; d.api.setError('Add their email'); focus(d, true); await pause(400); }],
    ['Async validation passes', 'A spinner shows, then a green tick.', passes, async d => { await start(d, good); d.api.setStatus('loading'); await pause(1500); d.api.setStatus('success'); await pause(500); }],
    ['Async validation fails', 'A spinner shows, then the error.', wrap({ value: good, error: TAKEN }), async d => { await start(d, good); d.api.setStatus('loading'); await pause(1500); d.api.setStatus(''); d.api.setError(TAKEN); await pause(400); }],
    ['Showing the password', 'A line draws across the eye, and the entry shows.', wrap({ label: 'Password', type: 'password', value: 'harbour-swim-club', description: 'At least 12 characters' }), async d => { const eye = d.querySelector('.crumb-field-show'); if (eye.hasAttribute('data-on')) { eye.click(); await pause(700); } eye.click(); await pause(400); }],
    ['Clearing a search', 'The cross fades in with the first letter. Pressing it empties the field.', wrap({ label: 'Search feedback', type: 'search', value: 'logo', description: '' }), async d => { const i = d.api.input, cross = d.querySelector('.crumb-field-clear'); await start(d, '', true); await type(i, 'logo'); await pause(900); cross.click(); await pause(1100); await type(i, 'logo'); focus(d, false); await pause(200); }],
  ]);
  behaviour.querySelector('.crumb-field-show').click();   // rests on its result too

  const access = [[tab, 'Moves focus to the field'], [`<kbd>${svg('<path d="M4.500 4.500h7v7M11.500 4.500l-7 7"/>'.replace(/500/g, '5'))}Escape</kbd>`, 'Clears a search'], ['Screen readers', 'Read the label, then the description or the error'], ['Touch', 'Both sizes become 44 high, with 16 text so iPhones don’t zoom in'], ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The error fades in without sliding']];
  // Every prop: [name, type, default, what it does]
  const props = [
    ['label', 'string', 'Required', 'Visible label, above the field'],
    ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
    ['optional', 'boolean', 'false', 'Shows “Optional” beside the label'],
    ['description', 'ReactNode', null, 'Text under the field. An error replaces it'],
    ['placeholder', 'string', null, 'Shown while the field is empty. It doesn’t replace the label'],
    ['type', '"text" | "search" | "password" | "email" | "tel" | "url"', '"text"', 'Native input type. Search adds a clear button. Password adds a show button'],
    ['size', '"small" | "default"', '"default"', 'Height: 32 or 36'],
    ['icon', 'ReactNode', null, 'An icon before the text. Search has its own'],
    ['prefix', 'string', null, 'Fixed text before the value, such as “https://”'],
    ['suffix', 'string', null, 'Fixed text after the value, such as “px”'],
    ['validate', '(value) => string | undefined', null, 'Returns an error message, or undefined if the value is valid. Called on blur'],
    ['validateAsync', '(value) => Promise<string | undefined>', null, 'Async version of <code class="chip">validate</code>, for server checks. Shows the loading and success states'],
    ['error', 'string', null, 'Error message, instead of <code class="chip">validate</code>. Shows until the prop is cleared'],
    ['status', '"loading" | "success"', null, 'Shows the loading or success state, instead of <code class="chip">validateAsync</code>'],
    ['disabled', 'boolean', 'false', 'Disables the field'],
    ['readOnly', 'boolean', 'false', 'Makes the value read-only. It can still be selected and copied'],
    ['required', 'boolean', 'false', 'Blocks form submission while the field is empty'],
    ['onChange', '(event) => void', null, 'Called on every change. Other input attributes are passed through, such as <code class="chip">name</code>, <code class="chip">value</code> and <code class="chip">autoComplete</code>'],
    ['labels', '{ optional, clear, show, hide, loading, success }', 'English', 'Overrides the built-in text, for translation'],
    ['defaultValue', 'string', null, 'Initial value (uncontrolled)'],
    ['value', 'string', null, 'Controlled value. Use with <code class="chip">onChange</code>'],
  ];
  return pageOf({
    top: { title: 'Text field', lead: 'A single line of text, such as a name, an email, a password or a search.', md: 'text-field.md', stage: paper, controls },
    add,
    usage,
    similar: ['Choose by the answer you need.', which],
    props,
    states: ['Every type has the same states. A chip names the prop that sets the state.', states],
    behaviour,
    access,
  });
}
