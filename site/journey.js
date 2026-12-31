// The homepage's features, as a slideshow. The title is above a wide panel, and every picture on it does something with a Button.
// It plays by itself while it's on the screen. A number goes straight to a slide, and stops it. With reduced motion it only changes when a number is pressed, and shows how each picture ends
import { button, el, slow, svg } from './site.js';
import measured from './measured.json';
import { AV } from './pages/avatar.js';
import { B } from './pages/badge.js';
import { CO } from './pages/callout.js';
import { G } from './pages/checkbox.js';
import { C } from './pages/combobox.js';
import { PR, move } from './pages/progress.js';
import { S } from './pages/select.js';
import { L } from './pages/slider.js';
import { WG } from './pages/switch.js';
import { TB } from './pages/table.js';
import { A } from './pages/text-area.js';
import { T } from './pages/text-field.js';
import { TO } from './pages/toast.js';
import { POINTER } from './demo.js';
import { slider } from '../src/slider/slider-html.js';

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, HOLD = [6.5, 6.5, 6.5, 6.5, 0, 8.5];   // seconds for each slide. The tests take longer when more of the form shows
const STATUS = '<span class="crumb-button-status" aria-hidden="true"><svg viewBox="0 0 16 16"><circle class="crumb-button-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-button-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-button-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg></span>';
const SEND = `<span class="crumb-button" data-size="large" data-variant="primary"><span class="crumb-button-label">Send feedback</span>${STATUS}</span>`, SLOT = `<span class="show-slot">${SEND}</span>`;
const line = (...parts) => `<span><span>${parts.join('')}</span></span>`, key = w => `<span class="t-key">${w}</span>`, str = w => `<span class="t-str">${w}</span>`;
const paper = html => `<div class="mock">${html}</div>`, end = left => `<div class="show-end">${left}${SLOT}</div>`;
const TAG = `&lt;<span class="t-tag">Button</span> <span class="t-attr">variant</span>=${str('"primary"')} <span class="t-attr">action</span>={send}&gt;\n  Send feedback\n&lt;/<span class="t-tag">Button</span>&gt;`;

// The tokens that change in the second slide, all of them on show. Ink becomes another black, or another white in dark mode
const dark = () => document.documentElement.dataset.theme === 'dark';
const CHANGED = { '--crumb-color-ink': () => dark() ? '#FFFFFF' : '#3A3A40', '--crumb-color-blue': () => 'var(--crumb-color-code-keyword)', '--crumb-radius-control': () => '18px', '--crumb-radius-large': () => '22px' }, SHOWN = Object.keys(CHANGED);
const IMPORT = line(key('import'), ' { Button } ', key('from'), ' ', str('"crumbui"'));
// A column of a picture. The ones with a number only show when there's room: 2 from 1041 px, 1 from 761 px
const col = (html, room = '', more = '') => `<div class="show-col${more}"${room && ` data-room="${room}"`}>${html}</div>`, attr = w => `<span class="t-attr">${w}</span>`, tag = w => `<span class="t-tag">${w}</span>`;
const copy = () => G({ label: 'Rules', hide: true, list: ['Send a copy'], on: ['Send a copy'] }), feedback = more => paper(`${A({ label: 'Your feedback', value: 'The navy works well. Could the lines be a little thinner?', rows: 3 })}${end(more)}`);
const code = (name, html) => paper(`<strong class="show-name-of">${name}</strong><pre class="guide-code show-code">${html}</pre>`);
const HTML = `&lt;${tag('button')} ${attr('class')}=${str('"crumb-button"')}\n  ${attr('data-variant')}=${str('"primary"')}&gt;\n  &lt;${tag('span')} ${attr('class')}=${str('"crumb-button-label"')}&gt;\n    Send feedback\n  &lt;/${tag('span')}&gt;\n&lt;/${tag('button')}&gt;`;
// The same results as on the page of each component in the form, in the order of the form
const FORM = [['Text field', 'text-field'], ['Combobox', 'combobox'], ['Select', 'select'], ['Checkbox', 'checkbox'], ['Button', 'button']], TESTS = ['Automatic checks', 'Contrast of the words', 'Size to press', 'Keyboard', 'Browsers'];
const resultsOf = slug => { const { problems, rules, text, press } = measured[slug], low = Math.min(...text); return [[`${problems || 'No'} problems, ${rules} rules`, !problems], [`${(Math.floor(low * 10) / 10).toFixed(1)} to 1`, low >= 4.5], [`${press[0]} by ${press[1]} px`, Math.min(...press) >= 24], ['Tab reaches it', true], ['Chrome, Firefox and Safari engines', true]]; };
const verdict = ok => ok ? B('Passes', { variant: 'success' }) : B('Below', { variant: 'warning' });
const results = `<strong class="show-name-of show-swap" data-tested><span>${FORM[0][0]}</span></strong><div class="crumb-table-box"><table class="crumb-table"><caption>What was tested</caption><thead><tr><th scope="col">Test</th><th scope="col">Result</th><th scope="col"></th></tr></thead><tbody>${resultsOf(FORM[0][1]).map(([result, ok], i) => `<tr><th scope="row">${TESTS[i]}</th><td><span class="show-swap"><span>${result}</span></span></td><td><span class="show-swap">${verdict(ok)}</span></td></tr>`).join('')}</tbody></table></div>`;
// The chat in the last slide
const ASK = 'Add a button that sends the feedback', UP = svg('<path d="M8 13V3.500M4 7.500l4-4 4 4"/>'), SPIN = '<span class="crumb-spinner"><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/></svg></span>';
const chat = `<div class="show-chat"><div class="show-chat-head"><strong>Coding agent</strong><span>Rules from ${B('AGENTS.md')}</span></div><div class="show-log"><p data-say="ask">${ASK}</p><p data-say="wait">${SPIN}Reading the page about Button</p><div data-say="answer"><p>This uses the Button from Crumb UI.</p><pre class="guide-code show-code">${IMPORT}${line(TAG)}</pre></div></div><div class="show-write">${T({ label: 'Message', hide: true, value: '' })}${button('Send', { variant: 'primary', icon: UP })}</div></div>`;
const said = [['Mia Torres', 'The logo reads well'], ['Tom Reid', 'Can the blue be darker?'], ['Ana Silva', 'Ready for print']].map(([who, words]) => `<div>${AV(who, { hide: true })}<div><strong>${who}</strong><p>${words}</p></div></div>`).join('');

// [the word beside its number, title, sentence, the columns of its picture]
const SLIDES = [
  // The four ways that are on every component's page
  ['Code', 'Add it to your project', 'With React, as copied code, in plain HTML, or through an AI agent.',
    col(code('React', `${IMPORT}${line(TAG)}`) + code('Copy code', line(`<span class="t-key">npx</span> shadcn@latest add \\\n  ${str('https://crumbui.dev/r/button.json')}`))) + col(SLOT, '', ' show-middle') + col(code('HTML', line(HTML)) + code('AI agents', line(`<span class="t-dim"># The page about Button, as text</span>\n${str('https://crumbui.dev/button.md')}`)))],
  ['Tokens', 'Change the tokens', 'Colours, corners and spaces are CSS variables.',
    col(paper(`<dl class="show-tokens">${SHOWN.map(n => `<div data-token="${n}"><dt>${n}</dt><dd><span data-old></span><span data-new></span></dd></div>`).join('')}</dl>`)) + col(paper(`${T({ label: 'Project', value: 'Harbour' })}${L({ label: 'Image quality', value: 60, suffix: '%' })}${end(copy())}`), '', ' show-result') + col(paper(`${WG({ label: 'Emails', list: [['Comments', '', true], ['Downloads', '', false], ['Weekly summary', '', true]] })}${PR({ label: 'Logo final.pdf', at: .7, value: '7 of 10 MB' })}`), 2, ' show-result')],
  ['Themes', 'Light and dark together', 'Set the theme on the whole page, or on one part of it.',
    col(paper(`${T({ label: 'Project', value: 'Harbour' })}${S({ label: 'Role', list: ['Viewer', 'Approver'], value: 'Approver' })}${T({ label: 'Client', value: 'Orbit Cycles' })}${end(copy())}`)) + col(paper(TB({ rows: 5, cols: 2 })), 1) + col(paper(`<div class="tile-load">${said}</div>`) + CO({ variant: 'warning', title: 'Two files are in review', text: 'Tom has until Friday to answer.' }), 2)],
  ['States', 'Loading, then done', 'Give the Button a function, and it shows each state.',
    col(paper(`${PR({ label: 'Logo final.pdf', at: 0, value: '0 of 8 MB' })}${PR({ label: 'Packaging.pdf', at: 0, value: '0 of 10 MB' })}${PR({ label: 'Guidelines.pdf', at: 0, value: '0 of 4 MB' })}`), 2) + col(feedback(copy())) + col(CO({ variant: 'info', title: 'Tom reads the feedback', text: 'They get an email with your words and the three files.' }) + CO({ variant: 'warning', title: 'The review ends on Friday', text: 'After that the files are locked, and nobody can change them.' }), 1) + `<div class="show-toast">${TO({ title: 'Feedback sent', description: 'Tom gets an email' })}</div>`],
  ['Tests', 'See what was tested', 'Every component’s page has its own results.',
    col(paper(`${T({ label: 'Name', value: 'Mia Torres' })}${C({ label: 'Client', placeholder: 'Choose a client', text: 'Orbit Cycles' })}${S({ label: 'Role', list: ['Viewer', 'Approver'], value: 'Approver' })}${end(copy())}`)) + col(paper(results), '', ' show-two')],
  ['AI agents', 'Give it to an AI agent', 'The documentation is also in text files, with rules to add to your project.',
    col(chat, '', ' show-two') + col(paper(`<strong class="show-name-of">Result</strong>${A({ label: 'Your feedback', value: 'The navy works well. Could the lines be a little thinner?', rows: 8 })}${end('')}`), '', ' show-end-result')],
];
const PLAY = '<path d="M4.500 3.400v9.200L11.250 8z"/>', PAUSE = '<path d="M5.500 3.500v9M10.500 3.500v9"/>';

/** The features, as one section */
export function journey() {
  const box = el('section', '', '<h2 class="show-heading">Features</h2>'); box.id = 'features';
  const words = t => t.split(' ').map(w => `<span class="show-word"><span>${w}</span></span>`).join(' ');
  const show = el('div', 'show', `<div class="show-top">${SLIDES.map(([, title, text], i) => `<article class="show-words" id="feature-${i + 1}"><h3>${words(title)}</h3><p>${text}</p></article>`).join('')}</div>
    <div class="show-pane" inert><div class="show-other"></div>${SLIDES.map(([, , , picture]) => `<div class="show-picture"><div class="show-row">${picture}</div></div>`).join('')}<div class="demo-pointer show-pointer">${POINTER}</div></div>
    <div class="show-nav"><ol>${SLIDES.map(([name], i) => `<li><button type="button" class="show-step" aria-controls="feature-${i + 1}"><span class="show-bar"><i></i></span><span><b>${i + 1}</b> <span class="show-name">${name}</span></span></button></li>`).join('')}</ol>${button('Pause', { variant: 'ghost', icon: svg(PAUSE) })}</div>`);
  show.dataset.first = ''; box.append(show);
  const $ = s => show.querySelector(s), all = s => [...show.querySelectorAll(s)];
  const pane = $('.show-pane'), other = $('.show-other'), pointer = $('.show-pointer'), pictures = all('.show-picture'), labels = all('.show-words'), steps = all('.show-step'), bars = all('.show-bar i'), toggle = $('.show-nav > .crumb-button');
  const faces = pictures.map(p => p.querySelector('.show-slot > .crumb-button')), pieces = pictures.map(p => [...p.querySelectorAll('.show-middle > *, .show-col:not(.show-middle) > *')].sort((a, b) => b.matches('.show-slot') - a.matches('.show-slot')));
  all('.crumb-slider').forEach(n => slider(n)); const files = [...pictures[3].querySelectorAll('.crumb-progress')], SIZES = [8, 10, 4], sent = (i, part) => move(files[i], part, part === 1 ? 'Done' : `${Math.round(SIZES[i] * part)} of ${SIZES[i]} MB`);

  // ——— What a picture can do ———
  // Every step has a time. With reduced motion they all happen at once, so only the end shows
  let waits = [], queue = null; const after = (ms, act) => queue ? queue.push([ms, act]) : waits.push(setTimeout(act, ms * slow())), inside = (i, s) => pictures[i].querySelector(s);
  const perform = (i, on) => { queue = calm() ? [] : null; ACTS[i](on); const now = queue; queue = null; now?.sort((a, b) => a[0] - b[0]).forEach(([, act]) => act()); };
  const state = (n, s) => { if (s) n.dataset.state = s; else delete n.dataset.state; }, look = (n, how) => { if (how) n.dataset.look = how; else delete n.dataset.look; };
  const arrive = n => { if (!calm()) n.animate([{ opacity: 0, transform: 'translateY(8px)' }, {}], { duration: 320 * slow(), easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  // The words of a code box are there from the start, so nothing moves while they show one by one
  const letters = n => { const walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), list = []; while (walk.nextNode()) list.push(walk.currentNode); return list.flatMap(t => { const all = [...t.data].map(c => { if (c === '\n') return document.createTextNode(c); const s = document.createElement('span'); s.className = 'show-letter'; s.textContent = c; return s; }); t.replaceWith(...all); return all.filter(x => x.nodeType === 1); }); };
  const codes = [...pictures[0].querySelectorAll('pre')].map(letters), answer = letters(inside(5, 'pre'));
  const blank = list => list.forEach(s => { delete s.dataset.on; delete s.dataset.caret; });
  const type = (list, from, ms) => { list.forEach((s, k) => after(from + k * ms, () => { if (k) delete list[k - 1].dataset.caret; s.dataset.on = ''; s.dataset.caret = ''; })); after(from + list.length * ms + 500, () => delete list.at(-1).dataset.caret); return from + list.length * ms; };
  // The pointer shows where to look: it goes to something, presses it, and then that does what it does
  const point = (n, ms, act) => { after(ms, () => { if (calm()) return; const p = pane.getBoundingClientRect(), t = n.getBoundingClientRect(); const x = t.left - p.left + Math.min(t.width * .6, 96), y = t.top - p.top + t.height * .6, to = (x, y) => { pointer.style.translate = `${x}px ${y}px`; }; if (!('on' in pointer.dataset)) { pointer.style.transitionProperty = 'opacity'; to(x - 96, y + 48); pointer.offsetWidth; pointer.style.transitionProperty = ''; } to(x, y); pointer.dataset.on = ''; }); after(ms + 520, () => { pointer.dataset.down = ''; act(); }); after(ms + 660, () => delete pointer.dataset.down); };
  const away = () => { delete pointer.dataset.on; delete pointer.dataset.down; };
  const hex = v => v.startsWith('rgb') ? '#' + v.match(/\d+/g).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase() : v;
  const resolve = v => { const css = getComputedStyle(pane), [, name] = v.match(/^var\((.+)\)$/) || []; return hex(name ? css.getPropertyValue(name).trim() : v); }, swatch = v => v.startsWith('#') ? `<i style="background:${v}"></i>` : '';
  const token = (n, on) => { for (const c of pictures[1].querySelectorAll('.show-result')) on ? c.style.setProperty(n, CHANGED[n]()) : c.style.removeProperty(n); inside(1, `[data-token="${n}"]`).toggleAttribute('data-changed', on); };
  const values = () => { for (const n of SHOWN) { const row = inside(1, `[data-token="${n}"]`), was = resolve(`var(${n})`), now = resolve(CHANGED[n]()); row.querySelector('[data-old]').innerHTML = `${swatch(was)}<span>${was}</span>`; row.querySelector('[data-new]').innerHTML = `${swatch(now)}${now}`; } };
  // The other theme spreads out from the Button. The picture on it is a copy in that theme
  const flip = on => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; other.dataset.theme = theme; other.toggleAttribute('data-on', on); other.style.opacity = '';
    if (on) { const p = pane.getBoundingClientRect(), s = faces[2].getBoundingClientRect(); other.style.setProperty('--x', `${s.left - p.left + s.width / 2}px`); other.style.setProperty('--y', `${s.top - p.top + s.height / 2}px`); }
  };
  // The parts of the form, each with its own results beside it. A phone only has some of them
  const stops = [...pictures[4].querySelectorAll('.crumb-field:not(fieldset), .crumb-checkbox:not(fieldset)'), faces[4]];
  // The results empty, and fill in again from the top, one row at a time. Without `run` they're just there
  const rows = [...pictures[4].querySelectorAll('tbody tr')], cells = rows.map(r => [r.children[1].firstChild, r.children[2].firstChild]), quiet = n => n.getAnimations().forEach(a => a.cancel());
  const enter = (n, from) => { quiet(n); n.style.opacity = ''; const a = n.animate([{ opacity: 0, ...from }, { opacity: 1, translate: '0 0', scale: 1 }], { duration: 320 * slow(), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }); a.finished.then(() => a.cancel(), () => {}); };
  const results = (k, run) => {
    const [name, slug] = FORM[k], title = inside(4, '[data-tested]').firstChild, now = resultsOf(slug), fill = i => { const [words, ok] = now[i]; cells[i][0].firstChild.textContent = words; const html = verdict(ok); if (cells[i][1].innerHTML !== html) cells[i][1].innerHTML = html; };
    if (!run || calm()) { title.textContent = name; quiet(title); cells.forEach((c, i) => { fill(i); c.forEach(n => { quiet(n); n.style.opacity = ''; }); }); return; }
    if (title.textContent !== name) { title.textContent = name; enter(title, { translate: '0 12px' }); }
    cells.flat().forEach(n => { if (n.style.opacity !== '0') { quiet(n); n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 * slow(), fill: 'forwards' }); } });
    cells.forEach(([words, end], i) => after(220 + i * 110, () => { fill(i); enter(words, { translate: '0 8px' }); enter(end, { scale: .8 }); }));
  };
  // Before the first one is tested, there are no results yet
  const empty = () => { results(Math.max(0, stops.findIndex(n => n.offsetParent))); if (!calm()) cells.flat().forEach(n => { n.style.opacity = 0; }); };
  // The part that's being tested has the focus, and the others step back
  const test = k => { stops.forEach((n, i) => { look(n, i === k ? 'focus' : ''); n.toggleAttribute('data-back', k !== undefined && i !== k); }); };
  const input = Object.assign(inside(5, '.show-write input'), { placeholder: 'Ask for a change' }), send = inside(5, '.show-write .crumb-button'), say = (part, on) => { const n = inside(5, `[data-say="${part}"]`); n.toggleAttribute('data-on', on); if (on) arrive(n); };
  const ACTS = [
    on => { codes.forEach(blank); if (on) codes.forEach(list => type(list, 500, 2600 / list.length)); },   // the Button is there first, then all four are written in the same time
    on => { SHOWN.forEach(n => token(n, false)); if (!on) return; SHOWN.forEach((n, i) => point(inside(1, `[data-token="${n}"] [data-old]`), 200 + i * 950, () => token(n, true))); after(4600, away); },
    on => on ? after(250, () => flip(true)) : flip(false),
    on => { const n = faces[3]; state(n); look(n); delete pictures[3].dataset.sent; files.forEach((_, i) => sent(i, 0)); if (!on) return; point(n, 100, () => look(n, 'press')); after(760, () => { look(n); state(n, 'loading'); }); files.forEach((_, i) => { after(900 + i * 120, () => sent(i, .5)); after(1500 + i * 200, () => sent(i, 1)); }); after(1500, away); after(2200, () => { state(n, 'done'); pictures[3].dataset.sent = ''; }); },
    on => { test(); empty(); if (on) stops.map((n, k) => [n, k]).filter(([n]) => n.offsetParent).forEach(([, k], i) => after(200 + i * 1500, () => { test(k); results(k, true); })); },
    on => {
      for (const p of ['ask', 'wait', 'answer']) say(p, false); blank(answer); input.value = ''; look(send); faces[5].toggleAttribute('data-wait', true); if (!on) return;
      [...ASK].forEach((_, k) => after(100 + k * 28, () => { input.value = ASK.slice(0, k + 1); })); point(send, 1200, () => look(send, 'press')); after(1860, () => { look(send); input.value = ''; say('ask', true); });
      after(2300, () => say('wait', true)); after(3300, () => { say('wait', false); say('answer', true); }); const done = type(answer, 3500, 14); after(done + 200, () => faces[5].removeAttribute('data-wait')); point(faces[5], done + 300, () => {}); after(done + 1900, away);
    },
  ];
  // Leaves everything as it was. The picture that fades out keeps its state until it's gone
  const leave = i => { waits.forEach(clearTimeout); waits = []; away(); return () => { if (i !== at) perform(i, false); }; };

  // ——— Going from one to the next ———
  let gsap, at = 0, time, clock, playing = true, seen = false;
  const mark = () => steps.forEach((b, i) => { if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  const still = () => {
    time?.kill(); pictures.forEach((p, i) => gsap.set([p, labels[i]], { autoAlpha: i === at ? 1 : 0, y: 0 })); gsap.set([...pieces.flat(), ...all('.show-words p')], { autoAlpha: 1, y: 0 }); gsap.set(all('.show-word > span'), { yPercent: 0 });
  };
  function go(i) {
    const from = at, done = leave(from); at = i; mark(); wind();
    if (calm()) { still(); done(); perform(i, true); return; }
    time?.kill(); const gone = pictures.flatMap((p, n) => n === i ? [] : [p, labels[n]]), title = labels[i].querySelectorAll('.show-word > span'); perform(i, false);
    time = gsap.timeline().timeScale(1 / slow())
      .to(gone, { autoAlpha: 0, duration: .25, ease: 'none' }, 0).to(from !== i ? other : {}, { opacity: 0, duration: .25, ease: 'none' }, 0).call(done, null, .26)
      .set(pictures[i], { autoAlpha: 1, y: 0 }, .3).fromTo(pieces[i], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .08, ease: 'power3.out' }, .3)
      .set(labels[i], { autoAlpha: 1, y: 0 }, .3).fromTo(title, { yPercent: 110 }, { yPercent: 0, duration: .7, stagger: .05, ease: 'power3.out' }, .3)
      .fromTo(labels[i].querySelector('p'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.out' }, .55)
      .call(() => perform(i, true), null, .8);
  }
  // The bar over a number fills while its slide is on. When it's full, the next one comes
  const run = () => { const on = playing && seen && !document.hidden && !calm(); clock?.[on ? 'play' : 'pause'](); };
  const wind = () => { clock?.kill(); gsap.set(bars, { scaleX: 0 }); if (!playing) { gsap.set(bars[at], { scaleX: 1 }); clock = null; return; } clock = gsap.fromTo(bars[at], { scaleX: 0 }, { scaleX: 1, duration: HOLD[at] || 2 + 1.5 * stops.filter(n => n.offsetParent).length, ease: 'none', paused: true, onComplete: () => go((at + 1) % SLIDES.length) }).timeScale(1 / slow()); run(); };
  const play = on => { playing = on; toggle.setAttribute('aria-label', on ? 'Pause' : 'Play'); toggle.firstChild.innerHTML = svg(on ? PAUSE : PLAY); };

  const settings = new MutationObserver(m => { if (!show.isConnected) return finish(); if (m.some(x => x.attributeName === 'data-theme')) { values(); for (const n of SHOWN) if (inside(1, `[data-token="${n}"]`).hasAttribute('data-changed')) token(n, true); if (at === 2) flip(other.hasAttribute('data-on')); } if (m.some(x => x.attributeName === 'data-calm') && gsap) { if (calm()) play(false); still(); wind(); } });
  const watch = new IntersectionObserver(l => { const e = l.at(-1); seen = e.intersectionRatio >= .5; if (e.intersectionRatio >= .25 && !show.hasAttribute('data-on')) begin(e.boundingClientRect.top < 0); run(); }, { threshold: [.25, .5] }), gone = () => { if (!show.isConnected) finish(); };
  function finish() { waits.forEach(clearTimeout); time?.kill(); clock?.kill(); settings.disconnect(); watch.disconnect(); document.removeEventListener('visibilitychange', run); removeEventListener('pagechange', gone); }
  // The first slide builds itself when someone gets to it. If they come from below, it's already built
  function begin(built) { show.dataset.on = ''; if (calm()) play(false); still(); if (built && !calm()) { mark(); wind(); perform(0, true); } else { go(0); if (!calm()) time.seek(.29, false); } delete show.dataset.first; }
  requestAnimationFrame(() => {
    if (!show.isConnected) return; values(); const twin = pictures[2].firstChild.cloneNode(true); twin.querySelectorAll('[id], [for], [aria-labelledby], [aria-describedby]').forEach(n => { for (const a of ['id', 'for', 'aria-labelledby', 'aria-describedby']) n.removeAttribute(a); }); other.append(twin);
    settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-calm', 'data-theme'] }); document.addEventListener('visibilitychange', run); addEventListener('pagechange', gone); mark();
    import('gsap').then(a => { if (!show.isConnected) return; gsap = a.gsap; watch.observe(pane); }).catch(() => { delete show.dataset.first; });
  });
  steps.forEach((b, i) => { b.onclick = () => { if (!gsap) return; show.dataset.on = ''; delete show.dataset.first; play(false); go(i); }; });
  toggle.onclick = () => { if (!gsap) return; play(!playing); if (playing) wind(); else clock?.pause(); };
  return box;
}
