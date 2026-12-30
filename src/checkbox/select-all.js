// The Select all row of a group. Checkbox uses it, in React and in plain HTML.
const ROW = '.crumb-checkbox:not([data-all]) .crumb-checkbox-input';
/** The group's checkboxes, without Select all. @param {HTMLElement} group @returns {HTMLInputElement[]} */
export const boxes = group => [...group.querySelectorAll(ROW)];
/** Ticked if all of them are, partly ticked if some are. @param {HTMLElement} group @param {HTMLInputElement | null | undefined} all */
export function syncAll(group, all) {
  if (!all) return; const b = boxes(group), n = b.filter(x => x.checked).length;
  all.checked = !!n && n === b.length; all.indeterminate = !!n && n < b.length;
}
/** Ticks every checkbox that isn't disabled, one after another. If they're all ticked, clears them.
 *  @param {HTMLElement} group @param {HTMLInputElement} all */
export function toggleAll(group, all) {
  const free = boxes(group).filter(b => !b.disabled), on = free.some(b => !b.checked), change = free.filter(b => b.checked !== on);
  change.forEach((b, i) => { const s = b.closest('.crumb-checkbox').style; s.setProperty('--wait', `calc(var(--crumb-time-quick) / 4 * ${Math.min(i + 1, 8)})`); b.click(); });   // click() tells the form and your code
  syncAll(group, all);
  // The wait is only for this change, not for the next press
  Promise.allSettled(group.getAnimations({ subtree: true }).map(a => a.finished)).then(() => change.forEach(b => b.closest('.crumb-checkbox').style.removeProperty('--wait')));
}
