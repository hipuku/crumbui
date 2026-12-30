// Moves rows to their new places when their order changes. React and plain HTML both use this file.
/** Remembers where each row is. Call what it returns once the order has changed.
 *  @param {HTMLElement} body the element that holds the rows @returns {() => void} */
export function glide(body) {
  const rows = () => /** @type {HTMLElement[]} */ ([...body.children]), before = new Map(rows().map(r => [r, r.getBoundingClientRect().top]));
  return () => {
    // Long lists change at once. Following fifty rows helps no one
    if (!body.animate || before.size > 50 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const css = getComputedStyle(body), time = 320 * (parseFloat(css.getPropertyValue('--crumb-slow')) || 1), easing = css.getPropertyValue('--crumb-ease-out').trim() || 'ease-out';
    for (const r of rows()) {
      const was = before.get(r); for (const a of r.getAnimations()) if (a.id === 'glide') a.cancel();
      if (was === undefined) { r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time, id: 'glide' }); continue; }
      const y = was - r.getBoundingClientRect().top; if (Math.abs(y) > 1) r.animate([{ translate: `0 ${y}px` }, { translate: '0 0' }], { duration: time, easing, id: 'glide' });
    }
  };
}
const order = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
/** Compares words or numbers. Empty ones always go last. @param {unknown} a @param {unknown} b @param {boolean} down */
export function compare(a, b, down) {
  const none = v => v === null || v === undefined || v === '' || Number.isNaN(v); if (none(a) || none(b)) return none(a) === none(b) ? 0 : none(a) ? 1 : -1;
  const n = (typeof a === 'number' || a instanceof Date) && (typeof b === 'number' || b instanceof Date) ? Number(a) - Number(b) : order.compare(String(a), String(b)); return down ? -n : n;
}
/** Makes the headings of a plain HTML table sort it, and its ticks work. @param {HTMLTableElement} table */
export function table(table) {
  const body = table.tBodies[0], heads = /** @type {HTMLElement[]} */ ([...table.querySelectorAll('thead th')]), stop = new AbortController(), signal = stop.signal;
  heads.forEach((h, i) => h.querySelector('.crumb-table-sort')?.addEventListener('click', () => {
    const down = h.getAttribute('aria-sort') === 'ascending', move = glide(body), value = r => { const c = r.cells[i], v = c.dataset.value ?? c.textContent.trim(); return v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v; };
    heads.forEach(o => o.removeAttribute('aria-sort')); h.setAttribute('aria-sort', down ? 'descending' : 'ascending');
    body.append(...[...body.rows].sort((a, b) => compare(value(a), value(b), down))); move();
  }, { signal }));
  const all = /** @type {HTMLInputElement | null} */ (table.querySelector('thead .crumb-table-tick input')), each = () => /** @type {HTMLInputElement[]} */ ([...body.querySelectorAll('.crumb-table-tick input')]);
  const sync = () => { const e = each(), on = e.filter(i => i.checked).length; for (const i of e) i.closest('tr').setAttribute('aria-selected', String(i.checked)); if (all) { all.checked = !!on && on === e.length; all.indeterminate = on > 0 && on < e.length; } };
  table.addEventListener('change', e => { if (e.target === all) for (const i of each()) i.checked = all.checked; sync(); }, { signal });
  if (all) sync(); return { stop: () => stop.abort() };
}
