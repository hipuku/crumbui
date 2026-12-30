import { NOT_YET } from '../published.js';
import { el, label, make, I, wait, field, go, bar, tab, enter, space, stateTiles, behaviourTiles, press, rest, buttonOrLink, button, addIt, wrap, pageOf, propControls, attr, inside, safe } from '../site.js';

export default function () {
// The example at the top. Every value is the prop's own, and it starts on the defaults
const WORDS = 'Send feedback';
const set = { variant: 'secondary', size: 'default', children: WORDS, iconBefore: false, iconAfter: false, fullWidth: false, loading: false, disabled: false };
const icons = () => set.iconBefore || set.iconAfter;
// While it's being typed, an empty label with no icon keeps the old words
const words = () => set.children.trim() || (icons() ? '' : WORDS);
const STATUS = '<span class="crumb-button-status" aria-hidden="true"><svg viewBox="0 0 16 16"><circle class="crumb-button-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-button-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-button-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg></span>';
const main = make(''), mainField = field(main, 'center'), stage = el('div', 'fit'); stage.append(mainField); main.insertAdjacentHTML('beforeend', STATUS);
let running = false;
main.onclick = async () => { if (set.loading) return; running = true; await go(mainField, () => wait(1600), { loading: 'Sending', success: 'Sent' }); running = false; draw(); };
function draw() {
  const only = !words();
  main.querySelector('.crumb-button-label').innerHTML = (set.iconBefore ? I.plus : '') + safe(words()) + (set.iconAfter ? I.plus : '');
  main.dataset.variant = set.variant; main.dataset.size = set.size; main.disabled = set.disabled;
  main.toggleAttribute('data-full-width', set.fullWidth);
  main.toggleAttribute('data-icon-only', only); only ? main.setAttribute('aria-label', WORDS) : main.removeAttribute('aria-label');
  if (running) return;   // the action is showing its own state
  if (set.loading) { main.offsetWidth; main.dataset.state = 'loading'; main.setAttribute('aria-disabled', 'true'); } else { delete main.dataset.state; main.removeAttribute('aria-disabled'); }
}
const controls = propControls(set, key => {
  // Only what the code itself rules out: a button with no words needs one icon, and can't be full width
  if (!set.children.trim()) {
    if (key === 'fullWidth' && set.fullWidth) controls.put('children', WORDS);
    else if (!icons()) { if (key !== 'children') controls.put('children', WORDS); }
    else { if (set.fullWidth) controls.put('fullWidth', false); if (set.iconBefore && set.iconAfter) controls.put(key === 'iconAfter' ? 'iconBefore' : 'iconAfter', false); }
  }
  draw(); add.draw();
}, [['children', null, () => !icons() && WORDS], ['variant', ['primary', 'secondary', 'ghost', 'danger']], ['size', ['small', 'default', 'large']], ['fullWidth'], ['iconBefore'], ['iconAfter'], ['loading'], ['disabled']], { fullWidth: 'Needs children' });
draw();
const react = () => {
  const only = !words(), o = [set.variant !== 'secondary' && `variant="${set.variant}"`, set.size !== 'default' && `size="${set.size}"`, set.iconBefore && 'iconBefore={<Plus />}', set.iconAfter && 'iconAfter={<Plus />}', set.fullWidth && 'fullWidth', set.loading && 'loading', set.disabled && 'disabled', only && attr('aria-label', WORDS), 'action={sendFeedback}'].filter(Boolean);
  return `// npm install crumbui\nimport { Button } from "crumbui"\n${icons() ? 'import { Plus } from "your-icons"\n' : ''}\n${only ? wrap('Button', o).replace(/>$/, ' />').replace('\n />', '\n/>') : wrap('Button', o) + `\n  ${inside(words())}\n</Button>`}`;
};
const html = () => {
  const only = !words(), o = ['class="crumb-button"', set.variant !== 'secondary' && `data-variant="${set.variant}"`, set.size !== 'default' && `data-size="${set.size}"`, only && 'data-icon-only', set.fullWidth && 'data-full-width', set.loading && 'data-state="loading"', set.loading && 'aria-disabled="true"', set.disabled && 'disabled', only && `aria-label="${WORDS}"`].filter(Boolean);
  const icon = '<svg><!-- your icon --></svg>', parts = [set.iconBefore && icon, safe(words()), set.iconAfter && icon].filter(Boolean).join('\n    ');
  return `<link rel="stylesheet" href="tokens.css">\n<link rel="stylesheet" href="button.css">\n\n${wrap('button', o)}\n  <span class="crumb-button-label">${parts.includes('\n') ? `\n    ${parts}\n  ` : parts}</span>${set.loading ? '\n  <span class="crumb-button-status" aria-hidden="true"><!-- ring --></span>' : ''}\n</button>`;
};
  const add = addIt({
  React: ['jsx', react, 'Installs as a package.'],
  'Copy code': ['shell', () => 'npx shadcn@latest add https://crumbui.dev/r/button.json', 'Copies the files into your project, where you can edit them.'],
  HTML: ['html', html, 'Works with Vue, Svelte or plain HTML. The loading, success and error states need button-html.js.'],
  'AI agents': ['shell', () => '# This page, as plain text\nhttps://crumbui.dev/button.md\n\n# A list of every page\nhttps://crumbui.dev/llms.txt', 'Includes the usage rules, such as one Primary per view.'],
  }, `Generated from the example.${NOT_YET}`);

// Usage: a picture of the right way, what to do, and what not to do
const B = (t, v, o = '') => `<button type="button" class="crumb-button${o.includes('dim') ? ' dim' : ''}" data-variant="${v}" ${o.replace('dim', '')}><span class="crumb-button-label">${t}</span></button>`;
const ask = (a, b) => `<div class="mock">${bar('62%', 12)}${bar('100%')}<div class="end">${a}${b}</div></div>`;
const usage = [
  [`<div class="mock"><div class="blank">${bar('70%')}</div><div class="end">${B('Send feedback', 'primary')}</div></div>`, 'Primary', 'The main action, once per view.', 'Don’t put two in one view. Make the others Secondary or Ghost.'],
  [`<div class="mock"><div class="row" style="flex-wrap:nowrap">${bar('40%', 12)}<span style="flex:1"></span>${B('Share', 'secondary')}${B('Export', 'secondary')}</div>${bar('100%')}${bar('76%')}</div>`, 'Secondary', 'Every other action. It’s the default.', 'Don’t swap it for Ghost to save space. Ghost has no background until hover, so it can look like plain text.'],
  [`<div class="mock"><div class="row" style="flex-wrap:nowrap"><span class="dot"></span>${bar('44%')}</div>${bar('92%')}<div class="row" style="gap:4px;margin:-4px 0 -8px -8px">${B(I.reply + 'Reply', 'ghost', 'data-size="small" data-look="hover"')}${B(I.edit, 'ghost', 'data-size="small" data-icon-only')}${B(I.cross, 'ghost', 'data-size="small" data-icon-only')}</div></div>`, 'Ghost', 'Small or repeated actions, such as a row of icons. The background appears on hover.', 'Don’t use it as a link. If it opens a page, use Link.'],
  [`<div class="mock">${bar('62%', 12)}${bar('100%')}<div class="end">${B('Cancel', 'ghost', 'dim')}${B('Delete brand', 'danger')}</div></div>`, 'Danger', 'The confirmation step of an action that can’t be undone.', 'Don’t use it on the button that opens the confirmation. That one is Secondary.'],
  [ask(B('Cancel', 'ghost', 'dim'), B('Send invite', 'primary', 'data-state="loading"').replace('</button>', STATUS + '</button>')), 'Loading', 'Pass <code class="chip">action</code>. The button sets the loading, success and error states.', 'Don’t change the label to “Sending…” yourself. The button changes width, and the ring and the tick don’t show.'],
  [`<div class="mock"><div class="blank">${bar('70%')}</div>${B('Sign in', 'primary', 'data-full-width')}</div>`, 'Full width', 'Pass <code class="chip">fullWidth</code> on phones and in narrow forms, such as signing in.', 'Don’t use it on an icon-only button. It does nothing there.'],
];


// Every state, in every variant
const variants = ['primary', 'secondary', 'ghost', 'danger'];
const S = (extra = '') => v => button('Send', { variant: v, extra }), held = state => v => S(`data-state="${state}" aria-disabled="true"`)(v).replace('</button>', STATUS + '</button>');
const states = stateTiles(variants, [
  ['Default', 'No interaction', [], S()],
  ['Hover', 'The pointer is over it', [], S('data-look="hover"')],
  ['Pressed', 'It’s held down', [], S('data-look="press"')],
  ['Focus', 'Keyboard focus', [], S('data-look="focus"')],
  ['Loading', 'The action is pending', ['action', 'loading'], held('loading')],
  ['Success', 'The action resolved', ['action'], held('done')],
  ['Error', 'The action threw an error', ['action'], v => `<span class="crumb-button-field">${S()(v)}<span class="crumb-button-message" data-show>Try again.</span></span>`],
  ['Disabled', 'Not interactive', ['disabled'], S('disabled')],
]);

// Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
const B2 = (words, state, more = {}) => { const b = make(words, { 'data-variant': 'primary', ...more }), f = field(b, 'center'); b.insertAdjacentHTML('beforeend', STATUS); f.b = b; f.querySelector('p').removeAttribute('role'); f.put = s => { if (s) b.dataset.state = s; else delete b.dataset.state; }; f.put(state); return f; };
// Back to the label, then a press. A ring only shows after 150 ms
const from = async f => { f.show(''); f.put(''); await rest(800); await press(f.b); };
const failed = B2('Send invite'), again = B2('Export files', 'loading', { 'data-look': 'focus' }), NO = 'Couldn’t send it. Try again.'; failed.show(NO);
const behaviour = behaviourTiles([
  ['Holding it down', 'It scales down and loses its shadow.', B2('Send', '', { 'data-look': 'press' }), async f => { delete f.b.dataset.look; await rest(800); f.b.dataset.look = 'press'; await rest(500); }],
  ['Taking a while', 'With <code class="chip">action</code>, a ring replaces the label after 150 ms, and stays for at least 500 ms. The width stays the same.', B2('Send feedback', 'loading'), async f => { await from(f); await rest(150); f.put('loading'); await rest(400); }],
  ['Finishing', 'The ring closes, and a tick shows for 1.2 seconds. Then the label returns.', B2('Send feedback', 'done'), async f => { await from(f); await rest(150); f.put('loading'); await rest(1400); f.put('done'); await rest(500); }],
  ['Finishing at once', 'No ring shows, only the tick.', B2('Save draft', 'done'), async f => { await from(f); f.put('done'); await rest(500); }],
  ['Failing', 'The label returns, and the error shows underneath until the next press.', failed, async f => { await from(f); await rest(150); f.put('loading'); await rest(1200); f.put(''); f.show(NO); await rest(400); }],
  ['Pressing it while it loads', 'Nothing happens. Keyboard focus stays on the button.', again, async f => { f.put(''); await rest(800); await press(f.b); f.b.dataset.look = 'focus'; await rest(150); f.put('loading'); await rest(1200); }],
]);

// Every prop: [name, type, default, what it does]
const props = [
  ['children', 'ReactNode', null, 'Label text. Wraps when it doesn’t fit'],
  ['variant', '"primary" | "secondary" | "ghost" | "danger"', '"secondary"', 'Visual style, by importance'],
  ['size', '"small" | "default" | "large"', '"default"', 'Height: 32, 36 or 44'],
  ['fullWidth', 'boolean', 'false', 'Fills the container’s width. Ignored on icon-only buttons'],
  ['iconBefore', 'ReactNode', null, 'An icon before the label. With no label, add an <code class="chip">aria-label</code>'],
  ['iconAfter', 'ReactNode', null, 'An icon after the label'],
  ['loading', 'boolean', 'false', 'Controlled loading state'],
  ['disabled', 'boolean', 'false', 'Disables the button'],
  ['action', '() => unknown', null, 'Called on press. Sets the loading, success and error states from the returned promise'],
  ['onClick', '(event) => void', null, 'Called on press. Doesn’t set the loading, success or error state. Other button attributes are passed through, such as <code class="chip">type</code> and <code class="chip">id</code>'],
  ['labels', '{ loading, success, error, newTab }', 'English', 'Overrides the built-in text, for translation'],
];
const keys = [[tab, 'Moves focus to the button'], [`<span class="row">${space}${enter}</span>`, 'Presses it'], ['Screen readers', 'Read the label, then “Loading” and “Done”, or the error'], ['Touch', 'At least 44 high at every size'], ['Reduced motion', 'Scaling, sliding and spinning stop. Fades stay']];

return pageOf({
  top: { title: 'Button', lead: 'Runs an action and shows its progress.', md: 'button.md', stage, controls },
  add,
  usage,
  similar: ['A button does something here. A link goes somewhere else.', buttonOrLink(), el('p', 'small', 'For developers: if a button’s only job is to open a page, such as “Start a project”, give it an <code class="chip">href</code>. It looks the same, and people can open it in a new tab.')],
  props,
  states: ['Every variant has the same states. From the left: Primary, Secondary, Ghost and Danger. A chip names the prop that sets the state.', states],
  behaviour,
  access: keys,
});
}
