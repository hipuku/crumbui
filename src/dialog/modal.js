// Opens a window over the page. Dialog and Drawer use it, in React and in plain HTML.
// The browser's own <dialog> keeps the keyboard inside and turns off the page behind.
const TEXT = 'textarea, input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"], [type="file"], [type="color"])';
const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
const off = n => n.matches(':disabled, [aria-disabled="true"]');
let count = 0, locks = 0, before = ['', ''];

// The page behind doesn't scroll, and doesn't move sideways when its scrollbar goes
const lock = yes => {
  const s = document.documentElement.style; locks += yes ? 1 : -1;
  if (yes && locks === 1) { const bar = innerWidth - document.documentElement.clientWidth; before = [s.overflow, s.paddingInlineEnd]; if (bar > 0) s.paddingInlineEnd = bar + 'px'; s.overflow = 'hidden'; }
  if (!yes && !locks) [s.overflow, s.paddingInlineEnd] = before;
};

/** Makes `dialog` open and close with movement. `ask` runs first. Return false from it to open and close it yourself, with `set`.
 *  @param {HTMLDialogElement} dialog @param {{ button?: HTMLElement | null, ask?: (open: boolean) => boolean | void }} [options]
 *  @returns {{ set: (open: boolean) => void, stop: () => void }} */
export function modal(dialog, { button = null, ask } = {}) {
  const stop = new AbortController(), on = (t, e, f) => t.addEventListener(e, f, { signal: stop.signal });
  let open = false, turn = 0, byKey = false, outside = false, locked = false;
  dialog.tabIndex = -1; dialog.id ||= 'crumb-dialog-' + count++;
  const title = dialog.querySelector('.crumb-dialog-title'), text = dialog.querySelector('.crumb-dialog-text');
  if (title && !dialog.hasAttribute('aria-label') && !dialog.hasAttribute('aria-labelledby')) { title.id ||= dialog.id + '-title'; dialog.setAttribute('aria-labelledby', title.id); }
  if (text && !dialog.hasAttribute('aria-describedby')) { text.id ||= dialog.id + '-text'; dialog.setAttribute('aria-describedby', text.id); }
  if (button) { button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-controls', dialog.id); }
  const must = () => dialog.getAttribute('role') === 'alertdialog';

  // Hairlines above and below the content while there's more to scroll to. With almost no room, such as on a phone held sideways, everything scrolls together
  const edges = () => { const c = dialog.querySelector('.crumb-dialog-content'); if (!c) return; const y = Math.abs(c.scrollTop), left = c.scrollHeight - c.clientHeight - y; c.toggleAttribute('data-above', y > 1); c.toggleAttribute('data-below', left > 1); };
  const fit = () => {
    const c = dialog.querySelector('.crumb-dialog-content'); if (!c) return; const form = /** @type {HTMLElement} */ (c.parentElement), at = form.scrollTop; dialog.removeAttribute('data-tight');
    const long = c.scrollHeight - c.clientHeight > 1; if (long && !c.querySelector(CONTROLS)) c.tabIndex = 0;
    if (long && c.clientHeight < 96) { dialog.setAttribute('data-tight', ''); form.scrollTop = at; } edges();
  };
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
  dialog.addEventListener('scroll', edges, { signal: stop.signal, capture: true, passive: true });

  // Where it opens from: the button, or whatever had the focus
  const from = b => {
    const r = b && b !== document.body && !dialog.contains(b) && b.getBoundingClientRect(); dialog.style.removeProperty('--x'); dialog.style.removeProperty('--y');
    if (!r || !r.width) return; const w = dialog.offsetWidth, h = dialog.offsetHeight, x = (innerWidth - w) / 2, y = (innerHeight - h) / 2;
    dialog.style.setProperty('--x', Math.round(r.left + r.width / 2 - x) + 'px'); dialog.style.setProperty('--y', Math.round(r.top + r.height / 2 - y) + 'px');
  };
  // Three Buttons at most. They still show, so nothing goes missing in front of the people using it
  let told = false; const count3 = () => { if (told || [...dialog.querySelectorAll('.crumb-dialog-actions .crumb-button')].filter(b => b.closest('.crumb-dialog, .crumb-popover') === dialog).length <= 3) return; told = true; console.error(`${dialog.classList.contains('crumb-drawer') ? 'Drawer' : 'Dialog'} has more than three Buttons in its actions. Put the others in a Menu.`, dialog); };

  const show = () => {
    open = true; turn++; count3(); const opener = button || document.activeElement;
    if (!locked) { lock(true); locked = true; } if (!dialog.open) dialog.showModal();
    from(opener); const c = dialog.querySelector('.crumb-dialog-content'); if (c) { c.scrollTop = 0; if (c.parentElement) c.parentElement.scrollTop = 0; sizes?.observe(dialog); sizes?.observe(c); if (c.firstElementChild) sizes?.observe(c.firstElementChild); }
    // A text field that comes first is ready to type in, except on touch. When it has to be answered, the first button is: the safe one
    const all = /** @type {HTMLElement[]} */ ([...dialog.querySelectorAll(CONTROLS)]).filter(n => !off(n) && !n.classList.contains('crumb-dialog-close') && n.getClientRects().length), first = dialog.querySelector('[autofocus]') || all[0];
    (first && (must() || byKey || first.hasAttribute('autofocus') || (first.matches(TEXT) && !matchMedia('(pointer:coarse)').matches)) ? first : dialog).focus({ preventScroll: true });
    fit(); dialog.offsetWidth; dialog.setAttribute('data-open', ''); button?.setAttribute('aria-expanded', 'true'); byKey = false;
  };
  const shut = async () => {
    open = false; const mine = ++turn; dialog.removeAttribute('data-open'); button?.setAttribute('aria-expanded', 'false');
    const moves = dialog.getAnimations().filter(a => a.playState !== 'finished'), end = Math.max(0, ...moves.map(a => Number(a.effect?.getComputedTiming().endTime) || 0));
    await Promise.race([Promise.allSettled(moves.map(a => a.finished)), new Promise(r => setTimeout(r, end + 50))]); if (mine !== turn) return; gone();
  };
  // If the browser has nowhere to put the focus back, it goes to the button
  const back = () => { const at = document.activeElement; if (button?.isConnected && (!at || at === document.body || dialog.contains(at))) button.focus({ preventScroll: true }); };
  const gone = () => { if (locked) { lock(false); locked = false; } if (dialog.open) { dialog.close(); back(); } };
  const set = yes => { if (yes !== open && !stop.signal.aborted) yes ? show() : shut(); };
  const want = yes => { if (yes === open) return; if (ask?.(yes) !== false) set(yes); };

  // Safari doesn't focus a button that's pressed, so this does. The browser puts the focus back there when it closes
  if (button) on(button, 'click', e => { if (off(button)) return; if (!button.contains(document.activeElement)) button.focus({ preventScroll: true }); byKey = !e.detail; want(true); });
  // Escape. It's the same as Cancel
  on(dialog, 'cancel', e => { if (e.target !== dialog) return; e.preventDefault(); want(false); });
  // The browser can close it by itself, such as on a second Escape
  on(dialog, 'close', e => { if (e.target !== dialog || !open) return; open = false; turn++; dialog.removeAttribute('data-open'); button?.setAttribute('aria-expanded', 'false'); if (locked) { lock(false); locked = false; } back(); ask?.(false); });
  // Pressing outside. It has to start and end there, so dragging over text doesn't close it
  const out = e => { if (e.target !== dialog) return false; const r = dialog.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  // A list, menu or popover that's open inside closes first. The next press closes the dialog
  let layer = false; window.addEventListener('pointerdown', () => { layer = open && !!dialog.querySelector(':is(.crumb-list, .crumb-popover)[data-open]'); }, { signal: stop.signal, capture: true });
  on(dialog, 'pointerdown', e => { outside = out(e) && !layer; });
  on(dialog, 'mousedown', e => { if (out(e)) e.preventDefault(); });   // so the focus stays where it was
  on(dialog, 'click', e => {
    if (outside && out(e)) { outside = false; if (!must()) return want(false); dialog.removeAttribute('data-nudge'); dialog.offsetWidth; dialog.setAttribute('data-nudge', ''); return; }
    // Anything with data-close closes it. A button that sends a form only does once the form is filled in correctly
    const b = /** @type {HTMLElement} */ (e.target).closest?.('[data-close]'); if (!b || off(b) || b.closest('dialog, [popover]') !== dialog) return;
    if (b instanceof HTMLButtonElement && b.type === 'submit' && b.form && !b.form.noValidate && b.form.querySelector(':invalid')) return;
    want(false);
  });
  on(dialog, 'animationend', e => { if (e.target === dialog) dialog.removeAttribute('data-nudge'); });
  return { set, stop() { stop.abort(); sizes?.disconnect(); open = false; turn++; dialog.removeAttribute('data-open'); gone(); button?.setAttribute('aria-expanded', 'false'); } };
}
