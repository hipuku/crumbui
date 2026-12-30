// The headline of the homepage. The first line is typed, one component after another, and the second line never moves
import { el, slow, wait } from './site.js';

const FIRST = 'React components', NAMES = ['Drawer', 'Dialog', 'Toast', 'Table', 'Tooltip', 'Switch', 'Menu'], END = 'for web apps';
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

/** Gives the h1. Screen readers get one sentence that doesn't change */
export function headline() {
  const h = el('h1', 'headline', `<span class="vh">${FIRST} ${END}</span><span class="headline-line" aria-hidden="true"><span class="headline-word"></span></span><span class="headline-line" aria-hidden="true">${END}</span>`), word = h.querySelector('.headline-word'), caret = el('b', 'headline-caret');
  let letters = [], seen = true;
  // Every letter is there from the start, so the word has its full width and no letter moves while it's typed
  const put = (text, code) => {
    word.toggleAttribute('data-code', code); letters = [...text].map((c, i) => { const s = el('span'); s.textContent = c; if (code && (i === 0 || i > text.length - 4)) s.className = c === ' ' ? 'headline-gap' : 'headline-mark'; return s; }); word.replaceChildren(...letters);
  };
  const show = n => { letters.forEach((s, i) => { s.style.visibility = i < n ? '' : 'hidden'; }); word.insertBefore(caret, letters[n] || null); };
  const still = () => { put(FIRST, false); caret.remove(); };
  const rest = async ms => { await wait(ms * slow()); while (h.isConnected && (!seen || document.hidden || calm())) { if (calm() && caret.isConnected) still(); await wait(200); } return h.isConnected; };
  async function play() {
    if (!await rest(2600)) return;
    for (let at = 0; ; at = (at + 1) % (NAMES.length + 1)) {
      const next = NAMES[at];
      for (let n = letters.length; n >= 0; n--) { show(n); if (!await rest(n === letters.length ? 240 : 28)) return; }
      put(next ? `<${next} />` : FIRST, !!next);
      for (let n = 0; n <= letters.length; n++) { show(n); if (!await rest(n ? 55 + (n * 7) % 30 : 260)) return; }
      if (!await rest(next ? 1500 : 2600)) return;
    }
  }
  still(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(h); requestAnimationFrame(play); return h;
}
