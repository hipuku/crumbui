// Side navigation's pale shape, and its tooltips when only the icons show. React and plain HTML both use this file.
import { tooltip } from '../tooltip/tip.js';

/** Which link the shape is on, for each navigation. @type {WeakMap<HTMLElement, Element>} */
const at = new WeakMap(), turns = new WeakMap();
/** Puts the shape behind the current link: it slides within a group and fades between groups. @param {HTMLElement} nav @param {boolean} [still] */
export async function place(nav, still = false) {
  const mark = /** @type {HTMLElement | null} */ (nav.querySelector('.crumb-nav-mark')), link = nav.querySelector('.crumb-nav-link[aria-current]'), was = at.get(nav); if (!mark) return;
  const turn = (turns.get(nav) || 0) + 1; turns.set(nav, turn); const hidden = !link || !(/** @type {HTMLElement} */ (link).offsetWidth); if (hidden) { delete mark.dataset.on; at.delete(nav); return; }
  const move = () => mark.style.setProperty('--y', `${link.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientTop + nav.scrollTop}px`); at.set(nav, link);
  if (!still && was && was !== link && was.isConnected && was.closest('.crumb-nav-list') === link.closest('.crumb-nav-list')) { move(); mark.dataset.on = ''; return; }
  mark.dataset.still = ''; if (!still && was && was !== link) { delete mark.dataset.on; await new Promise(r => setTimeout(r, 120 * (parseFloat(getComputedStyle(nav).getPropertyValue('--crumb-slow')) || 1))); if (turns.get(nav) !== turn) return; }
  move(); mark.offsetWidth; mark.dataset.on = ''; mark.offsetWidth; delete mark.dataset.still;
}
/** Shows each name beside its icon, while only the icons show. @param {HTMLElement} nav @returns {() => void} */
export function names(nav) {
  const all = [...nav.querySelectorAll('.crumb-nav-link')].map(link => {
    const tip = document.createElement('div'), words = document.createElement('span'), count = link.querySelector('.crumb-nav-count')?.textContent; tip.className = 'crumb-tooltip'; tip.dataset.side = getComputedStyle(nav).direction === 'rtl' ? 'left' : 'right'; words.className = 'crumb-tooltip-text';
    words.textContent = (link.getAttribute('aria-label') || link.querySelector('.crumb-nav-label')?.textContent || '') + (count ? `, ${count}` : ''); tip.append(words); document.body.append(tip); const t = tooltip(/** @type {HTMLElement} */ (link), tip); link.removeAttribute('aria-describedby'); return () => { t.stop(); tip.remove(); };
  });
  return () => all.forEach(f => f());
}
/** Makes plain HTML side navigation work. @param {HTMLElement} nav @param {(collapsed: boolean) => void} [change] */
export function sideNavigation(nav, change) {
  if (!nav.querySelector('.crumb-nav-mark')) { const m = document.createElement('span'); m.className = 'crumb-nav-mark'; m.setAttribute('aria-hidden', 'true'); nav.prepend(m); }
  const toggle = /** @type {HTMLElement | null} */ (nav.querySelector('.crumb-nav-toggle')); let stop = () => {};
  const collapse = on => { stop(); stop = () => {}; nav.toggleAttribute('data-collapsed', on); if (on) toggle?.setAttribute('aria-label', toggle.dataset.expand || 'Expand'); else toggle?.removeAttribute('aria-label'); if (on) stop = names(nav); };
  if (toggle) toggle.onclick = () => { const on = !nav.hasAttribute('data-collapsed'); collapse(on); change?.(on); };
  collapse(nav.hasAttribute('data-collapsed')); place(nav, true);
  return { place: still => place(nav, still), collapse, go: link => { nav.querySelector('.crumb-nav-link[aria-current]')?.removeAttribute('aria-current'); link?.setAttribute('aria-current', 'page'); return place(nav); }, stop: () => stop() };
}
