// Makes checkboxes work: errors, partly ticked, and Select all.
// A checkbox that isn't required and has no Select all works without this.
import { errors } from '../text-field/text-field-html.js';
import { boxes, syncAll, toggleAll } from './select-all.js';

const WORDS = { empty: 'Tick this to continue', none: 'Choose at least one' };
const first = i => i.form?.querySelector('input:invalid, select:invalid, textarea:invalid') === i;

/** One checkbox: .crumb-field.crumb-checkbox */
export function checkbox(field, { labels, onError } = {}) {
  const input = field.querySelector('.crumb-checkbox-input'), description = input.getAttribute('aria-describedby');
  const setError = errors(field, input, text => { const about = [description, text && field.querySelector('[data-kind="error"]').id].filter(Boolean).join(' '); if (about) input.setAttribute('aria-describedby', about); onError?.(text); });   // the description stays
  input.addEventListener('change', () => setError(''));
  input.addEventListener('invalid', e => { e.preventDefault(); setError({ ...WORDS, ...labels }.empty); if (first(input)) input.focus(); });
  input.form?.addEventListener('reset', () => setTimeout(() => setError('')));
  return { input, setError };
}

/** Several: .crumb-field.crumb-checkbox-group. `data-required` on it means at least one */
export function checkboxGroup(group, { labels, onError } = {}) {
  const all = group.querySelector('[data-all] .crumb-checkbox-input'), setError = errors(group, group, onError), say = { ...WORDS, ...labels };
  const lead = () => boxes(group).find(b => !b.disabled), form = group.closest('form');
  const check = () => { boxes(group).forEach(b => b.setCustomValidity('')); if (group.hasAttribute('data-required') && !boxes(group).some(b => b.checked)) lead()?.setCustomValidity(say.none); };
  const sync = () => { syncAll(group, all); check(); };
  group.addEventListener('change', e => { if (e.target === all) toggleAll(group, all); sync(); setError(''); });
  group.addEventListener('invalid', e => { e.preventDefault(); setError(e.target.validationMessage); if (first(e.target)) e.target.focus(); }, true);
  form?.addEventListener('reset', () => setTimeout(() => { sync(); setError(''); }));
  sync();
  return { all, setError, sync };
}
