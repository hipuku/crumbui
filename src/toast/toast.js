// Shows toasts. React and plain HTML both use this file.
/** @typedef {{ description?: string, action?: { label: string, onClick: () => void }, variant?: 'neutral' | 'error', duration?: number }} ToastOptions */
/** @typedef {{ close: () => void, change: (title: string, options?: ToastOptions & { loading?: boolean, success?: boolean }) => void }} ToastHandle */
/** @typedef {{ el: HTMLElement, title: string, left: number, since: number, timer?: ReturnType<typeof setTimeout>, stay: boolean, busy?: boolean, leaving?: boolean }} Item */
const MOST = 3, now = () => performance.now();
const CROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7"/></svg>', STOP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.7 2h4.6L14 5.7v4.6L10.3 14H5.7L2 10.3V5.7zM8 5v3.25M8 10.75v.01"/></svg>', SPIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg>';
const set = { position: 'bottom', labels: { region: 'Messages', close: 'Close' } };
/** @type {Item[]} */ let items = [];
/** @type {HTMLElement | undefined} */ let region;
/** @type {Element | null} */ let before = null;
let held = false;

const make = (/** @type {string} */ tag, /** @type {string} */ name, words = '') => { const n = document.createElement(tag); n.className = name; n.textContent = words; return n; };
const css = (/** @type {string} */ name) => getComputedStyle(/** @type {HTMLElement} */ (region)).getPropertyValue(name).trim();
const slow = () => parseFloat(css('--crumb-slow')) || 1, calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const top = () => set.position.startsWith('top');

function open() {
  if (!region) {
    region = make('div', 'crumb-toasts'); region.setAttribute('role', 'region'); region.tabIndex = -1; if ('popover' in region) region.popover = 'manual';
    const polite = make('div', 'crumb-toasts-say'), loud = make('div', 'crumb-toasts-say'); polite.setAttribute('role', 'status'); loud.setAttribute('role', 'alert'); region.append(polite, loud);
    region.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hold(true); }); region.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && !region?.contains(/** @type {Node | null} */ (e.relatedTarget))) hold(false); });
    region.addEventListener('focusin', e => { if (!region?.contains(/** @type {Node | null} */ (e.relatedTarget))) before = /** @type {Element | null} */ (e.relatedTarget); hold(true); }); region.addEventListener('focusout', e => { if (!region?.contains(/** @type {Node | null} */ (e.relatedTarget))) hold(false); });
    region.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const it = items.find(i => i.el.contains(document.activeElement)); if (it) { e.preventDefault(); e.stopPropagation(); leave(it); } });
    document.addEventListener('visibilitychange', () => hold(document.hidden));
    // F6 goes to the newest toast, and back
    document.addEventListener('keydown', e => { if (e.key !== 'F6' || !items.length) return; e.preventDefault(); const el = items[items.length - 1].el; if (region?.contains(document.activeElement)) back(); else (/** @type {HTMLElement | null} */ (el.querySelector('button')) ?? el).focus(); });
  }
  region.dataset.position = set.position; region.setAttribute('aria-label', set.labels.region);
  // An open dialog stops everything outside it, so the toasts go inside
  const dialogs = /** @type {HTMLDialogElement[]} */ ([...document.querySelectorAll('dialog[open]')]).filter(d => d.matches(':modal')), host = dialogs[dialogs.length - 1] ?? document.body;
  if (region.parentNode !== host) { host.append(region); if (host !== document.body) host.addEventListener('close', () => { if (region?.parentNode === host) { document.body.append(region); reveal(); } }, { once: true }); }
  reveal();
}
function reveal() { if (!region || !items.length && !region.isConnected) return; if (region.popover) { if (!region.matches(':popover-open')) region.showPopover(); } else region.dataset.open = ''; }
function hide() { if (items.length || !region) return; if (region.popover) { if (region.matches(':popover-open')) region.hidePopover(); } else delete region.dataset.open; }
function back() { const b = /** @type {HTMLElement | null} */ (before); if (b?.isConnected) b.focus(); else /** @type {HTMLElement | null} */ (document.activeElement)?.blur?.(); }

function say(/** @type {string} */ words, /** @type {boolean} */ loud) { const box = region?.children[loud ? 1 : 0]; if (!box) return; box.textContent = ''; setTimeout(() => { box.textContent = words; }, 100); }
// The time stops while someone is pointing at the toasts, has the focus in them, or is on another page
function start(/** @type {Item} */ it) { clearTimeout(it.timer); if (it.stay || held) return; it.since = now(); it.timer = setTimeout(() => leave(it), it.left); }
function hold(/** @type {boolean} */ on) { if (on === held) return; held = on; for (const it of items) if (on) { clearTimeout(it.timer); if (!it.stay) it.left = Math.max(1000, it.left - (now() - it.since)); } else start(it); }

/** Changes the list, then moves every toast from where it was to where it is now. @param {() => void} change */
function shift(change) {
  const was = new Map(items.map(i => [i, i.el.getBoundingClientRect().top])); change(); if (calm()) return;
  for (const it of items) { const y = was.get(it); if (y === undefined) continue; it.el.getAnimations().forEach(a => { if (a.id === 'shift') a.cancel(); }); const d = y - it.el.getBoundingClientRect().top; if (Math.abs(d) > .5) it.el.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { id: 'shift', duration: 320 * slow(), easing: css('--crumb-ease-out') || 'ease-out' }); }
}
function leave(/** @type {Item} */ it, x = 0) {
  if (it.leaving) return; it.leaving = true; clearTimeout(it.timer); const el = it.el, had = el.contains(document.activeElement), r = el.getBoundingClientRect(), box = /** @type {HTMLElement} */ (region).getBoundingClientRect();
  // It keeps its place while it fades, and the others move at once
  shift(() => { items = items.filter(i => i !== it); Object.assign(el.style, { position: 'absolute', top: `${r.top - box.top}px`, left: `${r.left - box.left}px`, width: `${r.width}px`, translate: 'none' }); el.inert = true; });
  if (region && box) { const move = region.getBoundingClientRect().top - box.top; el.style.top = `${r.top - box.top - move}px`; }
  if (had) back();
  const end = calm() ? { opacity: 0 } : x ? { opacity: 0, transform: `translateX(${x * 1.5}px)` } : { opacity: 0, transform: `translateY(${top() ? '-' : ''}8px)` };
  const time = 180 * slow(), done = () => { if (!el.isConnected) return; el.remove(); hide(); }; setTimeout(done, time + 200);   // in case the browser has paused movement
  el.animate([{ opacity: 1, transform: x ? `translateX(${x}px)` : 'none' }, end], { duration: time, easing: 'ease-in', fill: 'forwards' }).finished.then(done, done);
}

function fill(/** @type {Item} */ it, /** @type {string} */ title, /** @type {ToastOptions & { loading?: boolean, success?: boolean }} */ o = {}) {
  const { el } = it, again = !!el.firstChild, words = make('div', 'crumb-toast-words'), end = make('div', 'crumb-toast-end'); let spin = el.querySelector('.crumb-spinner'); it.title = title;
  words.append(make('div', 'crumb-toast-title', title)); if (o.description) words.append(make('div', 'crumb-toast-text', o.description));
  if (o.loading && !spin) { spin = make('span', 'crumb-spinner'); spin.innerHTML = SPIN; }
  if (spin && o.success) /** @type {HTMLElement} */ (spin).dataset.state = 'done';
  const bad = o.variant === 'error'; if (bad) words.insertAdjacentHTML('afterbegin', STOP);
  const time = o.duration ?? (bad || o.loading ? 0 : o.action ? 10000 : 5000); it.busy = !!o.loading; it.stay = !time || time === Infinity;   // 0 keeps it open
  it.left = it.stay ? 5000 : time;
  const button = (/** @type {string} */ name, /** @type {() => void} */ press, cross = false) => { const b = /** @type {HTMLButtonElement} */ (make('button', 'crumb-button')); b.type = 'button'; b.dataset.size = 'small'; if (cross) { b.dataset.variant = 'ghost'; b.dataset.iconOnly = ''; b.setAttribute('aria-label', name); } const l = make('span', 'crumb-button-label', cross ? '' : name); if (cross) l.innerHTML = CROSS; b.append(l); b.onclick = press; end.append(b); };
  if (o.action) { const a = o.action; button(a.label, () => { a.onClick(); leave(it); }); }
  if (it.stay && !o.loading) button(set.labels.close, () => leave(it), true);
  bad ? el.dataset.variant = 'error' : delete el.dataset.variant; el.replaceChildren(...(spin && (o.loading || o.success) ? [spin] : []), words, ...(end.firstChild ? [end] : []));
  if (again && el.animate) words.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 * slow() });
  say([title, o.description, o.action && `${o.action.label}: F6`].filter(Boolean).join('. '), bad); start(it);
}

function swipe(/** @type {Item} */ it) {
  const { el } = it; let from = 0, x = 0, at = 0, on = false;
  el.addEventListener('pointerdown', e => { if (e.button || /** @type {Element} */ (e.target).closest('button')) return; from = e.clientX; at = now(); x = 0; on = true; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!on) return; x = e.clientX - from; el.style.transform = `translateX(${x}px)`; el.style.opacity = String(Math.max(.3, 1 - Math.abs(x) / 300)); });
  const up = () => { if (!on) return; on = false; const far = Math.abs(x) > 80 || Math.abs(x) > 16 && Math.abs(x) / (now() - at) > .5, o = el.style.opacity; el.style.transform = el.style.opacity = '';
    if (far) leave(it, x); else if (Math.abs(x) > 1) el.animate([{ transform: `translateX(${x}px)`, opacity: o }, { transform: 'none', opacity: 1 }], { duration: 240 * slow(), easing: css('--crumb-ease-out') || 'ease-out' }); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/** Shows a toast. @param {string} title what happened, in a few words @param {ToastOptions & { loading?: boolean }} [options] @returns {ToastHandle} */
export function toast(title, options = {}) {
  if (typeof document === 'undefined') return { close() {}, change() {} };
  // The same words again: the one that's there starts its time again
  const same = items.find(i => i.title === title); if (same && !options.loading) { fill(same, title, options); return handle(same); }
  open(); /** @type {Item} */ const it = { el: make('div', 'crumb-toast'), title, left: 5000, since: 0, stay: false }; it.el.tabIndex = -1;
  shift(() => { items.push(it); region?.append(it.el); fill(it, title, options); });
  // Never the new one. First the oldest that would close by itself, then an error, and something that's still running last
  if (items.length > MOST) { const others = items.filter(i => i !== it); leave(others.find(i => !i.stay) ?? others.find(i => !i.busy) ?? others[0]); }
  it.el.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${top() ? '-' : ''}100%)` }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none' }], { duration: 320 * slow(), easing: css('--crumb-ease-out') || 'ease-out' });
  swipe(it); return handle(it);
}
const handle = (/** @type {Item} */ it) => ({ close: () => leave(it), change: (/** @type {string} */ title, /** @type {ToastOptions & { loading?: boolean, success?: boolean }} */ o) => { if (!it.leaving) shift(() => fill(it, title, o)); } });

/** Follows something that takes a while: a spinner, then a tick, or what went wrong.
 *  @template T @param {Promise<T>} promise @param {{ loading: string, success: string | ((value: T) => string), error: string | ((error: unknown) => string) }} messages @returns {Promise<T>} */
function promise(promise, messages) {
  const t = toast(messages.loading, { loading: true }), it = items[items.length - 1];
  promise.then(v => t.change(typeof messages.success === 'function' ? messages.success(v) : messages.success, { success: true }), e => {
    const words = typeof messages.error === 'function' ? messages.error(e) : messages.error;
    // If it isn't on the page any more, what went wrong still shows
    if (it?.leaving) toast(words, { variant: 'error' }); else t.change(words, { variant: 'error' });
  });
  return promise;
}
/** Position in the window, and the built-in text. @param {{ position?: 'bottom' | 'bottom-end' | 'top' | 'top-end', labels?: { region?: string, close?: string } }} options */
function settings(options) { if (options.position) set.position = options.position; Object.assign(set.labels, options.labels); if (region) region.dataset.position = set.position; }
/** Closes all of them. */
function closeAll() { for (const it of [...items]) leave(it); }
toast.promise = promise; toast.settings = settings; toast.closeAll = closeAll;
