import { LISTENED, el, chip, propControls, given, inside, quote, safe, fourWays, imports, sheets, tag, rest, button, again, similarTiles, behaviourTiles, pageOf } from '../site.js';
import { CO } from './callout.js';

const LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.500" y="7" width="9" height="6.500" rx="1.500"/><path d="M5.500 7V5a2.500 2.500 0 0 1 5 0v2"/></svg>';

/** A badge. A number makes it a count */
export const B = (t, { variant = 'neutral', icon, max = 99 } = {}) => { const n = typeof t === 'number'; return `<span class="crumb-badge"${variant === 'neutral' ? '' : ` data-variant="${variant}"`}${n ? ' data-count' : ''}>${icon || ''}<span class="crumb-badge-text">${n && t > max ? max + '+' : t}</span></span>`; };
/** Changes the words with movement */
export const swap = (b, t, variant) => { const old = b.querySelector('.crumb-badge-text'), n = old.cloneNode(); n.textContent = t; n.dataset.new = Number(t) < Number(old.textContent) ? 'down' : 'up'; old.replaceWith(n); if (variant) b.dataset.variant = variant; };
const WORDS = { neutral: 'Draft', info: 'New', success: 'Approved', warning: 'In review', error: 'Overdue' };

export default function () {
  // The example at the top. It starts on the defaults. Only digits are passed as a number
  const set = { children: WORDS.neutral, variant: 'neutral', icon: false, max: '99', label: '' }, stage = el('div', 'paper fit'); let was = 'neutral';
  const words = () => set.children.trim() || WORDS[set.variant], count = () => /^\d+$/.test(words()) ? Number(words()) : null, max = () => { const n = Math.round(parseFloat(set.max)); return Number.isFinite(n) ? n : 99; };
  const draw = () => { stage.innerHTML = B(count() ?? safe(words()), { variant: set.variant, icon: set.icon && LOCK, max: max() }); };
  const controls = propControls(set, k => {
    // The text follows the variant, unless someone has changed it. Only a number has a highest number and something it counts
    if (k === 'variant') { if (set.children === WORDS[was]) controls.put('children', WORDS[set.variant]); was = set.variant; }
    if ((k === 'max' && max() !== 99 || k === 'label' && set.label.trim()) && count() === null) controls.put('children', '12');
    if (k === 'children' && count() === null) { controls.put('max', '99'); controls.put('label', ''); }
    draw(); add.draw();
  }, [['children', null, () => WORDS[set.variant]], ['variant', Object.keys(WORDS)], ['label', null, null, 'new comments'], ['max', Number, '99'], ['icon']], { children: 'Text or a number', max: 'For numbers only', label: LISTENED });
  const react = () => {
    const n = count(), props = [set.variant !== 'neutral' && `variant="${set.variant}"`, set.icon && 'icon={<LockIcon />}', n !== null && max() !== 99 && `max={${max()}}`, given(set, 'label')];
    return imports('Badge') + (set.icon ? 'import { LockIcon } from "your-icons"\n\n' : '') + tag('Badge', props, `  ${n === null ? inside(words()) : `{${n}}`}`).replace(/^(<[^\n]*)\n +(.*)\n(<\/Badge>)$/, '$1$2$3');
  };
  const html = () => { const n = count(), label = quote(set.label.trim()); return sheets('badge') + `<span class="crumb-badge"${set.variant === 'neutral' ? '' : ` data-variant="${set.variant}"`}${n === null ? '' : ' data-count'}>\n${set.icon ? '  <!-- an icon, 12 wide -->\n' : ''}  <span class="crumb-badge-text">${n === null ? quote(words()) : n > max() ? max() + '+' : n}</span>\n</span>${label ? `\n<!-- In words only screen readers read: ${label} -->` : ''}`; };
  const add = fourWays('badge', react, html, 'Works with Vue, Svelte or plain HTML. No script.', 'Includes the usage rules, such as what each colour means.');
  draw();

  // Usage: this kit's own misuses
  const row = (name, b) => `<div class="file-row"><span>${name}</span>${b}</div>`, m = (...rows) => `<div class="mock">${rows.join('')}</div>`;
  const usage = [
    [m(row('Logo final', B('Approved', { variant: 'success' })), row('Packaging', B('Overdue', { variant: 'error' }))), 'Kind', `Set ${chip('variant')} by what it means: ${chip('info')} is new, ${chip('success')} is finished, ${chip('warning')} needs someone, ${chip('error')} is wrong or late.`, `Don’t use the colours for categories, such as Brand and Print. Those are ${chip('neutral')}.`],
    [m(row('Guidelines', B('In review', { variant: 'warning' }))), 'Words', 'One or two words that say what the colour means.', 'Don’t write a sentence. It stays on one line, and is cut short with three dots.'],
    [m(row('Feedback', B(12, { variant: 'info' }))), 'Number', `Pass it to ${chip('children')} as a number, and say what it counts in ${chip('label')}.`, `Don’t pass it as text, such as “12”. ${chip('max')} only works on a number.`],
    [m(row('Guidelines', B('Locked', { icon: LOCK }))), 'Icon', `Pass ${chip('icon')} with a word that says the same thing.`, 'Don’t pass it without text. Screen readers skip it.'],
    [m(row('Logo final', B('In review', { variant: 'warning' })), `<div class="end">${button('Approve')}</div>`), 'Pressing', 'Use it to show something. Put a Button beside it to change it.', `Don’t add ${chip('onClick')}. It has no hover, and the keyboard can’t reach it.`],
    [m(row('Logo final', B('Approved', { variant: 'success' }))), 'Changing', `Change ${chip('children')} or ${chip('variant')} on the same Badge. The new words move in.`, `Don’t give it a new ${chip('key')} each time. It changes without moving.`],
  ];
  const similar = similarTiles('Badge', [
    [m(row('Logo final', B('Approved', { variant: 'success' })), row('Guidelines', B('In review', { variant: 'warning' }))), 'Badge', '', 'The state of one thing, or a number'],
    [`<div class="fill-w">${CO({ variant: 'warning', title: '2 files need your approval', text: 'The client can’t see them until you do.' })}</div>`, 'Callout', '', 'It needs a sentence, or something has to be done'],
    [m(row('Logo final', button('Approve', { size: 'small' }))), 'Button', '', 'It does something when it’s pressed'],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const file = (name, t, o) => m(row(name, B(t, o))).replace(/^<div class="mock">|<\/div>$/g, ''), S = d => d.querySelector('.crumb-badge');
  const behaviour = behaviourTiles([
    ['Changing status', 'The new text slides up into place, and the colour changes at the same time.', el('div', 'mock', file('Logo final', 'Approved', { variant: 'success' })), again(file('Logo final', 'In review', { variant: 'warning' }), async d => { await rest(900); swap(S(d), 'Approved', 'success'); await rest(500); })],
    ['Counting up', 'The new number slides up.', el('div', 'mock', file('Feedback', 5, { variant: 'info' })), again(file('Feedback', 3, { variant: 'info' }), async d => { for (const n of [4, 5]) { await rest(700); swap(S(d), n); } await rest(400); })],
    ['Counting down', 'The new number slides down.', el('div', 'mock', file('Feedback', 3, { variant: 'info' })), again(file('Feedback', 5, { variant: 'info' }), async d => { for (const n of [4, 3]) { await rest(700); swap(S(d), n); } await rest(400); })],
    ['Going over the maximum', `Above ${chip('max')}, a plus shows and the width stays the same.`, el('div', 'mock', file('Feedback', 100, { variant: 'info' })), again(file('Feedback', 98, { variant: 'info' }), async d => { for (const n of [99, '99+']) { await rest(700); swap(S(d), n); } await rest(400); })],
  ]);

  return pageOf({
    top: { title: 'Badge', lead: 'A short status or a number.', md: 'badge.md', stage, controls },
    add, usage,
    similar: ['Choose by how much it has to say, and whether it can be pressed.', similar],
    behaviour,
    access: [
      ['Colour', 'The text states the status, so it doesn’t rely on colour alone'], ['Contrast', 'At least 4.5:1 between the text and the background, in light and dark'],
      ['Number', 'The <code class="chip">label</code> is read after the number, such as 12 new comments'], ['Keyboard', 'Not focusable'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The new text fades in without sliding'],
    ],
    props: [
      ['children', 'string | number', 'Required', 'One or two words, or a number'],
      ['variant', '"neutral" | "info" | "success" | "warning" | "error"', '"neutral"', 'Status colour'],
      ['label', 'string', null, 'Label for screen readers. Not visible. Says what the number counts'],
      ['max', 'number', '99', 'Highest number shown. Above it, shows a plus'],
      ['icon', 'ReactNode', null, 'Icon before the text, 12 by 12'],
    ],
  });
}
