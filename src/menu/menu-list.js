// Opens a menu from a button. React and plain HTML both use this file.
import { drawKeys, floater, finder, isText, moveTo } from '../select/select-list.js';

let count = 0;
const off = n => n.matches(':disabled, [aria-disabled="true"]');

/** Makes `button` open `list`. `ask` runs first. Return false from it to open and close it yourself, with `set`.
 *  @param {HTMLElement} button @param {HTMLElement} list @param {{ ask?: (open: boolean) => boolean | void }} [options]
 *  @returns {{ set: (open: boolean) => void, stop: () => void }} */
export function menu(button, list, { ask } = {}) {
  if (!list.showPopover) return { set() {}, stop() {} };
  const stop = new AbortController(), float = floater(button, list, { wide: false, side: () => list.dataset.side, align: () => list.dataset.align });
  const on = (t, e, f, capture = false) => t.addEventListener(e, f, { signal: stop.signal, capture });
  /** @type {HTMLElement | null} */ let at = null;
  let open = false, turn = 0, pressed = false, drag = false;
  const all = () => /** @type {HTMLElement[]} */ ([...list.querySelectorAll('[role="menuitem"]')]), items = () => all().filter(n => !off(n));
  const itemOf = e => list.contains(e.target) ? e.target.closest('[role="menuitem"]') : null;

  list.setAttribute('popover', 'manual'); list.setAttribute('role', 'menu'); list.tabIndex = -1; list.id ||= 'crumb-menu-' + count++; button.id ||= list.id + '-button';
  if (!list.hasAttribute('aria-label')) list.setAttribute('aria-labelledby', button.id);
  button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', list.id);
  // The highlight. Each group has its own, the same as in Select's list
  const marks = () => { for (const g of [list, ...list.querySelectorAll('[role="group"]')]) if (!g.querySelector(':scope > .crumb-list-mark')) { const m = document.createElement('span'); m.className = 'crumb-list-mark'; m.setAttribute('aria-hidden', 'true'); g.prepend(m); } };

  const go = (item, { jump = false, scroll = true } = {}) => {
    if (item === at && !jump) return; at?.removeAttribute('data-at'); at = item; moveTo(list, item, jump); (item || list).focus({ preventScroll: true });
    if (!item) return; item.setAttribute('data-at', ''); if (scroll) item.scrollIntoView({ block: 'nearest' }); if (scroll && item === items()[0]) list.scrollTop = 0;
  };
  const letters = finder(items, n => (n.querySelector('.crumb-menu-label') || n).textContent || '', () => at, n => go(n));

  // How it was opened or closed: which action is highlighted first, whether the focus goes back, and if something was chosen
  /** @type {{ start?: 'first' | 'last', back?: boolean, picked?: boolean }} */ let how = {};
  const show = () => {
    const { start } = how; open = true; turn++; letters.clear(); list.removeAttribute('data-picked'); marks(); drawKeys(list, '.crumb-menu-keys');
    if (!list.matches(':popover-open')) list.showPopover(); float.place(true);
    const l = items(); go(start === 'first' ? l[0] : start === 'last' ? l[l.length - 1] : null, { jump: true });
    list.setAttribute('data-open', ''); button.setAttribute('aria-expanded', 'true'); float.reset(); float.follow(() => want(false, { back: false }));
  };
  // The focus goes back to the button, unless something else was pressed
  const shut = async () => {
    const { back = true, picked } = how; open = false; const mine = ++turn; if (picked) list.setAttribute('data-picked', '');
    if (back && list.contains(document.activeElement)) button.focus({ preventScroll: true });
    list.removeAttribute('data-open'); button.setAttribute('aria-expanded', 'false');
    await float.done(); if (mine === turn && list.matches(':popover-open')) list.hidePopover();
  };

  const set = yes => { if (yes !== open && !stop.signal.aborted) yes ? show() : shut(); how = {}; };
  /** @param {boolean} yes @param {typeof how} [by] */
  const want = (yes, by = {}) => { if (yes === open || yes && off(button)) return; how = by; if (ask?.(yes) !== false) set(yes); };

  // A mouse opens it as soon as the button is pressed, so press, move and let go works too. Touch and screen readers use the click
  on(button, 'pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || e.ctrlKey || off(button)) return; pressed = true; if (open) want(false); else { want(true); drag = true; } });
  on(button, 'mousedown', e => { if (!e.button) e.preventDefault(); });   // keeps the focus in the menu
  on(button, 'click', e => { if (pressed) { pressed = false; return; } want(!open, open || e.detail ? {} : { start: 'first' }); });
  on(document, 'pointerup', e => {
    setTimeout(() => { pressed = false; }); if (!drag) return; drag = false;
    const item = itemOf(e); if (item) { if (!off(item)) item.click(); } else if (!button.contains(e.target) && !list.contains(e.target)) want(false);
  });
  on(button, 'keydown', e => {
    if (e.defaultPrevented || !['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault(); if (!e.repeat) want(true, { start: e.key === 'ArrowUp' ? 'last' : 'first' });
  });
  on(list, 'keydown', e => {
    if (!open) return; const l = items(), i = l.indexOf(/** @type {HTMLElement} */ (at)), to = n => go(l[Math.max(0, Math.min(l.length - 1, n))]);
    if (e.key === 'Tab') return void want(false);   // the focus goes back to the button, and Tab moves on from there
    if (e.key === 'ArrowDown') to(i + 1); else if (e.key === 'ArrowUp') to(i < 0 ? l.length - 1 : i - 1); else if (e.key === 'Home') to(0); else if (e.key === 'End') to(l.length - 1);
    else if (e.key === 'Escape') { e.stopPropagation(); want(false); }
    else if (e.key === 'Enter' || (e.key === ' ' && !letters.typing)) { if (!e.repeat) at?.click(); }
    else if (isText(e)) letters.find(e.key); else return;
    e.preventDefault();
  });
  on(list, 'keyup', e => { if (e.key === ' ') e.preventDefault(); });
  on(list, 'pointermove', e => { if (!open || e.pointerType !== 'mouse') return; const n = itemOf(e); if (n) go(off(n) ? null : n, { scroll: false }); });
  on(list, 'pointerleave', e => { if (open && e.pointerType === 'mouse') go(null); });
  // A disabled action does nothing, whatever your code has on it
  on(list, 'click', e => { const n = itemOf(e); if (n && (off(n) || !open)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  on(list, 'click', e => { if (itemOf(e)) want(false, { picked: true }); });
  on(list, 'focusout', e => { if (document.hasFocus() && !list.contains(e.relatedTarget)) want(false, { back: false }); });
  on(document, 'pointerdown', e => { if (open && !list.contains(e.target) && !button.contains(e.target)) want(false, { back: false }); }, true);
  return { set, stop() { stop.abort(); float.reset(); open = false; list.removeAttribute('data-open'); if (list.matches(':popover-open')) list.hidePopover(); button.setAttribute('aria-expanded', 'false'); } };
}
