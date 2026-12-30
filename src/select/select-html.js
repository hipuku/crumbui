// Makes a .crumb-select open our list instead of the browser's.
// The <select> inside keeps the value, so forms and your own code use it as usual.
import { textField } from '../text-field/text-field-html.js';
import { selectList } from './select-list.js';

/** Makes a whole .crumb-select work: the list, and errors. */
export function select(field, options) {
  const api = textField(field, options), input = api.input;
  let list = field.querySelector('.crumb-list'); if (!list) { list = document.createElement('div'); list.className = 'crumb-list'; field.append(list); }
  list.setAttribute('popover', 'manual'); list.setAttribute('role', 'listbox'); list.tabIndex = -1;
  // Left empty: the placeholder in the field already says what to do, so the error says what's wrong
  input.addEventListener('invalid', () => { if (!input.value) api.setError(options?.labels?.empty ?? 'Nothing chosen yet'); });
  input.form?.addEventListener('reset', () => setTimeout(() => api.setError('')));
  return { ...api, remove: selectList(input, list) };
}
