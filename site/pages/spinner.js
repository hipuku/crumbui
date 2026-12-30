import { el, bar, chip, propControls, given, attr, quote, safe, fourWays, imports, sheets, tag, rest, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { SK } from './skeleton.js';
import { PR } from './progress.js';

const spinner = (label, { size = 'default', show = false, state = '', look = '' } = {}) =>
  `<span class="crumb-spinner" role="status"${size === 'default' ? '' : ` data-size="${size}"`}${show ? '' : ' data-hide-label'}${state ? ` data-state="${state}"` : ''}${look ? ` data-look="${look}"` : ''}><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg><span class="crumb-spinner-label">${label}</span></span>`;

export default function () {
  const LABEL = 'Loading feedback', LOADED = 'Loaded';
  // The example at the top. It starts on the defaults
  const set = { label: LABEL, size: 'default', hideLabel: false, done: false }, stage = el('div', '', spinner(LABEL, { show: true })), one = stage.firstChild, words = () => set.label.trim() || (set.done ? LOADED : LABEL);
  // Changes the one that's there, so it never starts again
  const draw = () => { one.dataset.size = set.size; one.toggleAttribute('data-hide-label', set.hideLabel); set.done ? one.dataset.state = 'done' : delete one.dataset.state; one.lastChild.innerHTML = safe(words()); };
  const controls = propControls(set, k => {
    // The label says what's true now, unless someone has changed it
    if (k === 'done' && [LABEL, LOADED].includes(set.label)) controls.put('label', set.done ? LOADED : LABEL);
    draw(); add.draw();
  }, [['label', null, () => set.done ? LOADED : LABEL], ['size', ['default', 'large']], ['hideLabel'], ['done']]);
  const react = () => imports('Spinner') + tag('Spinner', [given(set, 'label') || attr('label', words()), set.size !== 'default' && 'size="large"', set.hideLabel && 'hideLabel', set.done && 'done']);
  const html = () => sheets('spinner') + `<span class="crumb-spinner" role="status"${set.size === 'default' ? '' : ' data-size="large"'}${set.hideLabel ? ' data-hide-label' : ''}${set.done ? ' data-state="done"' : ''}>\n  <svg viewBox="0 0 16 16" aria-hidden="true">\n    <circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/>\n    <circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/>\n    <path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/>\n  </svg>\n  <span class="crumb-spinner-label">${quote(words())}</span>\n</span>`;
  const add = fourWays('spinner', react, html, 'No script. Change data-state and the words when it’s done.', 'Includes the usage rules, such as naming what’s loading.');
  draw();

  // Usage: this kit's own misuses
  const busy = `<span class="crumb-button" data-variant="primary" data-state="loading"><span class="crumb-button-label">Send feedback</span><span class="crumb-button-status"><svg viewBox="0 0 16 16"><circle class="crumb-button-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-button-close" cx="8" cy="8" r="6" pathLength="100"/></svg></span></span>`;
  const rows = [80, 60].map(w => `<div class="row line"><span class="dot"></span>${bar(w + '%')}</div>`).join(''), large = `<div class="mock">${bar('48%', 12)}<div class="blank mid">${spinner(LABEL, { size: 'large' })}</div></div>`;
  const usage = [
    [`<div class="mock"><div class="mid small">${spinner(LABEL, { show: true })}</div></div>`, 'Label', `Name what’s loading in ${chip('label')}. The label shows, unless ${chip('hideLabel')} is set.`, 'Don’t write “Please wait”. It doesn’t say what’s loading.'],
    [`<div class="mock">${rows}<div class="mid low small">${spinner('Loading more', { show: true })}</div></div>`, 'In a line', `Leave ${chip('size')} as default. The label goes beside it.`, `Don’t use ${chip('large')} in a line. It’s taller than the words.`],
    [`<div class="mock">${bar('48%', 12)}<div class="blank mid small">${spinner(LABEL, { size: 'large', show: true })}</div></div>`, 'In an empty space', `Set ${chip('size')} to large. The label goes underneath.`, 'Don’t add your own words next to it. They’re read out twice.'],
    [`<div class="mock"><div class="blank">${bar('70%')}</div><div class="end">${busy}</div></div>`, 'In a button', `Set ${chip('loading')} on Button. It has its own spinner.`, 'Don’t put a Spinner inside a Button.'],
    [large, 'Several things', 'Use one for everything that loads together.', 'Don’t add one to every row.'],
    [`<div class="mock"><div class="end quiet-word">${spinner('Saving', { show: true })}</div></div>`, 'Colour', 'It takes the colour of the words around it.', 'Don’t set a colour on it. Set it on the text it belongs to.'],
  ];
  const similar = similarTiles('Spinner', [
    [large, 'Spinner', '', 'One part is loading, and the time left isn’t known'],
    [`<div class="mock"><div class="blank">${bar('70%')}</div><div class="end">${busy}</div></div>`, 'Button', 'loading', 'An action is running. It has its own spinner'],
    [`<div class="mock">${SK.list(2)}</div>`, 'Skeleton', '', 'A page or a list is loading, and its layout is known'],
    [`<div class="mock">${PR({ at: .375, value: '3 of 8 files' })}</div>`, 'Progress', '', 'The amount left is known, such as an upload'],
  ]);
  const both = o => () => `${spinner(o.state ? LOADED : LABEL, o)}${spinner(o.state ? LOADED : LABEL, { ...o, size: 'large' })}`;
  const states = stateTiles(['both'], [['Loading', 'The line draws around the circle, then clears from its start', [], both({})], ['Done', 'The ring closes and a tick shows', ['done'], both({ state: 'done' })]]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const N = o => el('div', 'steady', spinner(LABEL, { size: 'large', ...o }));
  const behaviour = behaviourTiles([
    ['Showing', 'It appears after a 360 ms delay, so a short wait shows no spinner.', N(), async d => { d.innerHTML = ''; await rest(700); d.innerHTML = spinner(LABEL, { size: 'large' }); await rest(1800); }],
    ['Finishing', 'The ring closes, then a tick draws.', N({ state: 'done' }), async d => { const s = d.firstChild; delete s.dataset.state; await rest(1500); s.dataset.state = 'done'; await rest(700); }],
  ]);

  return pageOf({
    top: { title: 'Spinner', lead: 'Shows that something is loading, when the remaining time is unknown.', md: 'spinner.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what’s known about the wait.', similar],
    states: ['Each tile shows default, then large. A chip names the prop that sets the state.', states],
    behaviour,
    access: [['Screen readers', 'Read the label once, such as “Loading feedback”, then “Loaded”'], ['Keyboard', 'Not focusable, because it has no action'], ['Colour', 'Matches the words around it, so the contrast is the same'], ['Reduced motion', 'It fades in and out instead of turning']],
    props: [
      ['label', 'string', 'Required', 'Visible label. Names what’s loading'],
      ['size', '"default" | "large"', '"default"', 'Diameter: 16 or 24'],
      ['hideLabel', 'boolean', 'false', 'Visually hides the label. Screen readers still read it'],
      ['done', 'boolean', 'false', 'Shows a tick when something finishes in place, such as saving. Update the label as well'],
    ],
  });
}
