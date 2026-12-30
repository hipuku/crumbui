import { el, chip, propControls, given, attr, quote, safe, fourWays, imports, sheets, tag, rest, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { SK } from './skeleton.js';
import { TO } from './toast.js';

let count = 0;
/** A progress bar. `at` from 0 to 1, or left out when it isn't known */
export const PR = ({ label = 'Uploading', at, value, size = 'default', error, hide, noValue, look } = {}) => { const id = 'pr' + count++, known = at !== undefined; return `<div class="crumb-progress"${size === 'default' ? '' : ` data-size="${size}"`}${known || error ? '' : ' data-unknown'}${error ? ' data-failed' : ''}${look ? ` data-look="${look}"` : ''} style="--at:${at ?? 0}"><div class="crumb-progress-head"><span class="crumb-progress-label" id="${id}"${hide ? ' data-hidden' : ''}>${label}</span>${value && !noValue ? `<span class="crumb-progress-value" aria-hidden="true">${value}</span>` : ''}</div><div class="crumb-progress-track" role="progressbar" aria-labelledby="${id}" aria-valuemin="0" aria-valuemax="100"${known ? ` aria-valuenow="${Math.round(at * 100)}"` : ''}${value ? ` aria-valuetext="${value}"` : ''}></div>${error ? `<p class="crumb-progress-note">${error}</p>` : ''}</div>`; };
/** Changes one that's there */
export const move = (p, at, value) => { p.style.setProperty('--at', at); const t = p.querySelector('.crumb-progress-track'), v = p.querySelector('.crumb-progress-value'); t.setAttribute('aria-valuenow', Math.round(at * 100)); if (v && value) { v.textContent = value; t.setAttribute('aria-valuetext', value); } };
const SPIN = `<span class="crumb-spinner"><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/></svg><span class="crumb-spinner-label">Saving</span></span>`;

export default function () {
  const LABEL = 'Uploading';
  // The example at the top. It starts on the defaults, with some of it done
  const set = { label: LABEL, hideLabel: false, value: '40', max: '100', format: 'percent', suffix: '', hideValue: false, size: 'default', error: '' }, stage = el('div', 'callout-stage crumb-card');
  const number = (k, or) => { const v = parseFloat(set[k]); return Number.isFinite(v) ? v : or; }, of = () => { const max = number('max', 100), value = number('value'); return { max, value, at: value === undefined ? undefined : Math.min(1, Math.max(0, max > 0 ? value / max : 0)) }; };
  const words = () => { const { max, value, at } = of(), s = quote(set.suffix.trim()); return at === undefined ? '' : set.format === 'percent' ? `${at < 1 ? Math.min(99, Math.round(at * 100)) : 100}%` : (set.format === 'fraction' ? `${value} of ${max}` : `${value}`) + (s && ` ${s}`); }, t = k => safe(set[k].trim());
  // Changes the one that's there, so it moves to the new amount
  const draw = () => {
    const { at } = of(), next = el('div', '', PR({ label: t('label') || LABEL, at, value: words(), size: set.size, error: t('error'), hide: set.hideLabel, noValue: set.hideValue })).firstChild, now = stage.firstChild; if (!now) return stage.append(next);
    for (const a of ['data-size', 'data-unknown', 'data-failed']) next.hasAttribute(a) ? now.setAttribute(a, next.getAttribute(a)) : now.removeAttribute(a); now.style.setProperty('--at', at ?? 0);
    now.querySelector('.crumb-progress-head').replaceWith(next.querySelector('.crumb-progress-head')); now.querySelector('.crumb-progress-note')?.remove(); if (next.querySelector('.crumb-progress-note')) now.append(next.querySelector('.crumb-progress-note'));
    const a = now.querySelector('.crumb-progress-track'), b = next.querySelector('.crumb-progress-track'); for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); for (const x of b.attributes) a.setAttribute(x.name, x.value);
  };
  const controls = propControls(set, k => {
    // A percentage has no suffix. Typing one moves to the format that has both numbers
    if (k === 'suffix' && set.suffix.trim() && set.format === 'percent') controls.put('format', 'fraction'); if (k === 'format' && set.format === 'percent') controls.put('suffix', '');
    draw(); add.draw();
  }, [['label', null, LABEL], ['hideLabel'], ['value', Number], ['max', Number, null, '8'], ['hideValue'], ['size', ['small', 'default']], ['error', null, null, 'The connection dropped'], ['format', ['percent', 'value', 'fraction']], ['suffix', null, null, 'files']], { value: 'Indeterminate if left empty', max: '100 if left empty', format: 'Or a function', suffix: 'For value and fraction only' });
  const react = () => { const { value, max } = of(); return imports('Progress') + tag('Progress', [given(set, 'label') || attr('label', LABEL), set.hideLabel && 'hideLabel', value !== undefined && `value={${value}}`, max !== 100 && `max={${max}}`, set.format !== 'percent' && `format="${set.format}"`, given(set, 'suffix'), set.hideValue && 'hideValue', set.size !== 'default' && 'size="small"', given(set, 'error')]); };
  const html = () => { const { value, max, at } = of(), w = words(), known = at !== undefined, bad = set.error.trim(); return sheets('progress') + `<div class="crumb-progress"${set.size === 'default' ? '' : ' data-size="small"'}${known || bad ? '' : ' data-unknown'}${bad ? ' data-failed' : ''}${known ? ` style="--at:${+at.toFixed(3)}"` : ''}>\n  <div class="crumb-progress-head">\n    <span class="crumb-progress-label" id="upload"${set.hideLabel ? ' data-hidden' : ''}>${quote(set.label.trim() || LABEL)}</span>\n${w && !set.hideValue ? `    <span class="crumb-progress-value" aria-hidden="true">${w}</span>\n` : ''}  </div>\n  <div\n    class="crumb-progress-track"\n    role="progressbar"\n    aria-labelledby="upload"\n    aria-valuemin="0"\n    aria-valuemax="${max}"\n${known ? `    aria-valuenow="${Math.min(max, Math.max(0, value))}"\n` : ''}${w ? `    aria-valuetext="${w}"\n` : ''}${bad ? '    aria-describedby="upload-error"\n' : ''}  ></div>\n${bad ? `  <p class="crumb-progress-note" id="upload-error" role="alert">${quote(bad)}</p>\n` : ''}</div>`; };
  const add = fourWays('progress', react, html, 'No script. Change --at, aria-valuenow and the words as it goes.', 'Includes the usage rules, such as what to count in.');
  draw();

  // Usage: this kit's own misuses
  const P = o => `<div class="mock">${PR(o)}</div>`, THREE = { at: .375, value: '3 of 8 files' };
  const usage = [
    [P(THREE), 'Format', `Set ${chip('format')} to fraction, and ${chip('suffix')} to what you’re counting, such as files.`, 'Don’t leave it as a percentage when there are only a few things to count.'],
    [P({ label: 'Getting the files ready' }), 'Indeterminate', `Leave ${chip('value')} out until you know the amount.`, `Don’t pass ${chip('0')}. It looks as if nothing is happening.`],
    [P({ ...THREE, error: 'The connection dropped. Upload the rest.' }), 'Error', `Pass ${chip('error')}, with what to do next. The bar stops and turns red.`, `Don’t set ${chip('value')} back to 0. It shows how far it got.`],
    [`<div class="mock"><div class="file-row"><span>Logo final.pdf</span></div>${PR({ label: 'Uploading Logo final.pdf', at: .6, size: 'small', hide: true })}</div>`, 'In a list', `Use the small ${chip('size')} with ${chip('hideLabel')} when the name is already there.`, `Don’t leave ${chip('label')} out. Screen readers still read it.`],
    [P({ at: .5, value: '12 of 24 MB' }), 'Total', `Set ${chip('max')} to the total, and ${chip('value')} to how much is done.`, `Don’t work out a percentage for ${chip('value')} yourself. Progress does that.`],
    [`<div class="fill-w">${TO({ title: '8 files uploaded' })}</div>`, 'Finished', 'Take it away, and show the result or a Toast.', 'Don’t leave a full bar on the page.'],
  ];
  const similar = similarTiles('Progress', [
    [P(THREE), 'Progress', '', 'You know how much is left'],
    [`<div class="mock"><div class="end quiet-word">${SPIN}</div></div>`, 'Spinner', '', 'A short wait, and you don’t know how long'],
    [`<div class="mock">${SK.list(2)}</div>`, 'Skeleton', '', 'A page is loading, and you know its layout'],
  ]);
  const N = o => el('div', 'mock', PR(o));
  const states = stateTiles(['one'], [
    ['Determinate', 'The bar fills to the value', ['value'], () => N(THREE), 'one-col'],
    ['Indeterminate', `A short segment moves along the bar. Shows when there’s no ${chip('value')}`, [], () => N({ label: 'Getting the files ready' }), 'one-col'],
    ['Finished', 'The bar is full', ['value'], () => N({ at: 1, value: '8 of 8 files' }), 'one-col'],
    ['Error', 'The bar stops and turns red', ['error'], () => N({ ...THREE, error: 'The connection dropped. Upload the rest.' }), 'one-col'],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const bar = d => d.firstChild;
  const go = async (d, ...list) => { for (const n of list) { move(bar(d), n / 8, `${n} of 8 files`); await rest(700); } }, WHY = 'The connection dropped. Upload the rest.', why = (d, on) => { bar(d).toggleAttribute('data-failed', on); d.querySelector('.crumb-progress-note').style.visibility = on ? '' : 'hidden'; };
  const known = N({ at: .375, value: '3 of 8 files' }), again = N({ at: .75, value: '6 of 8 files', error: WHY }); why(again, false);
  const behaviour = behaviourTiles([
    ['Value changes', 'The bar animates to each new value.', N({ at: .625, value: '5 of 8 files' }), async d => { move(bar(d), 0, '0 of 8 files'); await rest(900); await go(d, 2, 3, 5); }, 'one-col'],
    ['Value becomes known', 'The short segment moves along the bar until there’s a value. Then the bar fills from the start.', known, async d => { const p = bar(d), l = d.querySelector('.crumb-progress-label'), v = d.querySelector('.crumb-progress-value'); l.textContent = 'Getting the files ready'; v.style.visibility = 'hidden'; move(p, 0, '0 of 8 files'); p.dataset.unknown = ''; await rest(2600); delete p.dataset.unknown; l.textContent = LABEL; v.style.visibility = ''; await rest(200); await go(d, 1, 3); }, 'one-col'],
    ['Failing', 'The bar stops, turns red and shows the error.', N({ ...THREE, error: WHY }), async d => { why(d, false); move(bar(d), 1 / 8, '1 of 8 files'); await rest(900); await go(d, 2, 3); why(d, true); await rest(600); }, 'one-col'],
    ['Trying again', 'The bar turns blue and continues from the same value.', again, async d => { move(bar(d), .375, '3 of 8 files'); why(d, true); await rest(1200); why(d, false); await rest(400); await go(d, 4, 6); }, 'one-col'],
  ]);

  return pageOf({
    top: { title: 'Progress', lead: 'Shows how much of a task is done.', md: 'progress.md', stage, controls },
    add, usage,
    similar: ['Choose by what you know about the wait.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      ['Screen readers', 'Read the label and the words at the end, such as “3 of 8 files”'], ['Error', 'What went wrong is read straight away'], ['Colour', 'When it fails, words say so too'],
      ['Keyboard', 'Not focusable, because it has no action'], ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'It jumps to each amount, and fades when the amount isn’t known'],
    ],
    props: [
      ['label', 'string', 'Required', 'Visible label'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
      ['value', 'number', null, 'Current amount. Without it, the bar is indeterminate'],
      ['max', 'number', '100', 'Total amount'],
      ['hideValue', 'boolean', 'false', 'Visually hides the value. Screen readers still read it'],
      ['size', '"small" | "default"', '"default"', 'Bar height: 4 or 8'],
      ['error', 'ReactNode', null, 'Error message. Stops the bar and turns it red'],
      ['format', '"percent" | "value" | "fraction" | (value, max) => string', '"percent"', 'How the amount is written: 40%, 3 or 3 of 8. A function returns its own words'],
      ['suffix', 'string', null, 'Text after the amount, such as files. For value and fraction'],
    ],
  });
}
