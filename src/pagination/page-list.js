// Which pages to show. React and plain HTML both use this file.
/** Always the same number of places, up to seven, so the buttons don't move. `null` is a gap.
 *  @param {number} page @param {number} pages @returns {(number | null)[]} */
export function places(page, pages) {
  if (pages <= 7) return Array.from({ length: Math.max(0, pages) }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, pages]; if (page >= pages - 3) return [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, null, page - 1, page, page + 1, null, pages];
}
/** Wider places for long numbers. @param {number} pages */
export const width = pages => pages > 999 ? `${String(pages).length * 9 + 12}px` : undefined;
const WORDS = { label: 'Pages', previous: 'Previous page', next: 'Next page', page: n => `Page ${n}`, of: (n, all) => `Page ${n} of ${all}` };
const ARROWS = { previous: 'm9.500 4.500-3.500 3.500 3.500 3.500', next: 'm6.500 4.500 3.500 3.500-3.500 3.500' };
/** Draws pagination in plain HTML, and keeps it up to date. @param {HTMLElement} box a `.crumb-pages` element
 *  @param {{ page?: number, pageCount: number, change?: (page: number) => void, labels?: Partial<typeof WORDS> }} options */
export function pagination(box, { page = 1, pageCount: pages, change, labels }) {
  const w = { ...WORDS, ...labels }; box.setAttribute('aria-label', w.label); if (box.localName !== 'nav') box.setAttribute('role', 'navigation'); const wide = width(pages); if (wide) box.style.setProperty('--slot', wide);
  const end = side => `<button type="button" class="crumb-button" data-variant="ghost" data-icon-only data-go="${side}"><span class="crumb-button-label"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ARROWS[side]}"/></svg></span></button>`;
  box.innerHTML = `<div class="crumb-pages-row">${end('previous')}<div class="crumb-pages-middle"><ul class="crumb-pages-numbers"></ul><span class="crumb-pages-words" aria-hidden="true"><span></span></span></div>${end('next')}</div><span class="crumb-pages-say" role="status"></span>`;
  const list = box.querySelector('ul'), [back, on] = box.querySelectorAll('[data-go]'), text = box.querySelector('.crumb-pages-words > span'), say = box.querySelector('.crumb-pages-say'); let mark;
  // Set here and not in the HTML above, so a label can have quote marks in it
  back.setAttribute('aria-label', w.previous); on.setAttribute('aria-label', w.next);
  const draw = () => {
    const all = places(page, pages); if (!mark) { mark = document.createElement('li'); mark.className = 'crumb-pages-mark'; mark.setAttribute('aria-hidden', 'true'); }
    list.style.setProperty('--count', String(all.length)); mark.style.setProperty('--i', String(all.indexOf(page))); if (mark.parentNode !== list) list.append(mark); while (list.children.length - 1 > all.length) list.children[1].remove(); while (list.children.length - 1 < all.length) list.append(document.createElement('li'));
    all.forEach((n, i) => { const li = list.children[i + 1]; if (n === null) { li.innerHTML = '<span class="crumb-page" data-gap aria-hidden="true">…</span>'; return; } let b = li.querySelector('button'); if (!b) { li.innerHTML = '<button type="button" class="crumb-page"></button>'; b = li.firstChild; } b.textContent = String(n); b.dataset.page = String(n); b.setAttribute('aria-label', w.page(n)); n === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    back.setAttribute('aria-disabled', String(page <= 1)); on.setAttribute('aria-disabled', String(page >= pages)); text.textContent = w.of(page, pages);
  };
  const go = n => { if (n < 1 || n > pages || n === page) return; const number = document.activeElement?.closest?.('.crumb-page'); page = n; draw(); if (number) list.querySelector('[aria-current]')?.focus(); say.textContent = w.of(page, pages); change?.(page); };
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b === back) go(page - 1); else if (b === on) go(page + 1); else if (b.dataset.page) go(+b.dataset.page); };
  draw(); return { go };
}
