// Opens a popover from a button. React and plain HTML both use this file.
import { floater } from '../select/select-list.js';

let count = 0;
const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
const TEXT = 'textarea, input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"], [type="file"], [type="color"])';

/** Makes `button` open `panel`. `ask` runs first. Return false from it to open and close the panel yourself, with `set`.
 *  @param {HTMLElement} button @param {HTMLElement} panel @param {{ ask?: (open: boolean) => boolean | void }} [options]
 *  @returns {{ set: (open: boolean) => void, stop: () => void }} */
export function popover(button, panel, { ask } = {}) {
  if (!panel.showPopover) return { set() {}, stop() {} };
  const stop = new AbortController(), float = floater(button, panel, { wide: false, side: () => panel.dataset.side, align: () => panel.dataset.align });
  const on = (t, e, f, capture = false) => t.addEventListener(e, f, { signal: stop.signal, capture });
  let open = false, turn = 0, byKey = false, back = true;
  const off = n => n.matches(':disabled, [aria-disabled="true"]'), inside = n => panel.contains(n) || button.contains(n);

  panel.setAttribute('popover', 'manual'); panel.setAttribute('role', 'dialog'); panel.tabIndex = -1; panel.id ||= 'crumb-popover-' + count++; button.id ||= panel.id + '-button';
  if (!panel.hasAttribute('aria-label') && !panel.hasAttribute('aria-labelledby')) { const t = panel.querySelector('.crumb-popover-title'); if (t) t.id ||= panel.id + '-title'; panel.setAttribute('aria-labelledby', (t || button).id); }
  const text = panel.querySelector('.crumb-popover-text'); if (text && !panel.hasAttribute('aria-describedby')) { text.id ||= panel.id + '-text'; panel.setAttribute('aria-describedby', text.id); }
  button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', panel.id);

  // The content scrolls between the title and the Buttons, with a hairline where there's more. With almost no room, such as above a phone's keyboard, everything scrolls together
  const content = () => /** @type {HTMLElement | null} */ (panel.querySelector('.crumb-popover-content'));
  const edges = () => { const c = content(); if (!c) return; const y = c.scrollTop, left = panel.hasAttribute('data-tight') ? 0 : c.scrollHeight - c.clientHeight; c.toggleAttribute('data-above', left > 1 && y > 1); c.toggleAttribute('data-below', left - y > 1); };
  const fit = () => {
    const c = content(); if (!c) return; const at = panel.scrollTop; panel.removeAttribute('data-tight'); const long = c.scrollHeight - c.clientHeight > 1;
    if (long && c.clientHeight < 96) { panel.setAttribute('data-tight', ''); panel.scrollTop = at; } if (long && !c.querySelector(CONTROLS)) c.tabIndex = 0; edges();
  };
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
  on(panel, 'scroll', edges, true);
  // Three Buttons at most. They still show, so nothing goes missing in front of the people using it
  let told = false; const count3 = () => { if (told || [...panel.querySelectorAll('.crumb-popover-actions .crumb-button')].filter(b => b.closest('.crumb-dialog, .crumb-popover') === panel).length <= 3) return; told = true; console.error('Popover has more than three Buttons in its actions. Put the others in a Menu.', panel); };

  const show = () => {
    open = true; turn++; if (!panel.matches(':popover-open')) panel.showPopover(); panel.scrollTop = 0; float.place(true); count3();
    const c = content(); if (c) { c.scrollTop = 0; fit(); for (const n of [panel, c, ...c.children]) sizes?.observe(n); }
    // A text field that comes first is ready to type in, except on touch, where it would open the keyboard. A key press goes to the first control
    const first = /** @type {HTMLElement[]} */ ([...panel.querySelectorAll(CONTROLS)]).find(n => !off(n) && n.getClientRects().length);
    (first && (byKey || (first.matches(TEXT) && !matchMedia('(pointer:coarse)').matches)) ? first : panel).focus({ preventScroll: true });
    panel.offsetWidth; panel.setAttribute('data-open', ''); button.setAttribute('aria-expanded', 'true'); byKey = false; float.reset();
    // Closes when the button scrolls out of view, unless someone is typing
    float.follow(() => { if (!(document.activeElement?.matches(TEXT) && panel.contains(document.activeElement))) want(false); });
  };
  const shut = async () => {
    open = false; sizes?.disconnect(); const mine = ++turn; if (back && panel.contains(document.activeElement)) button.focus({ preventScroll: true });
    panel.removeAttribute('data-open'); button.setAttribute('aria-expanded', 'false');
    await float.done(); if (mine === turn && panel.matches(':popover-open')) panel.hidePopover();
  };
  const set = yes => { if (yes !== open && !stop.signal.aborted) yes ? show() : shut(); };
  // The focus goes back to the button, unless something else was pressed
  const want = (yes, refocus = true) => { if (yes === open) return; back = refocus; if (ask?.(yes) !== false) set(yes); };

  // Safari doesn't focus a button that's pressed. The focus would go to the page behind, and that closes the panel before the click does
  on(button, 'mousedown', e => { if (open && !e.button) e.preventDefault(); });
  on(button, 'click', e => { if (off(button)) return; byKey = !e.detail; want(!open); });
  // A Dialog opened from inside it answers for itself
  const other = e => { const d = /** @type {HTMLElement} */ (e.target).closest('dialog'); return !!d && panel.contains(d); };
  const escape = e => { if (e.key !== 'Escape' || !open || e.defaultPrevented || other(e)) return; e.preventDefault(); e.stopPropagation(); want(false); };
  on(panel, 'keydown', escape); on(button, 'keydown', escape);
  // Anything with data-close closes it. A button that sends a form only does once the form is filled in correctly
  on(panel, 'click', e => {
    const b = /** @type {HTMLElement} */ (e.target).closest('[data-close]'); if (!b || off(b) || other(e)) return;
    if (b instanceof HTMLButtonElement && b.type === 'submit' && b.form && !b.form.noValidate && b.form.querySelector(':invalid')) return;
    want(false);
  });
  on(document, 'focusin', e => { if (open && !inside(e.target)) want(false, false); });
  on(document, 'pointerdown', e => { if (open && !inside(e.target)) want(false, false); }, true);
  return { set, stop() { stop.abort(); sizes?.disconnect(); float.reset(); open = false; panel.removeAttribute('data-open'); if (panel.matches(':popover-open')) panel.hidePopover(); button.setAttribute('aria-expanded', 'false'); } };
}
