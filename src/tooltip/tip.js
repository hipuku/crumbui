// Shows a tooltip beside a button. React and plain HTML both use this file.
import { drawKeys, floater } from '../select/select-list.js';

let count = 0;
/** The tooltip that's showing now, and when the last one closed
 *  @type {{ tip: HTMLElement, hide: (now?: boolean) => void } | null} */
let now = null, closedAt = -1e9;

/** Shows `tip` when someone points at `button`, or reaches it with the keyboard.
 *  @param {HTMLElement} button @param {HTMLElement} tip @returns {{ stop: () => void }} */
export function tooltip(button, tip) {
  if (!tip.showPopover) return { stop() {} };
  const stop = new AbortController(), float = floater(button, tip, { wide: false, side: () => tip.dataset.side || 'top', align: () => tip.dataset.align || 'center' });
  const on = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal }), slow = () => parseFloat(getComputedStyle(tip).getPropertyValue('--crumb-slow')) || 1;
  let open = false, turn = 0, timer = 0, held = false;
  tip.setAttribute('popover', 'manual'); tip.setAttribute('role', 'tooltip'); tip.id ||= 'crumb-tooltip-' + count++;
  // When the button already has the same words as its label, they aren't read twice
  const describe = () => {
    const words = tip.querySelector('.crumb-tooltip-text')?.textContent.trim(), name = (button.getAttribute('aria-label') || button.textContent || '').trim();
    const ids = new Set((button.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); words === name ? ids.delete(tip.id) : ids.add(tip.id);
    ids.size ? button.setAttribute('aria-describedby', [...ids].join(' ')) : button.removeAttribute('aria-describedby');
  };
  describe(); drawKeys(tip, '.crumb-tooltip-keys');

  const self = { tip, hide };
  function show() {
    clearTimeout(timer); if (open || stop.signal.aborted || !button.isConnected || button.getAttribute('aria-expanded') === 'true') return;
    const last = now && now.tip.getBoundingClientRect(), from = now; if (from) from.hide(true);
    open = true; turn++; now = self; describe(); drawKeys(tip, '.crumb-tooltip-keys');
    if (!tip.matches(':popover-open')) tip.showPopover(); float.place(true);
    // From a neighbour, it moves across instead of fading out and in
    const me = tip.getBoundingClientRect(), x = last ? last.left + last.width / 2 - me.left - me.width / 2 : 0, y = me.top - (parseFloat(getComputedStyle(tip).translate.split(' ')[1]) || 0);
    const slide = last && Math.abs(last.top - y) < 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (last) tip.setAttribute('data-jump', ''); tip.offsetWidth; tip.setAttribute('data-open', '');
    if (slide) {
      const o = { duration: 180 * slow(), easing: getComputedStyle(tip).getPropertyValue('--crumb-ease-out') || 'ease-out' }, grow = (me.width - last.width) / 2;
      tip.animate([{ translate: `${x}px 0` }, { translate: '0 0' }], o); tip.animate([{ inset: `0 ${grow}px` }, { inset: '0' }], { ...o, pseudoElement: '::before' });
      for (const n of tip.children) n.animate([{ opacity: 0 }, { opacity: getComputedStyle(n).opacity }], { duration: o.duration, easing: 'linear' });
    }
    tip.offsetWidth; tip.removeAttribute('data-jump'); float.reset(); float.follow(() => hide());
  }
  /** @param {boolean} [at_once] */
  async function hide(at_once) {
    clearTimeout(timer); if (!open) return; open = false; const mine = ++turn; closedAt = performance.now(); if (now === self) now = null;
    float.reset(); if (at_once) tip.setAttribute('data-jump', ''); tip.removeAttribute('data-open');
    if (!at_once) await float.done(); if (mine === turn && tip.matches(':popover-open')) tip.hidePopover(); if (at_once) tip.removeAttribute('data-jump');
  }
  // Pointing: half a second for the first one, then no wait while moving along a row
  const enter = e => { if (e.pointerType === 'touch' || held) return; clearTimeout(timer); if (open) return; now || performance.now() - closedAt < 300 ? show() : timer = setTimeout(show, 500 * slow()); };
  const leave = () => { held = false; clearTimeout(timer); if (open) timer = setTimeout(hide, 100); };
  on(button, 'pointerenter', enter); on(button, 'pointerleave', leave);
  on(tip, 'pointerenter', () => clearTimeout(timer)); on(tip, 'pointerleave', leave);
  // Pressing hides it, until the pointer has left and come back
  on(button, 'pointerdown', () => { held = true; hide(); }); on(button, 'click', () => hide());
  on(button, 'focus', () => { if (button.matches(':focus-visible') && !held) show(); }); on(button, 'blur', () => hide());
  on(document, 'keydown', e => { if (e.key === 'Escape') hide(); });
  return { stop() { stop.abort(); clearTimeout(timer); hide(true); } };
}
