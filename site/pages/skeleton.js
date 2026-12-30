import { ANY, LISTENED, el, chip, propControls, componentPick, given, attr, quote, fourWays, imports, sheets, tag, rest, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { AV } from './avatar.js';
import { B } from './badge.js';
import { PR } from './progress.js';

const S = (shape, w, h) => `<span class="crumb-skeleton" data-shape="${shape}" style="${w ? `--w:${w};` : ''}${h ? `--tall:${h}` : ''}" aria-hidden="true"></span>`;
const ROWS = [['Mia Torres', 'The logo reads well', '55%', '80%'], ['Tom Reid', 'Can the blue be darker?', '40%', '90%'], ['Asha Singh', 'Approved on my side', '50%', '70%']];
/** Skeletons laid out like real content */
export const SK = {
  shape: S,
  list: n => `<div class="crumb-skeleton-shapes load-list">${ROWS.slice(0, n).map(r => `<div class="load-row">${S('circle')}<div>${S('text', r[2])}${S('text', r[3])}</div></div>`).join('')}</div>`,
};
const REAL = {
  list: n => `<div class="crumb-skeleton-content load-list">${ROWS.slice(0, n).map(r => `<div class="load-row">${AV(r[0], { hide: true })}<div><p class="strong">${r[0]}</p><p class="quiet-word">${r[1]}</p></div></div>`).join('')}</div>`,
  get card() { return `<div class="crumb-skeleton-content load-card"><div class="load-art"><svg viewBox="-24 -32 48 64" aria-hidden="true"><path d="M-2-24a16 16 0 0 0 0 32zM2-8a16 16 0 0 1 0 32z"/></svg></div><div class="load-end"><p class="strong">Logo final</p>${B('In review', { variant: 'warning' })}</div><p class="quiet-word">Version 3, updated today</p></div>`; },
  words: `<div class="crumb-skeleton-content"><p class="strong">Logo rules</p><p>Keep the clear space around the logo the same as the height of its first letter. Use the full-colour version on white and on pale photos.</p></div>`,
};
const SHAPES = { list: SK.list(3), card: `<div class="crumb-skeleton-shapes load-card">${S('rectangle', '', '120px')}<div class="load-end">${S('text', '40%')}<span class="crumb-skeleton load-tag" data-shape="rectangle" aria-hidden="true"></span></div>${S('text', '64%')}</div>`, words: `<div class="crumb-skeleton-shapes">${S('text', '32%')}${S('text')}${S('text')}${S('text', '60%')}</div>` };

export default function () {
  const LABEL = 'Loading files', WHICH = { List: 'list', Card: 'card', Text: 'words' };
  // The example at the top. Each component has its own props, and starts on the defaults
  const one = { shape: 'text', width: '', height: '', lines: '1' }, group = { label: LABEL, loading: true, fallback: 'List' }, stage = el('div', 'load-stage crumb-card');
  const length = v => /^\d+(\.\d+)?$/.test(v.trim()) ? v.trim() + 'px' : /^\d+(\.\d+)?(%|px|rem|em|ch)$/.test(v.trim()) ? v.trim() : '', lines = () => Math.min(20, Math.max(1, Math.round(parseFloat(one.lines)) || 1)), single = () => which.now() === 'Skeleton';
  const last = () => length(one.width) ? `calc(${length(one.width)} * .6)` : '60%', list = () => Array.from({ length: lines() }, (_, i) => [lines() > 1 && i === lines() - 1 ? last() : length(one.width), length(one.height)]);
  // The delay only runs when loading starts. Any other change shows at once
  const draw = k => {
    const kind = WHICH[group.fallback];
    stage.innerHTML = single() ? `<div class="crumb-skeleton-shapes">${list().map(([w, h]) => S(one.shape, w, h)).join('')}</div>` : `<span class="crumb-skeleton-label" role="status">${group.loading ? quote(group.label.trim() || LABEL) : ''}</span>` + (group.loading ? SHAPES[kind] : kind === 'list' ? REAL.list(3) : REAL[kind]);
    if (k !== 'loading') stage.querySelectorAll('.crumb-skeleton-shapes').forEach(n => { n.style.animationDelay = '0s, var(--crumb-time-swap)'; n.style.animationDuration = '0s, calc(var(--crumb-time-turn) * 2.5)'; });
  };
  const change = k => {
    // A circle and a block don't have lines. Only a block has a height, and without one it can't be seen
    const c = boxes.Skeleton; if (k === 'shape') { if (one.shape !== 'text') c.put('lines', '1'); c.put('height', one.shape === 'rectangle' ? '120' : ''); }
    if (k === 'lines' && lines() > 1 && one.shape !== 'text' || k === 'height' && one.height && one.shape !== 'rectangle') { c.put('shape', k === 'lines' ? 'text' : 'rectangle'); if (k === 'lines') c.put('height', ''); else c.put('lines', '1'); }
    draw(k); add.draw();
  };
  const boxes = {
    Skeleton: propControls(one, change, [['shape', ['text', 'circle', 'rectangle']], ['width', null, null, '240'], ['height', null, () => one.shape === 'rectangle' ? '120' : ''], ['lines', Number, '1', '1', [1, 20]]], { width: 'Or a value such as 60%', height: 'For rectangle only', lines: 'For text only' }, { width: 'px', height: 'px' }),
    SkeletonGroup: propControls(group, change, [['label', null, LABEL], ['loading'], ['fallback', Object.keys(WHICH)]], { label: LISTENED, fallback: ANY }),
  }, which = componentPick(boxes, change);
  const value = (k, v) => /^\d/.test(v) && !/[^\d.]/.test(v) ? `${k}={${v}}` : `${k}="${v}"`;
  const shapes = { list: '<>\n    <Skeleton shape="circle" />\n    <Skeleton lines={2} />\n  </>', card: '<>\n    <Skeleton shape="rectangle" height={120} />\n    <Skeleton lines={2} />\n  </>', words: '<Skeleton lines={4} />' };
  const react = () => single()
    ? imports('Skeleton') + tag('Skeleton', [one.shape !== 'text' && `shape="${one.shape}"`, length(one.width) && value('width', one.width.trim()), length(one.height) && value('height', one.height.trim()), lines() > 1 && `lines={${lines()}}`])
    : imports('Skeleton', 'SkeletonGroup') + tag('SkeletonGroup', [given(group, 'label') || attr('label', LABEL), group.loading ? 'loading' : 'loading={false}', `fallback={${shapes[WHICH[group.fallback]]}}`], '  {/* the content */}');
  const span = ([w, h], shape, pad) => { const style = [w && `--w:${w}`, h && `--tall:${h}`].filter(Boolean).join(';'); return `${pad}<span class="crumb-skeleton" data-shape="${shape}"${style ? ` style="${style}"` : ''} aria-hidden="true"></span>`; }, GROUPS = { list: [['circle', []], ['text', ['55%']], ['text', ['80%']]], card: [['rectangle', ['', '120px']], ['text', ['40%']]], words: [['text', []], ['text', ['60%']]] };
  const html = () => sheets('skeleton') + (single() ? `<div class="crumb-skeleton-shapes">\n${list().map(l => span(l, one.shape, '  ')).join('\n')}\n</div>` : `<div>\n  <span class="crumb-skeleton-label" role="status">${group.loading ? quote(group.label.trim() || LABEL) : ''}</span>\n${group.loading ? `  <div class="crumb-skeleton-shapes" aria-busy="true">\n${GROUPS[WHICH[group.fallback]].map(([s, l]) => span(l, s, '    ')).join('\n')}\n  </div>` : '  <div class="crumb-skeleton-content">\n    <!-- the content -->\n  </div>'}\n</div>`);
  const add = fourWays('skeleton', react, html, 'No script. Replace the shapes with the content when it’s ready.', 'Includes the usage rules, such as how many shapes to show.');
  draw();

  // Usage: this kit's own misuses
  const mock = h => `<div class="mock">${h}</div>`, shown = (...l) => mock(`<div class="crumb-skeleton-shapes">${l.join('')}</div>`), SPIN = `<span class="crumb-spinner"><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/></svg><span class="crumb-spinner-label">Saving</span></span>`;
  const usage = [
    [mock(SK.list(2)), 'Layout', 'Lay the shapes out like the content that replaces them.', 'Don’t use one block for everything. The page jumps when the content comes.'],
    [mock(SHAPES.words), 'Text', `Set ${chip('lines')} for several. The last one is shorter.`, `Don’t set ${chip('height')} on them. A line is as high as the words that replace it.`],
    [shown(S('rectangle', '', '96px')), 'Pictures', `Use ${chip('rectangle')}, and set ${chip('height')} to the height of the picture.`, `Don’t leave ${chip('height')} out. The block can’t be seen without it.`],
    [mock(SK.list(1)), 'SkeletonGroup', `Put them in the ${chip('fallback')} of one SkeletonGroup. They fade together, and its ${chip('label')} is read once.`, 'Don’t use a Skeleton without a group. Screen readers read nothing.'],
    [mock(REAL.list(2)), 'Loading again', 'Keep the old content on the page until the new content is there.', `Don’t set ${chip('loading')} again to refresh. The page goes grey each time.`],
    [mock(REAL.list(1)), 'Delay', `Set ${chip('loading')} as soon as it starts. The fallback has a 360 ms delay.`, 'Don’t add a delay of your own. It’s built in.'],
  ];
  const similar = similarTiles('Skeleton', [
    [mock(SK.list(2)), 'Skeleton', '', 'A page or a list is loading, and you know its layout'],
    [mock(`<div class="end quiet-word">${SPIN}</div>`), 'Spinner', '', 'One part is loading, or you don’t know the layout'],
    [`<div class="mock">${PR({ at: .375, value: '3 of 8 files' })}</div>`, 'Progress', '', 'You know how much is left'],
  ]);
  const states = stateTiles(['one'], [
    ['Loading', 'The fallback pulses', ['loading'], () => el('div', 'mock', SK.list(1))],
    ['Ready', 'The children replace the fallback', [], () => el('div', 'mock', REAL.list(1))],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const N = () => el('div', 'mock steady', REAL.list(2)), wait = ms => async d => { d.style.minHeight = d.offsetHeight + 'px'; d.innerHTML = ''; await rest(400); d.innerHTML = SK.list(2); await rest(ms); d.innerHTML = REAL.list(2); await rest(500); d.style.minHeight = ''; };
  const behaviour = behaviourTiles([
    ['Loading takes over 360 ms', 'The fallback appears after a 360 ms delay. Then the children fade in.', N(), wait(2600)],
    ['Loading takes under 360 ms', 'The children are ready within 360 ms, so the fallback never shows.', N(), wait(280)],
  ]);

  return pageOf({
    top: { title: 'Skeleton', lead: 'A placeholder shown while content loads, in the shape of that content.', md: 'skeleton.md', stage, controls: which.controls, which: which.which },
    add, usage,
    similar: ['Choose by what you know about the wait.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [['Screen readers', 'Read what’s loading, not the shapes'], ['Keyboard', 'Not focusable. Nothing can be pressed until the content is there'], ['Reduced motion', 'The shapes stay still']],
    props: {
      Skeleton: [
        ['shape', '"text" | "circle" | "rectangle"', '"text"', 'Shape of the placeholder'],
        ['width', 'number | string', null, 'Width in pixels, or a CSS value such as "60%". For a circle, its diameter. Default: 36 for a circle, 100% for the others'],
        ['height', 'number | string', null, 'Height in pixels, or a CSS value. Rectangle only. Text is as high as the words it stands for'],
        ['lines', 'number', '1', 'Number of lines. Text only. The last is 60% of the width of the others'],
      ],
      SkeletonGroup: [
        ['label', 'string', 'Required', 'Label for screen readers. Not visible. Names what’s loading'],
        ['loading', 'boolean', 'Required', 'Shows the fallback while true, and the children when false'],
        ['fallback', 'ReactNode', 'Required', 'Skeletons, shown while loading'],
        ['children', 'ReactNode', null, 'The content'],
      ],
    },
  });
}
