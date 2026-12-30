// Finding an option by typing. Combobox uses it, in React and in plain HTML.
import { listBox, moveTo, rowOf, hover, tell } from '../select/select-list.js';

const WORDS = { missing: 'Not in the list', none: 'No matches', count: n => n === 1 ? '1 match' : `${n} matches` };
// Accents, capitals and curly apostrophes don't matter
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase();
const tidy = s => plain(s).trim().replace(/\s+/g, ' ');

/** Where `query` is in `text`, as [start, end] pairs, or null. Each word typed has to start a word in the text.
 *  With `inside`, it can be anywhere. @param {string} text @param {string} query @returns {[number, number][] | null} */
export function match(text, query, inside) {
  let flat = ''; const at = [];   // at: where each plain letter was in the text
  [...text].reduce((i, c) => { for (const p of plain(c)) { flat += p; at.push(i); } return i + c.length; }, 0);
  const cut = (a, b) => [at[a], at[b] ?? text.length], q = tidy(query);
  if (inside) { const i = flat.indexOf(q); return i < 0 ? null : [cut(i, i + q.length)]; }
  const found = [];
  for (const w of q.split(' ')) {
    let i = -1; do i = flat.indexOf(w, i + 1); while (i >= 0 && ((i && /[\p{L}\p{N}]/u.test(flat[i - 1]) && /[\p{L}\p{N}]/u.test(w[0])) || found.some(f => i < f[1] && i + w.length > f[0])));
    if (i < 0) return null; found.push([i, i + w.length]);
  }
  return found.sort((a, b) => a[0] - b[0]).map(f => cut(...f));
}
/** Shows only the rows that match, and returns them. The letters that match stay dark.
 *  @param {HTMLElement} list @param {string} query @param {string} [none] @returns {HTMLElement[]} */
export function filterList(list, query, none = WORDS.none) {
  const from = list.offsetHeight, all = [...list.querySelectorAll('[role="option"]')], names = all.map(r => r.option.label), any = !!tidy(query);
  let hits = names.map(n => any ? match(n, query) : []); if (any && !hits.some(Boolean)) hits = names.map(n => match(n, query, true));
  all.forEach((r, i) => {
    const span = r.firstElementChild, name = names[i]; r.hidden = !hits[i]; if (!hits[i]) return;
    let end = 0; const parts = []; for (const [a, b] of hits[i]) { const m = document.createElement('mark'); m.textContent = name.slice(a, b); parts.push(name.slice(end, a), m); end = b; }
    span.replaceChildren(...parts, name.slice(end));
  });
  for (const g of list.querySelectorAll('[role="group"]')) g.hidden = !g.querySelector('[role="option"]:not([hidden])');
  const shown = all.filter(r => !r.hidden); let empty = list.querySelector('.crumb-list-none');
  if (shown.length) empty?.remove(); else if (!empty) { empty = document.createElement('div'); empty.className = 'crumb-list-none'; empty.setAttribute('aria-hidden', 'true'); empty.textContent = none; list.append(empty); }
  list.toggleAttribute('data-finding', any); moveTo(list, null); list.scrollTop = 0;
  // The list moves to its new height
  list.removeAttribute('data-sizing'); list.style.height = ''; const to = list.offsetHeight;
  if (from && from !== to) {
    list.style.height = from + 'px'; list.offsetHeight; list.setAttribute('data-sizing', ''); list.style.height = to + 'px';
    const end = e => { if (e.target !== list || e.propertyName !== 'height') return; list.removeEventListener('transitionend', end); if (list.style.height === to + 'px') { list.style.height = ''; list.removeAttribute('data-sizing'); } };
    list.addEventListener('transitionend', end); if (getComputedStyle(list).transitionProperty.includes('height') === false) { list.style.height = ''; list.removeAttribute('data-sizing'); }
  }
  return shown;
}

/** `select` keeps the value, `input` is what people see and type in.
 *  @param {HTMLSelectElement} select @param {HTMLInputElement} input @param {HTMLElement} list
 *  @param {{ labels?: Partial<typeof WORDS>, status?: HTMLElement | null, onSettle?: (problem: string) => void, onType?: () => void }} [options] */
export function comboList(select, input, list, { labels, status, onSettle = () => {}, onType = () => {} } = {}) {
  const say = { ...WORDS, ...labels }, field = select.closest('.crumb-field'), box = select.parentElement, stop = new AbortController(), it = listBox(field, box, list, input);
  const on = (t, e, f, capture = false) => t.addEventListener(e, f, { signal: stop.signal, capture });
  let finding = false, timer = 0, known = '';   // known: the name of the last choice shown

  const blank = () => [...select.options].find(o => !o.value && o.hidden);
  const label = () => { const o = select.selectedOptions[0]; return o && o !== blank() ? o.label : ''; };
  // Typed text that isn't an option. The text stays, so it can be corrected
  const problem = () => input.value.trim() && tidy(input.value) !== tidy(label()) ? say.missing : '';
  const check = () => input.setCustomValidity(problem());
  const put = () => { input.value = known = label(); finding = false; };
  // After your code changes the value or the options. Text that isn't an option stays, unless the choice changed
  const sync = (force = true) => { if (it.open) return; if (force || label() !== known) put(); check(); };

  const show = first => {
    if (it.open || input.disabled || input.readOnly) return; list.style.height = ''; list.removeAttribute('data-sizing'); list.removeAttribute('data-finding');
    it.show(select, first); input.setAttribute('aria-expanded', 'true'); it.follow();
  };
  it.onshut = () => { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); clearTimeout(timer); if (status) status.textContent = ''; };
  const settle = () => { check(); onSettle(problem()); };
  const choose = row => {
    if (!row || row.hasAttribute('aria-disabled')) return; const changed = it.tick(row);
    put(); it.shut(); if (changed) tell(select);
    put(); settle();   // your code may have refused the change
  };
  const find = () => {
    const hits = filterList(list, input.value, say.none).filter(r => !r.hasAttribute('aria-disabled')); it.place();
    it.go(input.value.trim() ? hits[0] : null, { jump: true });
    clearTimeout(timer); if (status) timer = setTimeout(() => { status.textContent = !input.value.trim() ? '' : hits.length ? say.count(hits.length) : say.none; }, 500);
  };
  // On leaving: the full name of an option chooses it, and an empty field clears the choice
  const leave = () => {
    const text = tidy(input.value); if (text === tidy(label())) { put(); return settle(); }
    const hit = text && [...select.options].find(o => o !== blank() && !o.disabled && !o.parentNode.disabled && tidy(o.label) === text), none = blank(), had = select.selectedIndex;
    if (hit) hit.selected = true; else if (none) none.selected = true; else select.selectedIndex = -1;
    known = label(); if (hit) put(); if (select.selectedIndex !== had) tell(select);
    if (hit) put(); settle();
  };

  let opened = false;   // opened by this press
  on(input, 'mousedown', e => { if (e.button) return; opened = !it.open; show(); });
  on(input, 'click', () => { if (opened && input.selectionStart === input.selectionEnd) input.select(); opened = false; });   // so typing replaces the last choice
  on(box, 'mousedown', e => { if (e.target === input || e.button || input.disabled) return; e.preventDefault(); input.focus(); it.open ? it.shut() : show(); });   // the arrow
  on(input, 'input', () => { finding = true; show(); find(); check(); onType(); });
  on(input, 'keydown', e => {
    if (e.isComposing) return; const all = it.rows(), i = all.indexOf(it.at), to = n => it.go(all[Math.max(0, Math.min(all.length - 1, n))]);
    if (!it.open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { show(e.key === 'ArrowDown' ? r => r[0] : r => r.at(-1)); if (finding) find(); e.preventDefault(); }
      return;
    }
    if (e.key === 'Tab') return it.at && choose(it.at);
    if (e.key === 'ArrowDown') to(i + 1); else if (e.key === 'ArrowUp') e.altKey ? it.shut() : to(i < 0 ? all.length - 1 : i - 1);
    else if (e.key === 'PageDown') to(i + 8); else if (e.key === 'PageUp') to(i - 8);
    else if (e.key === 'Enter') { if (it.at) choose(it.at); else if (!input.value.trim()) it.shut(); }
    else if (e.key === 'Escape') { e.stopPropagation(); it.shut(); put(); settle(); }   // puts back the last choice
    else return;
    e.preventDefault();
  });
  on(input, 'blur', () => { if (!document.hasFocus()) return; it.shut(); leave(); });
  on(list, 'mousedown', e => e.preventDefault());   // keeps the focus in the field
  on(list, 'mousemove', e => hover(it, e));
  on(list, 'click', e => { const r = rowOf(e); if (it.open && r) choose(r); });
  if (input.form) on(input.form, 'reset', () => setTimeout(() => sync()));
  select.focus = o => input.focus(o);   // your code can treat the select as the field
  sync();
  return { sync, problem, remove: () => { stop.abort(); clearTimeout(timer); it.hide(); } };
}
