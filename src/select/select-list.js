// The list that opens from a field. Select and Combobox use it, in React and in plain HTML.
// Phones and tablets keep their own list, and so do browsers without popover.
// Menu, Popover and Tooltip use the parts of it that place something on the page and show shortcuts.

const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-6.5" pathLength="100"/></svg>';
let count = 0;

/** Copies the options into the list. @param {HTMLElement} list @param {HTMLSelectElement} select */
export function fillList(list, select) {
  const make = (cls, role) => { const n = document.createElement('div'); n.className = cls; if (role) n.setAttribute('role', role); return n; };
  const base = list.id ||= 'crumb-list-' + count++; let n = 0;
  const row = o => {
    const r = make('crumb-list-row', 'option'); r.id = `${base}-${n++}`; r.innerHTML = `<span></span>${TICK}`; r.firstElementChild.textContent = o.label;
    r.setAttribute('aria-selected', String(o.selected)); if (o.disabled || o.parentNode.disabled) r.setAttribute('aria-disabled', 'true'); r.option = o; return r;
  };
  const add = (into, from) => { for (const o of from.children) {
    if (o.hidden) continue;
    if (o.tagName === 'OPTION') into.append(row(o));
    else if (o.tagName === 'OPTGROUP') { const g = make('', 'group'), t = make('crumb-list-group'); g.setAttribute('aria-label', o.label); t.setAttribute('aria-hidden', 'true'); t.textContent = o.label; g.append(t); add(g, o); into.append(g); }
  } };
  const mark = () => { const m = make('crumb-list-mark'); m.setAttribute('aria-hidden', 'true'); return m; };
  list.replaceChildren(mark()); add(list, select); for (const g of list.querySelectorAll('[role="group"]')) g.prepend(mark());
}
/** Moves the highlight. Each group has its own: it slides inside a group, and fades from one group to the next. @param {HTMLElement} list @param {HTMLElement | null} row @param {boolean} [jump] */
export function moveTo(list, row, jump) {
  for (const m of list.querySelectorAll('.crumb-list-mark')) if (m.parentNode !== row?.parentNode) m.removeAttribute('data-show');
  const mark = row?.parentNode.querySelector(':scope > .crumb-list-mark'); if (!mark) return;
  mark.toggleAttribute('data-jump', !!jump || !mark.hasAttribute('data-show')); mark.style.setProperty('--y', row.offsetTop + 'px'); mark.offsetWidth;
  mark.removeAttribute('data-jump'); mark.setAttribute('data-show', '');
}

/** Places a panel beside something, and keeps it there. Select, Combobox, Menu and Popover use it.
 *  @param {HTMLElement} box @param {HTMLElement} panel
 *  @param {{ wide?: boolean, side?: () => string | undefined, align?: () => string | undefined }} [options] wide: at least as wide as the box. side: bottom, top, left or right. align: start, center or end */
export function floater(box, panel, { wide = true, side = () => 'bottom', align = () => 'start' } = {}) {
  let at = 'bottom', spot = '', size = '', frame = 0;
  const OTHER = { bottom: 'top', top: 'bottom', left: 'right', right: 'left' };
  // The part of the page that can be seen. A phone's keyboard covers the rest
  const view = () => { const v = window.visualViewport, top = v?.offsetTop ?? 0; return { top, bottom: top + (v?.height ?? innerHeight) }; };
  // Where the box is at rest. A button is slightly smaller while it's pressed
  const rest = () => {
    const r = box.getBoundingClientRect(), k = parseFloat(getComputedStyle(box).scale) || 1; if (k === 1) return r;
    const w = r.width / k, h = r.height / k; return new DOMRect(r.left - (w - r.width) / 2, r.top - (h - r.height) / 2, w, h);
  };
  // On the side it asks for. If it doesn't fit there, the opposite side. If it fits on neither the left nor the right, below or above
  const place = first => {
    const r = rest(), v = view(), page = document.documentElement.clientWidth, room = { bottom: v.bottom - r.bottom - 12, top: r.top - v.top - 12, left: r.left - 12, right: page - r.right - 12 };
    if (wide) panel.style.minWidth = r.width + 'px';
    if (first) {
      panel.style.setProperty('--room', '100vh'); at = OTHER[side() || ''] ? /** @type {string} */ (side()) : 'bottom';
      if (at === 'left' || at === 'right') at = [at, OTHER[at]].find(s => panel.offsetWidth <= room[s]) || 'bottom';
      if ((at === 'bottom' || at === 'top') && panel.offsetHeight > room[at] && room[OTHER[at]] > room[at]) at = OTHER[at];
    }
    const beside = at === 'left' || at === 'right';
    panel.style.setProperty('--room', Math.max(beside ? v.bottom - v.top - 16 : room[at], 80) + 'px');
    panel.style.setProperty('--from', beside ? '0' : at === 'top' ? '1' : '-1'); panel.style.setProperty('--from-x', beside ? at === 'left' ? '1' : '-1' : '0');
    const w = panel.offsetWidth, h = panel.offsetHeight, a = align(), rtl = getComputedStyle(box).direction === 'rtl', keep = (n, from, to) => Math.max(from + 8, Math.min(n, to - 8));
    const x = at === 'left' ? r.left - 4 - w : at === 'right' ? r.right + 4 : a === 'center' ? r.left + (r.width - w) / 2 : rtl !== (a === 'end') ? r.right - w : r.left;
    const y = a === 'center' ? r.top + (r.height - h) / 2 : a === 'end' ? r.bottom - h : r.top;
    panel.style.left = (beside ? x : keep(x, 0, page - w)) + 'px';
    panel.style.top = beside ? keep(y, v.top, v.bottom - h) + 'px' : at === 'top' ? 'auto' : r.bottom + 4 + 'px'; panel.style.bottom = at === 'top' ? innerHeight - r.top + 4 + 'px' : 'auto';
    return r.bottom > v.top && r.top < v.bottom;
  };
  // Stays with the box if the page scrolls, something above it changes height, or a keyboard opens. `lost` runs once the box can't be seen
  const follow = lost => {
    if (!panel.matches(':popover-open')) return;
    const r = rest(), v = view(), page = [innerWidth, v.bottom - v.top].join(), now = [r.left, r.top, r.width].map(n => Math.round(n * 10)).concat(v.top, at === 'left' || at === 'right' ? panel.offsetHeight : 0).join() + page;
    if (spot && now !== spot && !place(page !== size)) lost(); spot = now; size = page; frame = requestAnimationFrame(() => follow(lost));
  };
  const reset = () => { spot = ''; cancelAnimationFrame(frame); };
  // Waits for the movement to end, but never longer than it should take
  const done = () => { const all = panel.getAnimations({ subtree: true }), end = Math.max(0, ...all.map(a => Number(a.effect?.getComputedTiming().endTime) || 0));
    return Promise.race([Promise.allSettled(all.map(a => a.finished)), new Promise(r => setTimeout(r, end + 50))]); };
  return { place, follow, reset, done };
}
/** Finds a row by its first letters. The same letter again goes to the next one.
 *  @template T @param {() => T[]} rows @param {(row: T) => string} label @param {() => T | null} at @param {(row: T) => void} go */
export function finder(rows, label, at, go) {
  let typed = '', typedAt = 0;
  return {
    /** @param {string} key @param {boolean} [fresh] */
    find(key, fresh) {
      const now = Date.now(); typed = now - typedAt > 700 ? key : typed + key; typedAt = now;
      const all = rows(), i = all.indexOf(/** @type {T} */ (at())), same = [...typed].every(c => c === typed[0]), q = (same ? typed[0] : typed).toLocaleLowerCase(), from = Math.max(fresh ? 0 : i + (same ? 1 : 0), 0);
      const hit = [...all.slice(from), ...all.slice(0, from)].find(r => label(r).trim().toLocaleLowerCase().startsWith(q)); if (hit) go(hit);
    },
    get typing() { return !!typed && Date.now() - typedAt < 700; }, clear() { typed = ''; },
  };
}
/** @param {KeyboardEvent} e */
export const isText = e => e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;

/** Opening, placing, highlighting and closing. `owner` is the element that has the focus while the list is open.
 *  @param {HTMLElement} field @param {HTMLElement} box @param {HTMLElement} list @param {HTMLElement} owner */
export function listBox(field, box, list, owner) {
  const float = floater(box, list); let open = false, at = null, turn = 0;
  const rows = () => [...list.querySelectorAll('[role="option"]:not([aria-disabled], [hidden])')];
  const go = (row, { jump = false, scroll = true } = {}) => {
    if (!row) { at = null; owner.removeAttribute('aria-activedescendant'); return moveTo(list, null); }
    if (row === at && !jump) return; at = row; owner.setAttribute('aria-activedescendant', row.id); moveTo(list, row, jump);
    if (scroll) row.scrollIntoView({ block: 'nearest' });
    if (scroll && row === rows()[0]) list.scrollTop = 0;   // so the first group's name shows
  };
  // `first` returns the row to highlight, once the list is on the page
  const show = (select, first) => {
    open = true; turn++; at = null;
    const name = select.labels?.[0] || owner.labels?.[0]; if (name) { name.id ||= (owner.id || 'crumb-select-' + count++) + '-label'; list.setAttribute('aria-labelledby', name.id); } else list.setAttribute('aria-label', owner.getAttribute('aria-label') || '');
    list.removeAttribute('data-picked'); owner.removeAttribute('aria-activedescendant'); fillList(list, select);
    if (!list.matches(':popover-open')) list.showPopover(); float.place(true);
    const now = list.querySelector('[aria-selected="true"]'); if (now) now.scrollIntoView({ block: 'nearest' });
    go(now || first?.(rows()) || null, { jump: true });
    list.offsetWidth; list.setAttribute('data-open', ''); field.setAttribute('data-open', ''); float.reset();
  };
  const shut = async () => {
    if (!open) return; open = false; const mine = ++turn;
    field.removeAttribute('data-open'); list.removeAttribute('data-open'); self.onshut?.();
    await float.done(); if (mine === turn && list.matches(':popover-open')) list.hidePopover();
  };
  // Draws the tick on a row. Returns true if it's a different option
  const tick = row => {
    const o = row.option; if (o.selected) return false;
    list.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false'); list.setAttribute('data-picked', ''); row.setAttribute('aria-selected', 'true'); o.selected = true; return true;
  };
  const hide = () => { if (list.matches(':popover-open')) list.hidePopover(); field.removeAttribute('data-open'); };
  const self = { get open() { return open; }, get at() { return at; }, rows, go, place: float.place, follow: () => float.follow(shut), show, shut, tick, hide, /** @type {null | (() => void)} */ onshut: null };
  return self;
}
/** Tells the form and your code that the choice changed. @param {HTMLSelectElement} select */
export const tell = select => { for (const e of ['input', 'change']) select.dispatchEvent(new Event(e, { bubbles: true })); };

/** Opens `list` for `select`. Returns a function that removes it. @param {HTMLSelectElement} select @param {HTMLElement} list @returns {() => void} */
export function selectList(select, list) {
  if (!list.showPopover) return () => {};
  const field = select.closest('.crumb-field'), box = select.parentElement, stop = new AbortController(), it = listBox(field, box, list, list);
  const on = (t, e, f, capture = false) => t.addEventListener(e, f, { signal: stop.signal, capture });
  const touch = matchMedia('(pointer:coarse)');
  const show = byKey => {
    if (it.open || select.matches(':disabled')) return; letters.clear();
    it.show(select, byKey ? all => all[0] : undefined); list.focus({ preventScroll: true }); it.follow();
  };
  let back = true;   // the focus goes back to the field, unless something else was pressed
  it.onshut = () => { if (back) select.focus({ preventScroll: true }); back = true; };
  const shut = (refocus = true) => { back = refocus; it.shut(); back = true; };
  const choose = row => {
    if (!it.open || !row || row.hasAttribute('aria-disabled')) return; const changed = it.tick(row);
    shut(); if (changed) tell(select);
  };
  const letters = finder(it.rows, r => r.option.label, () => it.at, r => it.go(r));

  on(select, 'mousedown', e => { if (e.button || touch.matches) return; e.preventDefault(); it.open ? shut() : show(false); });
  on(select, 'keydown', e => {
    if (e.defaultPrevented || touch.matches || !(['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key) || isText(e))) return;
    e.preventDefault(); show(true); if (e.key !== ' ' && isText(e)) letters.find(e.key, true);
  });
  on(list, 'keydown', e => {
    if (!it.open) return; const all = it.rows(), i = all.indexOf(it.at), to = n => it.go(all[Math.max(0, Math.min(all.length - 1, n))]);
    if (e.key === 'Tab') return it.at ? choose(it.at) : shut();   // focus goes back to the field, and Tab moves on from there
    if (e.key === 'ArrowDown') e.altKey ? choose(it.at) : to(i + 1); else if (e.key === 'ArrowUp') e.altKey ? choose(it.at) : to(i < 0 ? all.length - 1 : i - 1);
    else if (e.key === 'Home') to(0); else if (e.key === 'End') to(all.length - 1); else if (e.key === 'PageDown') to(i + 8); else if (e.key === 'PageUp') to(i - 8);
    else if (e.key === 'Escape') { e.stopPropagation(); shut(); }
    else if (e.key === 'Enter' || (e.key === ' ' && !letters.typing)) it.at ? choose(it.at) : shut();
    else if (isText(e)) letters.find(e.key); else return;
    e.preventDefault();
  });
  on(list, 'mousedown', e => e.preventDefault());   // keeps the focus in the list
  on(list, 'mousemove', e => hover(it, e));
  on(list, 'mouseup', e => { if (!e.button) choose(rowOf(e)); });   // press, move and let go works too
  on(list, 'click', e => choose(rowOf(e)));
  on(list, 'focusout', e => { if (document.hasFocus() && !list.contains(e.relatedTarget)) shut(false); });
  on(document, 'pointerdown', e => { if (it.open && !list.contains(e.target) && !box.contains(e.target)) shut(false); }, true);
  return () => { stop.abort(); it.hide(); };
}
/** The row an event happened on. @param {Event} e */
export const rowOf = e => /** @type {HTMLElement} */ (e.target).closest('[role="option"]');
/** The highlight follows the mouse. @param {ReturnType<typeof listBox>} it @param {Event} e */
export const hover = (it, e) => { const r = rowOf(e); if (it.open && r && !r.hasAttribute('aria-disabled')) it.go(r, { scroll: false }); };

// Shortcuts, for Tooltip and Menu. Each key as a Mac shows it, and as everything else does
const CTRL = ['⌃', 'Ctrl'], MOD = ['⌘', 'Ctrl'], ALT = ['⌥', 'Alt'], SHIFT = ['⇧', 'Shift'], ENTER = ['↵', 'Enter'], ESC = ['Esc', 'Esc'], DEL = ['⌦', 'Delete'];
/** @type {Record<string, string[]>} */
const KEYS = { ctrl: CTRL, control: CTRL, alt: ALT, option: ALT, shift: SHIFT, mod: MOD, cmd: MOD, command: MOD, meta: MOD, enter: ENTER, return: ENTER, esc: ESC, escape: ESC, backspace: ['⌫', 'Backspace'], delete: DEL, del: DEL, tab: ['⇥', 'Tab'], space: ['Space', 'Space'], plus: ['+', '+'], up: ['↑', '↑'], down: ['↓', '↓'], left: ['←', '←'], right: ['→', '→'], arrowup: ['↑', '↑'], arrowdown: ['↓', '↓'], arrowleft: ['←', '←'], arrowright: ['→', '→'], pageup: ['Page Up', 'Page Up'], pagedown: ['Page Down', 'Page Down'] };
// The order each one writes them in: ⌃⌥⇧⌘, and Ctrl+Alt+Shift
const MAC = [CTRL, ALT, SHIFT, MOD], ELSE = [CTRL, MOD, ALT, SHIFT];
const isMac = () => typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(/** @type {any} */ (navigator).userAgentData?.platform || navigator.platform || '');

/** Shortcut words as the keys on this computer: "Mod+C" is ⌘C on a Mac, and Ctrl+C elsewhere. Anything it doesn't know stays as it was typed.
 *  @param {string} words @param {boolean} [mac] @returns {string} */
export function shortcutKeys(words, mac = isMac()) {
  const one = (/** @type {string} */ part) => {
    const keys = part.replace(/(^|\+)\+$/, '$1Plus').split('+').map(k => KEYS[k.toLowerCase()] ?? [k, k].map(x => x.length === 1 ? x.toUpperCase() : x));
    if (keys.some(k => !k[0])) return part;
    const held = (mac ? MAC : ELSE).filter(k => keys.includes(k)), rest = keys.filter(k => !MAC.includes(k)), i = mac ? 0 : 1;
    return [...new Set(held.map(k => k[i])), ...rest.map(k => k[i])].join(mac ? '' : '+');
  };
  return words.trim().replace(/\s*\+\s*(?=\S)/g, '+').replace(/\b(page|arrow) (?=(up|down|left|right)\b)/gi, '$1').split(/\s+/).map(one).join(' ');
}
/** Turns the words into keys inside a tooltip or a menu written in HTML. React has already done it. @param {HTMLElement} box @param {string} at */
export const drawKeys = (box, at) => { for (const n of box.querySelectorAll(at)) { const now = n.textContent || '', next = shortcutKeys(now); if (next !== now) n.textContent = next; } };
