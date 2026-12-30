// Tabs' underline and keys. React and plain HTML both use this file.
/** Moves the underline to the chosen tab. @param {HTMLElement} row @param {boolean} [still] without moving it on the way */
export function underline(row, still = false) {
  const line = /** @type {HTMLElement | null} */ (row.querySelector('.crumb-tabs-line')), tab = /** @type {HTMLElement | null} */ (row.querySelector('[aria-selected="true"], [aria-current]')); if (!line || !tab || !row.offsetWidth) return;
  line.style.width = '0'; const all = row.scrollWidth; line.style.width = ''; row.style.setProperty('--row', `${all}px`);
  const rtl = getComputedStyle(row).direction === 'rtl', from = rtl ? row.clientWidth - tab.offsetLeft - tab.offsetWidth : tab.offsetLeft, was = parseFloat(line.style.getPropertyValue('--crumb-tabs-from'));
  if (still || Number.isNaN(was)) line.dataset.still = ''; line.dataset.way = from < was ? 'back' : 'on';
  line.style.setProperty('--crumb-tabs-from', `${from}px`); line.style.setProperty('--crumb-tabs-to', `${from + tab.offsetWidth}px`);
  if (line.dataset.still !== undefined) { line.offsetWidth; delete line.dataset.still; }
  // Brings a tab that's cut off into view, clear of the 48 that fade at each edge, without scrolling the page
  const a = tab.getBoundingClientRect(), b = row.getBoundingClientRect(), by = a.left < b.left + 48 ? a.left - b.left - 48 : a.right > b.right - 48 ? a.right - b.right + 48 : 0; if (by) row.scrollBy({ left: by, behavior: still || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
/** Which tab a key goes to. @param {KeyboardEvent} event @param {HTMLElement} row @returns {HTMLElement | undefined} */
export function next(event, row) {
  const tabs = /** @type {HTMLElement[]} */ ([...row.querySelectorAll('[role="tab"]:not(:disabled)')]), i = tabs.indexOf(/** @type {HTMLElement} */ (document.activeElement)), step = getComputedStyle(row).direction === 'rtl' ? -1 : 1, n = tabs.length;
  const to = { ArrowRight: i + step, ArrowLeft: i - step, Home: 0, End: n - 1 }[event.key]; if (to === undefined || i < 0 || event.altKey || event.ctrlKey || event.metaKey) return; event.preventDefault(); return tabs[(to + n) % n];
}
/** Keeps the underline in place when the size of anything changes. @param {HTMLElement} row @returns {() => void} */
export function follow(row) {
  // Fades an edge while there's more to scroll to
  const edges = () => { const y = Math.abs(row.scrollLeft), left = row.scrollWidth - row.clientWidth - y; row.toggleAttribute('data-before', y > 8); row.toggleAttribute('data-after', left > 8); };
  underline(row, true); edges(); row.addEventListener('scroll', edges, { passive: true }); const off = () => row.removeEventListener('scroll', edges); let first = true; if (typeof ResizeObserver === 'undefined') return off;
  const o = new ResizeObserver(() => { if (!first) underline(row, true); first = false; edges(); }); o.observe(row); row.querySelectorAll('.crumb-tab').forEach(t => o.observe(t)); return () => { off(); o.disconnect(); };
}
/** Makes plain HTML tabs work. @param {HTMLElement} box @param {(tab: HTMLElement) => void} [change] */
export function tabs(box, change) {
  const row = /** @type {HTMLElement} */ (box.querySelector('.crumb-tabs-row')), stop = new AbortController(), signal = stop.signal; if (!row.querySelector('.crumb-tabs-line')) { const l = document.createElement('span'); l.className = 'crumb-tabs-line'; l.setAttribute('aria-hidden', 'true'); row.append(l); }
  const all = () => /** @type {HTMLElement[]} */ ([...row.querySelectorAll('[role="tab"]')]), panel = t => document.getElementById(t.getAttribute('aria-controls'));
  const choose = (tab, still) => {
    for (const t of all()) { const on = t === tab, p = panel(t); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (p) { if (on && p.hidden && !still) p.dataset.new = ''; p.hidden = !on; } }
    underline(row, still); if (!still) change?.(tab);
  };
  row.addEventListener('click', e => { const t = /** @type {HTMLElement} */ (e.target).closest('[role="tab"]'); if (t && t.getAttribute('aria-selected') !== 'true') choose(t); }, { signal });
  row.addEventListener('keydown', e => { const t = next(e, row); if (t) { t.focus({ preventScroll: true }); if (t.getAttribute('aria-selected') !== 'true') choose(t); } }, { signal });
  if (all().length) choose(row.querySelector('[aria-selected="true"]') || all()[0], true); const end = follow(row);
  return { choose, stop: () => { stop.abort(); end(); } };
}
