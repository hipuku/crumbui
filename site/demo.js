// The screen at the top of the homepage: an example app where a design studio answers its clients' feedback, made of the kit's own components.
// It's whole when the page opens, with three pointers using it. Scrolling past it sets off one movement, where it comes apart into its components. It's a picture, so nobody else can
import { el, button, slow, wait } from './site.js';
import { SN } from './pages/side-navigation.js';
import { BC } from './pages/breadcrumbs.js';
import { AV, AVS } from './pages/avatar.js';
import { B, swap } from './pages/badge.js';
import { SG } from './pages/segmented-control.js';
import { L } from './pages/slider.js';
import { S } from './pages/select.js';
import { T } from './pages/text-field.js';
import { OM } from './pages/menu.js';
import { PR, move } from './pages/progress.js';
import { A } from './pages/text-area.js';
import { TO } from './pages/toast.js';
import { slider } from '../src/slider/slider-html.js';

const root = document.documentElement, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, between = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const KIND = { Open: 'info', Waiting: 'warning', Overdue: 'error', Decided: 'success' };
// The two projects a pointer opens from the menu: [title, from, status, date], then what's beside the list for the open ones: [page, reply by, the conversation]
const PAGES = [
  { name: 'Website', list: [['Use one blue for buttons', 'Jo Lee', 'Open', 'Today'], ['Keep files in one folder', 'Ana Silva', 'Open', 'Today'], ['Make the page titles smaller', 'Tom Reid', 'Waiting', 'Yesterday'], ['Add a search to the menu', 'Ana Silva', 'Overdue', '21 Dec'], ['Keep the full company name', 'Jo Lee', 'Decided', '21 Dec'], ['Use photos of the real shop', 'Sam Okafor', 'Decided', '19 Dec'], ['Show the prices with tax', 'Tom Reid', 'Decided', '18 Dec']],
    more: [['Colours, page 2', '8 January', [['Jo Lee', 'Buttons are a different blue on every page.', '9:12'], ['Tom Reid', 'The darker one is easier to read on white.', '9:20'], ['Ana Silva', 'On a dark page it’s too dark. We need a lighter one there.', '9:31'], ['Tom Reid', 'Each colour has a light and a dark version. Their names are under Tokens.', '9:40'], ['Jo Lee', 'Which name is for buttons?', '10:05']]],
      ['Signs, page 1', '12 January', [['Ana Silva', 'I can’t find the files for the printer.', '11:02'], ['Tom Reid', 'Are you looking for the signs or the brochure?', '11:10'], ['Ana Silva', 'The signs. They print on Monday.', '11:12'], ['Jo Lee', 'The newest ones are in my folder, not in the shared one.', '11:26'], ['Ana Silva', 'Can we keep them all in one place?', '11:30']]]] },
  { name: 'Brand', list: [['Add a colour for charts', 'Ana Silva', 'Open', 'Today'], ['Make the green a bit darker', 'Tom Reid', 'Waiting', 'Yesterday'], ['Leave more space around titles', 'Jo Lee', 'Overdue', '20 Dec'], ['Use one style of icons', 'Sam Okafor', 'Decided', '19 Dec'], ['Choose two fonts, not three', 'Ana Silva', 'Decided', '18 Dec'], ['Drop the shadows in print', 'Jo Lee', 'Decided', '17 Dec'], ['Write the name in full', 'Tom Reid', 'Decided', '16 Dec']],
    more: [['Charts, page 6', '9 January', [['Ana Silva', 'The charts need a colour of their own.', '14:03'], ['Tom Reid', 'Can they use the purple? Nothing else does.', '14:08'], ['Ana Silva', 'Only if it’s easy to tell from the blue.', '14:15'], ['Jo Lee', 'I put them side by side, and they’re easy to tell apart.', '14:31'], ['Ana Silva', 'What do we call it?', '14:32']]]] },
];
const TURNS = [{ row: 0, note: 'Use primary. It works on both.', size: 40, answer: 0, at: [3, 2] }, { row: 1, note: 'Yes. I’ll move them today.', size: 28, answer: 1, at: [1, 4] }], BRAND = { row: 0, note: 'Let’s call it accent.', size: 28, answer: 0, at: [1, 2] };
const ANSWERS = ['Agree', 'Agree with changes', 'Say no'], DOWN = '<svg class="crumb-menu-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 6.500 3.500 3.500 3.500-3.500"/></svg>';
// A client's colours, from the kit's code colours: [colour, its name, the name of its token]
const COLOURS = [['ink', 'Ink', 'text'], ['code-tag', 'Blue', 'primary'], ['code-keyword', 'Purple', 'accent'], ['code-value', 'Green', 'success'], ['code-quote', 'Teal', 'link']];
export const POINTER = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.200 2.400 16.600 8.200a.9.9 0 0 1-.1 1.700l-5.300 1.500a1.500 1.500 0 0 0-1 1L8.500 17a.9.9 0 0 1-1.700.1L2 3.600a.9.9 0 0 1 1.200-1.200z"/></svg>';
const part = (name, html) => `<div class="demo-part" data-part="${name}">${html}</div>`;

/** Puts the screen in `run`, the tall section that's scrolled through. The heading is in there already */
export function demo(run) {
  const dark = root.dataset.theme === 'dark', pin = el('div', 'demo-pin'); pin.inert = true; pin.setAttribute('aria-hidden', 'true');
  const li = (who, words, when = 'Now') => { const n = el('li', '', `${AV(who, { size: 'small', hide: true })}<div><strong>${who.split(' ')[0]}</strong><time>${when}</time><p></p></div>`); n.querySelector('p').textContent = words; return n; };
  pin.innerHTML = `<div class="demo" data-theme="${dark ? 'dark' : 'light'}">
    <div class="demo-side"><strong><i></i>App title</strong>${part('nav', SN([['', [['Feedback', '#/', 9], ['Calendar', '#/'], ['Clients', '#/'], ['Settings', '#/']]], ['Projects', [['Projects', '#/', 4, 'Website'], ['Projects', '#/', 3, 'Brand'], ['Projects', '#/', 2, 'Packaging'], ['Projects', '#/', '', 'Mobile app']]]], { icons: true, label: 'Example app' }))}
      <div class="demo-foot">${part('sent', PR({ label: 'Decided', at: 3 / 7, value: '3 of 7' }))}${part('me', `${AV('Mia Torres', { size: 'small', hide: true })}<span>Mia Torres</span>`)}</div></div>
    <div class="demo-top">${part('crumbs', BC(['Client name', 'Website']))}<div class="demo-top-end">${part('people', AVS(['Mia Torres', 'Tom Reid', 'Jo Lee', 'Sam Okafor'], { size: 'small', max: 3, label: 'The team' }))}${part('theme', SG({ label: 'Theme', list: ['Light', 'Dark'], on: dark ? 1 : 0, size: 'small' }))}${part('share', button('Share', { size: 'small' }))}</div></div>
    <section class="demo-card demo-list"><strong>Feedback</strong><div class="demo-tools">${part('filter', SG({ label: 'Show', list: ['All', 'Open', 'Decided'], on: 0, size: 'small' }))}${part('search', T({ label: 'Search', type: 'search', hint: 'Search feedback', size: 'small', hide: true }))}${part('sort', S({ label: 'Sort', list: ['Newest', 'Oldest'], value: 'Newest', size: 'small', hide: true }))}</div>
      ${part('table', `<div class="crumb-table-box"><table class="crumb-table" data-size="small"><caption>Feedback</caption><thead><tr><th scope="col">Feedback</th><th scope="col">From</th><th scope="col">Status</th><th scope="col" data-align="end">Date</th></tr></thead><tbody>${PAGES[0].list.map(([name, who, is, date]) => `<tr><th scope="row">${name}</th><td data-muted>${who}</td><td>${B(is, { variant: KIND[is] })}</td><td data-align="end" data-muted>${date}</td></tr>`).join('')}</tbody></table></div>`)}</section>
    <section class="demo-card demo-main"><div class="demo-title"><strong>Colours</strong>${part('view', SG({ label: 'View', list: ['Palette', 'Tokens'], on: 0, size: 'small' }))}</div>${part('colours', `<ul>${COLOURS.map(([c, name]) => `<li><i style="background:var(--crumb-color-${c})"></i><span>${name}</span></li>`).join('')}</ul>`)}</section>
    <section class="demo-card demo-letters"><strong>Typography</strong>${part('type', '<p>Page<br>title</p>')}${part('size', L({ label: 'Heading size', value: 32, min: 16, max: 48, suffix: ' px' }))}</section>
    <section class="demo-card demo-talk"><div class="demo-title"><strong></strong>${part('status', B('Open', { variant: 'info' }))}</div>${part('meta', '<dl><dt>From</dt><dd></dd><dt>On</dt><dd></dd><dt>Reply by</dt><dd></dd></dl>')}${part('said', '<ul></ul>')}${part('write', A({ label: 'Reply', hide: true, hint: 'Write a reply', rows: 2 }))}<div class="demo-end">${part('send', button('Reply'))}${part('done', `<button type="button" class="crumb-button" data-variant="primary"><span class="crumb-button-label">Decide${DOWN}</span></button>${OM(ANSWERS.map(t => ({ t }))).replace('Pages in between', 'Decide').replace(' data-open', '')}`)}</div></section>
    ${part('toast', '')}
  </div>`;
  run.append(pin);
  const app = pin.firstElementChild, $ = s => app.querySelector(s), at = name => $(`[data-part="${name}"]`), rows = [...app.querySelectorAll('tbody tr')], colours = [...app.querySelectorAll('[data-part="colours"] li')], text = $('textarea'), list = $('.demo-talk ul'), handle = $('.crumb-slider-handle'), letters = slider($('.crumb-slider'));
  const done = $('[data-part="done"] button'), send = $('[data-part="send"] button'), menu = $('.crumb-menu'), glow = menu.querySelector('.crumb-list-mark'), answers = [...menu.querySelectorAll('.crumb-menu-item')], title = $('.demo-talk strong'), facts = [...app.querySelectorAll('dd')], theme = [...at('theme').querySelectorAll('.crumb-segment')], views = [...at('view').querySelectorAll('.crumb-segment')], sample = $('[data-part="type"] p');

  // ——— What the pointers can do ———
  const paint = i => { theme[i].querySelector('input').checked = true; app.dataset.theme = i ? 'dark' : 'light'; };
  const show = i => { views[i].querySelector('input').checked = true; colours.forEach((c, n) => { c.lastChild.textContent = COLOURS[n][1 + i]; c.toggleAttribute('data-token', !!i); }); };
  const resize = v => { letters.input.value = Math.round(v); letters.set(Math.round(v)); sample.style.fontSize = `${v.toFixed(1)}px`; };
  const hold = i => colours.forEach((c, n) => c.toggleAttribute('data-here', n === i));
  const label = (b, is) => { if (b.textContent.trim() !== is) swap(b, is, KIND[is]); }, badge = i => rows[i].querySelector('.crumb-badge');
  // The menu, and the project that's open
  const projects = [...app.querySelectorAll('.crumb-nav-group:last-child .crumb-nav-link')], mark = $('.crumb-nav-mark'), open3 = [4, 3, 2]; let page = 0;
  const markAt = () => { mark.style.setProperty('--y', `${projects[page].closest('li').offsetTop}px`); mark.dataset.on = ''; };
  // Opens a row's feedback beside the list
  const choose = i => {
    rows.forEach((r, n) => r.setAttribute('aria-selected', n === i)); const [name, who] = PAGES[page].list[i], [where, by, comments] = PAGES[page].more[i];
    title.textContent = name; facts[0].textContent = who; facts[1].innerHTML = `<a class="crumb-link" href="#/">${where}</a>`; facts[2].textContent = by; label($('[data-part="status"] .crumb-badge'), badge(i).textContent.trim()); list.replaceChildren(...comments.map(c => li(...c))); trim(); arrange();
  };
  const ship = (i, is) => { label(badge(i), is); if (rows[i].getAttribute('aria-selected') === 'true') label($('[data-part="status"] .crumb-badge'), is); };
  const total = n => { move($('.crumb-progress'), n / 7, `${n} of 7`); const left = open3.map((v, i) => i === page ? 7 - n : v), counts = app.querySelectorAll('.crumb-nav-count'); [left.reduce((a, b) => a + b), ...left].forEach((v, i) => { counts[i].textContent = v; }); };
  // Another project: its list, its conversation and its progress
  const visit = (i, soft) => {
    page = i; const { name, list: all } = PAGES[i]; projects.forEach((n, k) => k === i ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current')); markAt(); $('.crumb-breadcrumbs [aria-current]').textContent = name;
    rows.forEach((r, k) => { const [what, who, is, date] = all[k], c = r.children; c[0].textContent = what; c[1].textContent = who; c[2].innerHTML = B(is, { variant: KIND[is] }); c[3].textContent = date; });
    total(all.filter(f => f[2] === 'Decided').length); choose(0); if (soft && !calm()) for (const n of [$('tbody'), $('.demo-talk .demo-title'), at('meta'), list]) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 * slow(), easing: 'linear' });
  };
  // The conversation keeps as many as fit. A new one comes in at the end, and the first ones go
  const extra = () => { const all = [...list.children], over = all.length ? all.at(-1).offsetTop + all.at(-1).offsetHeight - list.clientHeight : 0; if (over <= 0 || !list.clientHeight) return [0, 0]; const n = all.findIndex(x => x.offsetTop >= over); return n < 1 ? [all.length - 1, all.at(-1).offsetTop] : [n, all[n].offsetTop]; };
  const trim = () => { const [n] = extra(); for (let i = 0; i < n; i++) list.firstElementChild.remove(); };
  // Before the screen is whole, only the last three show. The earlier ones come in from above as it's put together. `shows` goes from 0 to 1
  let shows = 0; const first3 = () => Math.max(0, list.children.length - 3), top3 = () => list.children[first3()]?.offsetTop || 0, short = () => (list.lastElementChild ? list.lastElementChild.offsetTop + list.lastElementChild.offsetHeight : 0) - top3();
  const arrange = () => { const up = top3() * (1 - shows), from = first3(); [...list.children].forEach((x, i) => { x.style.transform = up ? `translateY(${-up}px)` : ''; x.style.opacity = i < from && shows < 1 ? between(shows * 2 - (from - 1 - i) * .3) : ''; }); };
  const say = (who, words) => {
    const was = top3() * (1 - shows), from = first3(); list.append(li(who, words)); const [n, high] = extra(), to = high + (top3() - high) * (1 - shows);
    const end = () => { trim(); arrange(); }; if (calm() || to === was) return end();
    Promise.all([...list.children].map((x, i) => x.animate([{ transform: `translateY(${-was}px)`, opacity: i < from ? shows : 1 }, { transform: `translateY(${-to}px)`, opacity: i < Math.max(n, first3()) && shows < 1 ? shows : 1 }], { duration: 320 * slow(), easing: 'cubic-bezier(.2,.8,.2,1)' }).finished)).then(end, end);
  };
  let gone; const toast = (title, description) => { const t = el('div', 'demo-toast', TO({ title, description })); at('toast').replaceChildren(t); clearTimeout(gone); gone = setTimeout(() => { t.dataset.out = ''; setTimeout(() => t.remove(), 200 * slow()); }, 3000 * slow()); };
  const begin = () => { hold(-1); show(0); visit(0); resize(32); };
  begin();


  // ——— Pointers. Each one stays on what it's pointing at, wherever that has moved to ———
  const STOP = Symbol('stop'); let seen = false;
  const off = () => !seen || document.hidden || calm();
  const rest = async ms => { await wait(ms * slow()); while (run.isConnected && off()) await wait(200); if (!run.isConnected) throw STOP; };
  let edge = { left: 0, top: 0, width: 1, height: 1 }; const people = [];
  const person = (tone, x, y) => {
    const c = el('div', 'demo-pointer', POINTER); c.dataset.tone = tone; pin.append(c); let from = [x, y], to = () => [edge.width * x, edge.height * y], since = 0, time = 1, now = null;
    const p = {
      // While it changes the theme, its other work waits
      async go(node, fx = .5, fy = .5, ms, mine) {
        while (p.busy && !mine) await rest(200);
        to = Array.isArray(node) ? () => [edge.width * node[0], edge.height * node[1]] : () => { const r = node.getBoundingClientRect(); return [r.left - edge.left + r.width * fx, r.top - edge.top + r.height * fy]; };
        from = now || to(); const [a, b] = to(); time = (ms ?? between(420 + Math.hypot(a - from[0], b - from[1]) * .9, 0, 1200)) * slow(); since = performance.now(); c.dataset.on = ''; return rest(time / slow() + 90);
      },
      // Across and down have their own speed, so it moves in a curve
      draw(t) { const q = between((t - since) / time), [a, b] = to(), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, f = 1 - (1 - q) ** 2.4; if (!now) from = [a, b]; now = [from[0] + (a - from[0]) * e, from[1] + (b - from[1]) * f]; c.style.transform = `translate(${now[0].toFixed(1)}px, ${now[1].toFixed(1)}px)`; },
      async press(look) { c.dataset.down = ''; if (look) look.dataset.look = 'press'; try { await rest(140); } finally { delete c.dataset.down; if (look) delete look.dataset.look; } },
      down: on => c.toggleAttribute('data-down', on), away: () => { delete c.dataset.on; },
    }; people.push(p); return p;
  };
  const one = person('blue', .62, .56), two = person('violet', .2, .7), three = person('green', .4, .42);
  const over = async (p, node, look, fx, fy) => { await p.go(node, fx, fy); if (look) look.dataset.look = 'hover'; await rest(520); if (look) delete look.dataset.look; };
  async function type(words) { const f = text.closest('.crumb-field'); f.dataset.look = 'focus'; try { for (const [i] of [...words].entries()) { text.value = words.slice(0, i + 1); await rest(words[i] === ' ' ? 60 : 26 + (i * 7) % 30); } } finally { delete f.dataset.look; } }
  async function drag(p, value) {
    const f = $('.crumb-slider'), start = letters.input.valueAsNumber; await p.go(handle); p.down(true); f.dataset.look = 'press';
    try { const time = 1500 * slow(), t0 = performance.now(); for (let q = 0; q < 1;) { await new Promise(requestAnimationFrame); if (!run.isConnected) throw STOP; q = between((performance.now() - t0) / time); resize(start + (value - start) * (q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2)); } } finally { p.down(false); delete f.dataset.look; }
    await rest(200);
  }
  const navLinks = [...app.querySelectorAll('.crumb-nav-link')], shown = n => n.offsetWidth > 0, share = $('[data-part="share"] button');
  // The screen has the page's theme. While it's whole, a pointer changes it to the other one and back. Taking it apart changes it back too
  let other = false; const themed = () => paint(+((root.dataset.theme === 'dark') !== other));
  async function change(on) {
    if (two.busy || other === on) return; two.busy = true;
    try { await rest(500); if (p < 1) return; const i = +((root.dataset.theme === 'dark') !== on); await two.go(theme[i], .6, .65, 700, true); await two.press(); if (p >= 1) { other = on; themed(); } await rest(900); } catch (e) { if (e !== STOP) throw e; } finally { two.busy = false; }
  }
  async function turn({ row, note, size: px, answer, at: swatches }) {
    const wide = shown(rows[row]), last = row || page, since = performance.now();
    if (row) { if (wide) { await two.go(rows[row], .2, .6); await two.press(rows[row]); } choose(row); }
    await Promise.all([
      (async () => { if (wide) for (const i of [1, 2]) await over(two, navLinks[i], navLinks[i], .5, .6); if (shown(views[0])) { await two.go(views[+!last], .6, .65); await two.press(); } else await two.go(at('said'), row ? .7 : .4, .6); show(+!last); if (wide) await over(two, share, share, .5, .6);
        // About five seconds in the other theme
        if (other) { await rest(Math.max(0, 6500 - (performance.now() - since) / slow())); await change(false); } })(),
      (async () => { await one.go(text, .3, .6); await one.press(); await type(note); await one.go(send, .55, .6); await one.press(send); const words = text.value; text.value = ''; say('Mia Torres', words); await rest(400); })(),
      (async () => { await rest(500); if (shown(handle)) await drag(three, px); else resize(px); for (const i of swatches) { await three.go(colours[i], .6, .4); hold(i); await rest(420); } hold(-1); })(),
    ]);
    // Decides, from the menu
    await one.go(done, .6, .6); await one.press(done); menu.dataset.open = '';
    try { for (const i of answer ? [0, 1] : [1, 0]) { await one.go(answers[i], .4, .6); glow.style.setProperty('--y', `${answers[i].offsetTop}px`); glow.dataset.show = ''; await rest(260); } await one.press(); } finally { delete menu.dataset.open; delete glow.dataset.show; }
    ship(row, 'Decided'); const done7 = PAGES[page].list.filter(f => f[2] === 'Decided').length + 1 + row; total(done7); toast('Feedback decided', `${7 - done7} still need an answer`);
    if (wide) await over(three, $('.crumb-avatars'), null, .7, .7);
    await rest(1600);
  }
  async function open(i) { while (two.busy) await rest(200); await two.go(projects[i], .5, .6); await two.press(projects[i]); visit(i, true); await rest(900); }
  async function play() {
    try { await rest(1300); for (;;) { change(true); await turn(TURNS[0]);
      // While the screen is whole, the next feedback is in another project, opened from the menu
      if (p >= 1 && shown(projects[1])) { await open(1); await turn(BRAND); if (p >= 1) await open(0); }
      else await turn(TURNS[1]);
      await rest(1000); begin(); await rest(700); } }
    catch (e) { if (e !== STOP) throw e; } finally { people.forEach(p => p.away()); }
  }

  // ——— Taking it apart ———
  // PAST is how far someone scrolls after the heading is gone, before the screen comes apart
  const TIME = 2000, GAP = 24, PAST = 24, words = run.querySelector('.hero'), parts = [...app.querySelectorAll('.demo-part')], moving = [app, ...parts, ...app.querySelectorAll('.demo-card')]; let fit = 1, homes = [], p = 1, first = true, drawn = -1, frame = 0, last = 0, mid = 0, shift = 0;
  // Where everything goes when it's together. Read once, before anything is moved
  function measure() {
    const small = innerWidth <= 760, narrow = small ? 1 : between(innerWidth / 1440, .7, 1), flat = calm(); edge = pin.getBoundingClientRect(); for (const n of moving) n.style.transform = '';
    // Under the heading, as much of it as possible is in the window, but it never gets too small to read
    const high0 = app.offsetHeight, room = (edge.height - words.offsetHeight - 2 * GAP) / high0;
    fit = flat ? Math.min(1, edge.width / (app.offsetWidth + 32)) : Math.min(1, (edge.width - 32) / app.offsetWidth, (edge.height - 2 * GAP) / high0, small ? 1 : Math.max(.84, room));
    // It sticks in the middle of the window. `mid` is its middle and `view` is the window's, both counted from the top of the part that sticks
    shift = flat ? 0 : Math.max(0, (edge.height - high0 * fit) / 2 - GAP); mid = flat ? edge.height / 2 : GAP + high0 * fit / 2; pin.style.setProperty('--shift', `${shift}px`); const view = edge.height / 2 - shift;
    pin.style.setProperty('--tall', `${app.offsetHeight * fit}px`); markAt();
    const start = flat ? new Map : (small ? column : grid)(view), cx = edge.width / 2;
    const ends = apart(start, view);
    homes = parts.map((n, i) => {
      const from = ends.get(n.dataset.part); if (!from) return null;
      let x = n.offsetWidth / 2, y = n.offsetHeight / 2; for (let m = n; m && m !== app; m = m.offsetParent) { x += m.offsetLeft; y += m.offsetTop; }
      const to = { x: cx + (x - app.offsetWidth / 2) * fit, y: mid + (y - app.offsetHeight / 2) * fit, size: fit }, far = between(Math.hypot((from.x - cx) / cx, (from.y - view) / edge.height * 2));
      // Going left it passes above, and going right it passes below
      return { n, from, to, far, more: n === at('said') && !small ? n.offsetHeight - short() : 0, bend: between((to.x - from.x) / edge.width, -1, 1) * 72 };
    }); drawn = -1;
  }
  // Where the parts stay: spread over the window, each a little out of line, so they don't look like another screen. Then any two that are too close push each other away
  function apart(start, view) {
    const cx = edge.width / 2, near = innerWidth <= 760 ? 16 : 32, list = parts.map(n => [n.dataset.part, n, start.get(n.dataset.part)]).filter(([name, n, a]) => a && name !== 'toast').map(([name, n, a], i) => {
      const size = a.size * .82; return { name, size, w: n.offsetWidth * size / 2, h: (name === 'said' && innerWidth > 760 ? short() : n.offsetHeight) * size / 2, x: cx + (a.x - cx) * 1.3 + Math.sin(i * 2.4 + 1) * near, y: view + (a.y - view) * 1.12 + Math.cos(i * 1.7) * near };
    });
    const inside = b => { b.x = between(b.x, near + b.w, Math.max(near + b.w, edge.width - near - b.w)); b.y = between(b.y, view - edge.height / 2 + near + b.h, view + edge.height / 2 - near - b.h); };
    for (let turn = 0; turn < 400; turn++) { let moved = false;
      list.forEach((a, i) => list.slice(i + 1).forEach(b => { const x = a.w + b.w + near - Math.abs(a.x - b.x), y = a.h + b.h + near * .75 - Math.abs(a.y - b.y); if (x <= .5 || y <= .5) return; moved = true; const [k, by] = x < y ? ['x', x] : ['y', y], way = a[k] < b[k] ? -1 : 1; a[k] += way * by / 2; b[k] -= way * by / 2; }));
      list.forEach(inside); if (!moved) break; }
    const ends = new Map(list.map(b => [b.name, b])); if (start.has('toast')) ends.set('toast', start.get('toast')); return ends;
  }
  // The parts on their own, in three columns that mirror the screen, so they cross on the way there. Gives the middle of each part, and its size
  function grid(view) {
    const g = 24, a = 200, b = shown(at('search')) ? 552 : 440, c = 272, wide = a + b + c + 2 * g, B = c + g, A = B + b + g, found = new Map(), half = (b - g) / 2;
    // Puts a part at x and y. `w` is the width it should fill, `end` lines up its right side. Gives where it ends. A part that isn't shown takes no room
    const put = (name, x, y, { w, end, h } = {}) => { const n = at(name); if (!n.offsetWidth) return y; const size = w ? w / n.offsetWidth : Math.min(1, 1 / fit), pw = n.offsetWidth * size, ph = (name === 'said' ? short() : n.offsetHeight) * size; if (end) x -= pw; if (h) y += (h - ph) / 2; found.set(name, { x: x + pw / 2, y: y + ph / 2, size }); return y + ph; };
    const tall = (n, w) => at(n).offsetWidth ? at(n).offsetHeight * (w ? w / at(n).offsetWidth : 1) : 0;
    put('theme', 0, 0, { h: 32 }); put('people', c, 0, { h: 32, end: true }); put('filter', B, 0, { h: 32 }); put('search', B + b - at('sort').offsetWidth - 8, 0, { h: 32, end: true }); put('sort', B + b, 0, { h: 32, end: true }); put('crumbs', A, 0, { h: 32 });
    const y = 32 + g, low = Math.max(put('nav', A, y, { w: a }), put('table', B, y, { w: b }) + g + Math.max(32, tall('size', half)));
    put('size', B, low - tall('size', half), { w: half }); put('share', B + b, low - 32, { h: 32, end: true }); put('view', shown(handle) ? B + half + g : B, low - 32, { h: 32 });
    // The conversation is long, so it's last
    const reply = put('write', 0, put('colours', 0, y, { w: c }) + g, { w: c }) + g; put('send', 0, reply, { h: 36 }); put('done', c, reply, { h: 36, end: true }); const end = put('said', 0, reply + 36 + g, { w: c });
    const y2 = low + g; put('meta', B, y2, { w: half }); put('type', B + half + g, y2, { w: half }); const next = put('sent', A, y2, { w: a }) + g; put('me', A, next, { h: 32 }); put('status', A + a, next, { h: 32, end: true });
    found.set('toast', { x: B + b / 2, y: low - 40, size: .9 });
    return middle(found, wide, Math.max(next + 32, end, y2 + Math.max(tall('meta', half), tall('type', half))), view, 1.12);
  }
  // All of them as large as the window allows, in the middle of it
  const middle = (found, wide, high, view, most) => { const k = Math.min(most, (edge.width - 32) / wide, (edge.height - 2 * GAP) / high); for (const f of found.values()) { f.x = edge.width / 2 + (f.x - wide / 2) * k; f.y = view + (f.y - high / 2) * k; f.size *= k; } return found; };
  // On a phone: one column, in another order than on the screen
  function column(view) {
    const g = 20, wide = edge.width - 32, found = new Map(); let y = 0;
    const line = (...names) => { let high = 0; names.forEach((name, i) => { const n = at(name), size = names.length > 1 ? 1 : wide / n.offsetWidth, w = n.offsetWidth * size; high = Math.max(high, n.offsetHeight * size); found.set(name, { x: i ? wide - w / 2 : w / 2, y, size }); }); names.forEach(name => { found.get(name).y += high / 2; }); y += high + g; };
    line('theme', 'crumbs'); line('write'); line('send', 'done'); line('colours'); line('said'); found.set('toast', { x: wide / 2, y: found.get('colours').y, size: .85 }); return middle(found, wide, y - g, view, 1);
  }
  const ease = q => .5 - Math.cos(q * Math.PI) / 2;
  function place() {
    // They move apart in one movement, and stay apart. The screen fades out under them
    app.style.transform = `translate(-50%, calc(-50% + ${(mid - edge.height / 2).toFixed(1)}px)) scale(${fit})`; app.style.setProperty('--frame', between((p - .62) / .34).toFixed(3));
    shows = calm() || innerWidth <= 760 ? 1 : ease(between((p - .5) / .5)); arrange();
    // By then the heading is out of the window. On the way back up, it waits until they've left its place
    words.style.opacity = calm() ? '' : between((p - .6) / .4);
    for (const h of homes) { if (!h) continue; const q = ease(between((p - (1 - h.far) * .08) / .92)), now = k => h.from[k] + (h.to[k] - h.from[k]) * q;
      h.n.style.transform = q === 1 ? '' : `translate(${((now('x') - h.to.x) / fit).toFixed(1)}px, ${((now('y') + Math.sin(q * Math.PI) * h.bend + h.more / 2 * now('size') * (1 - q) - h.to.y) / fit).toFixed(1)}px) scale(${(now('size') / fit).toFixed(4)})`;
      // The list is in the middle, so the others pass over it. It fades while they do, and its words don't mix with theirs
      if (h.n.dataset.part === 'table') h.n.style.opacity = (1 - .88 * Math.sin(q * Math.PI)).toFixed(3); }
    app.toggleAttribute('data-together', p >= 1);
    if (other && p < 1) { other = false; themed(); } drawn = p;
  }
  function draw(t) {
    // Scrolling only sets it off. It takes its own time from there, and comes together again on the way back up. If nobody saw it happen, it's already done
    frame = 0; if (!run.isConnected) return end();
    const flat = calm(), to = flat || pinTop() - run.getBoundingClientRect().top - words.offsetHeight < shift + PAST ? 1 : 0, step = between(t - last, 0, 50) / (TIME * slow() * (to ? .6 : 1)); p = flat || first || !seen ? to : between(p + (to ? step : -step)); first = false; last = t; if (p !== drawn) place();
    if (!seen) return;
    if (!flat) { edge = pin.getBoundingClientRect(); for (const x of people) x.draw(t); frame = requestAnimationFrame(draw); }
  }
  const pinTop = () => parseFloat(getComputedStyle(pin).top) || 0, ask = () => { frame ||= requestAnimationFrame(draw); }, again = () => { measure(); ask(); };
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask(); }), size = new ResizeObserver(again), motion = matchMedia('(prefers-reduced-motion:reduce)');
  const follow = new MutationObserver(m => { if (m.some(x => x.attributeName === 'data-theme')) themed(); if (m.some(x => x.attributeName === 'data-calm')) again(); }); follow.observe(root, { attributeFilter: ['data-theme', 'data-calm'] });
  const end = () => { watch.disconnect(); size.disconnect(); follow.disconnect(); removeEventListener('resize', again); };
  requestAnimationFrame(() => { again(); watch.observe(run); size.observe(app); addEventListener('resize', again); document.fonts.ready.then(again); play(); });
}
