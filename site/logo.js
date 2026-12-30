// The logo in the top bar. At rest it's only the word. After 5 seconds of hovering, the letters shrink into crumbs, the crumbs gather into a cookie, and the cookie gets eaten until the pointer leaves
const NS = 'http://www.w3.org/2000/svg', SIZE = 28, WORD = 'crumb ui', root = document.documentElement;
// The cookie, from whole to the last piece, in a 24 box
const PIECES = [
  'M1.5 12a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0zM14.29 7.47a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0zM5.28 14.26a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0zM6.27 8.96a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0zM11.03 12.78a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0zM11.71 18.08a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM16.32 14.97a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z',
  'M22.49 12.39A10.5 10.5 0 1 1 12.34 1.50A0.55 0.55 0 0 1 12.86 2.15A2 2 0 0 0 13.90 4.30A0.55 0.55 0 0 1 14.08 5.13A3.5 3.5 0 0 0 18.55 10.36A0.55 0.55 0 0 1 19.33 10.63A2.1 2.1 0 0 0 21.80 11.83A0.55 0.55 0 0 1 22.49 12.39zM5.27 14.26a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0zM6.27 8.95a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0zM11.02 12.77a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0zM11.70 18.08a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM16.31 14.97a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z',
  'M22.48 12.60A10.5 10.5 0 1 1 4.07 5.11A0.55 0.55 0 0 1 4.94 5.16A2.2 2.2 0 0 0 8.13 5.65A0.55 0.55 0 0 1 8.98 5.87A2.9 2.9 0 0 0 12.41 7.51A0.55 0.55 0 0 1 13.11 8.03A3.2 3.2 0 0 0 18.23 10.52A0.55 0.55 0 0 1 19.07 10.76A2.2 2.2 0 0 0 21.77 12.05A0.55 0.55 0 0 1 22.48 12.60zM5.27 14.26a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0zM6.27 8.95a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0zM11.02 12.77a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0zM11.70 18.08a1 1 0 1 0 2 0a1 1 0 1 0 -2 0zM16.31 14.97a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0z',
  'M17.82 20.73A10.5 10.5 0 0 1 3.54 5.77A0.55 0.55 0 0 1 4.44 5.79A2.2 2.2 0 0 0 7.28 6.52A0.55 0.55 0 0 1 8.05 6.82A3 3 0 0 0 11.58 8.69A0.55 0.55 0 0 1 12.26 9.20A3.2 3.2 0 0 0 15.18 12.28A0.55 0.55 0 0 1 15.66 12.98A3.1 3.1 0 0 0 17.32 16.64A0.55 0.55 0 0 1 17.56 17.41A2 2 0 0 0 17.90 19.88A0.55 0.55 0 0 1 17.82 20.73zM5.27 14.26a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0zM6.27 8.95a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0zM11.02 12.77a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0zM11.70 18.08a1 1 0 1 0 2 0a1 1 0 1 0 -2 0z',
  'M15.40 21.93A10.5 10.5 0 0 1 1.66 10.12A0.55 0.55 0 0 1 2.38 9.7A2.2 2.2 0 0 0 3.89 9.66A0.55 0.55 0 0 1 4.60 9.96A2.8 2.8 0 0 0 7.67 11.64A0.55 0.55 0 0 1 8.32 12.16A3.4 3.4 0 0 0 11.99 15.38A0.55 0.55 0 0 1 12.58 15.98A3.1 3.1 0 0 0 15.11 19.29A0.55 0.55 0 0 1 15.55 19.92A2.2 2.2 0 0 0 15.72 21.18A0.55 0.55 0 0 1 15.40 21.93zM5.27 14.26a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0z',
  'M11.29 22.47A10.5 10.5 0 0 1 1.66 13.84A0.55 0.55 0 0 1 2.15 13.20A2.2 2.2 0 0 0 2.56 13.12A0.55 0.55 0 0 1 3.25 13.53A2.8 2.8 0 0 0 6.4 15.68A0.55 0.55 0 0 1 7.02 16.19A3 3 0 0 0 10.63 18.89A0.55 0.55 0 0 1 11.29 19.51A3 3 0 0 0 11.78 21.61A0.55 0.55 0 0 1 11.29 22.47z',
];
// Where each bite lands: x, y
const BITES = [[17.500, 6.600], [11.700, 5], [18.600, 13.800], [11.700, 12], [10, 16]];
// How long someone stays on it before it starts. People on their way to the homepage never see it
const HOVER = 5000;
const GAPS = [420, 340, 460, 360, 400];

const slow = () => parseFloat(getComputedStyle(root).getPropertyValue('--crumb-slow')) || 1;
const svg = (name, attributes) => { const n = document.createElementNS(NS, name); for (const k in attributes) n.setAttribute(k, attributes[k]); return n; };

export function logo(box) {
  const word = document.createElement('span'), name = document.createElement('span');
  name.className = 'vh'; name.textContent = box.textContent; word.className = 'logo-word'; word.setAttribute('aria-hidden', 'true');
  const letters = [...WORD].map(l => { const s = document.createElement('span'); s.textContent = l; word.append(s); return s; }).filter(s => s.textContent !== ' ');
  const art = svg('svg', { class: 'logo-art', width: SIZE, height: SIZE, viewBox: '0 0 24 24', 'aria-hidden': 'true' }), cookie = svg('g', { class: 'logo-cookie' }), jolt = svg('g', { class: 'logo-cookie' }), piece = svg('path', { 'fill-rule': 'evenodd' }), dots = svg('g'), falling = svg('g');
  jolt.append(piece); cookie.append(jolt); art.append(cookie, dots, falling); word.append(art); box.replaceChildren(name, word);

  let moves = [], turn = 0, way = 0;
  const show = i => piece.setAttribute('d', PIECES[i] ?? '');

  // Every part runs on one clock of the same length, so leaving halfway plays all of it back from there
  const build = () => {
    const at = art.getBoundingClientRect(), k = 24 / SIZE, step = 32, shrink = 180, fly = 320, land = shrink + fly, grow = 360, end = land + step * letters.length + 120;
    const on = (n, frames, delay, duration, easing = 'linear', composite = 'replace') => n.animate(frames, { delay, duration, endDelay: end - delay - duration, easing, composite, fill: 'both' });
    show(0); dots.replaceChildren();
    moves = letters.flatMap((l, i) => {
      const r = l.getBoundingClientRect(), x = (r.left + r.width / 2 - at.left) * k, y = 13.500, a = i * 2.4, to = [12 + Math.cos(a) * 4.5, 12 + Math.sin(a) * 4.5], c = svg('circle', { class: 'logo-dot', r: [1.9, 1.5, 2.1, 1.7][i % 4] }); dots.append(c);
      const place = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
      return [
        on(l, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(1px) scale(.45)', opacity: 1, offset: .7 }, { transform: 'translateY(1px) scale(.2)', opacity: 0 }], i * step, shrink, 'cubic-bezier(.4,0,.8,.6)'),
        on(c, [{ transform: place(x, y, 0) }, { transform: place(x, y, 1) }], i * step + shrink * .4, shrink * .6),
        // Along and up are apart, so each crumb hops instead of sliding
        on(c, [{ transform: 'none', easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: `translate(${to[0] - x}px,${to[1] - y}px)` }], i * step + shrink, fly, 'linear', 'add'),
        on(c, [{ transform: 'translateY(0)', easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: `translateY(${-3 - Math.abs(x - 12) * .14}px)`, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'translateY(0)' }], i * step + shrink, fly, 'linear', 'add'),
        on(c, [{ opacity: 1 }, { opacity: 0 }], i * step + land - 40, 80),
      ];
    });
    moves.push(on(cookie, [{ transform: 'scale(0)' }, { transform: 'scale(1.07)', offset: .75 }, { transform: 'none' }], end - grow, grow, 'cubic-bezier(.3,.5,.4,1)'));
    // Browsers drop finished movements that others sit on top of. These are needed again on the way back
    moves.forEach(m => { m.persist(); m.pause(); });
  };
  const clear = () => { moves.forEach(m => m.cancel()); moves = []; dots.replaceChildren(); falling.replaceChildren(); show(-1); way = 0; };

  const run = async to => {
    if (way === to) return; const mine = ++turn, still = () => mine === turn, wait = ms => new Promise(done => setTimeout(done, ms * slow()));
    if (to > 0) { await new Promise(done => setTimeout(done, HOVER)); if (!still()) return; if (!moves.length) build(); }
    way = to; for (const m of moves) { m.playbackRate = (to > 0 ? 1 : -1.25) / slow(); m.play(); }
    await Promise.all(moves.map(m => m.finished)).catch(() => {}); if (!still()) return;
    if (to < 0) return clear();
    await wait(400);
    while (still()) {
      for (const [i, [x, y]] of BITES.entries()) {
        if (!still()) return; show(i + 1);
        jolt.animate([{ transform: 'none' }, { transform: `translate(-.9px,.4px) rotate(${i % 2 ? 3 : -4}deg)`, offset: .3 }, { transform: 'none' }], { duration: 180 * slow(), easing: 'cubic-bezier(.2,.8,.2,1)' });
        fall(x, y); await wait(GAPS[i]);
      }
      if (!still()) return; show(-1); fall(8, 17); await wait(700); if (!still()) return; show(0);
      jolt.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.07)', offset: .7 }, { transform: 'none' }], { duration: 320 * slow(), easing: 'cubic-bezier(.3,.5,.4,1)' });
      await wait(900);
    }
  };

  // Three crumbs drop from each bite
  const fall = (x, y) => [.9, 1.2, .7].forEach((r, i) => {
    const c = svg('circle', { cx: x + (i - 1) * 1.6, cy: y, r }), out = (i - 1) * 3.4 + (Math.random() - .5) * 2; falling.append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${out * .6}px,-1.5px)`, opacity: 1, offset: .25, easing: 'ease-in' }, { transform: `translate(${out}px,${9 + i * 1.5}px)`, opacity: 0 }], { duration: (460 + i * 60) * slow(), fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
  });

  const calm = () => root.dataset.calm === 'true';
  box.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && !calm()) run(1); });
  box.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') leave(); });
  const leave = () => { if (way > 0) run(-1); else if (!way) turn++; };
  show(-1);
}
