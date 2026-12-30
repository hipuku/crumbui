// Turns a .crumb-combobox into a field you type in to find an option.
// It starts as a normal <select>, which keeps the value. Without this script, that select is what people use.
import { textField } from '../text-field/text-field-html.js';
import { comboList } from './combo-list.js';

let count = 0;
/** Makes a whole .crumb-combobox work: finding, the list, and errors. */
export function combobox(field, { labels, onError } = {}) {
  const select = field.querySelector('select'), box = select.parentElement, id = select.id || 'crumb-combobox-' + count++;
  const input = document.createElement('input'), list = document.createElement('div'), status = document.createElement('span');
  const o = { id, type: 'text', class: 'crumb-field-input', role: 'combobox', placeholder: [...select.options].find(o => !o.value && o.hidden)?.label ?? '', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id + '-list' };
  for (const k in o) input.setAttribute(k, o[k]);
  for (const a of ['aria-describedby', 'aria-invalid', 'aria-label', 'form']) if (select.hasAttribute(a)) input.setAttribute(a, select.getAttribute(a));
  input.required = select.required; input.disabled = select.disabled; select.required = false;
  select.id = id + '-value'; select.hidden = true; select.classList.remove('crumb-field-input'); box.prepend(input);
  list.className = 'crumb-list'; list.id = id + '-list'; list.setAttribute('popover', 'manual'); list.setAttribute('role', 'listbox'); list.tabIndex = -1;
  status.className = 'crumb-combobox-status'; status.setAttribute('role', 'status'); field.append(list, status);

  let api; const it = comboList(select, input, list, { labels, status, onType: () => api.setError(''), onSettle: p => api.setError(p) });
  api = textField(field, { validate: () => it.problem(), onError });
  input.addEventListener('input', () => api.setError(''));   // the list shows what's possible, so no error while typing
  input.addEventListener('invalid', () => { if (!input.value.trim()) api.setError(labels?.empty ?? 'Nothing chosen yet'); });
  input.form?.addEventListener('reset', () => setTimeout(() => api.setError('')));
  const seen = new MutationObserver(() => { input.disabled = select.disabled; it.sync(false); }); seen.observe(select, { attributes: true, attributeFilter: ['disabled'], childList: true });
  return { ...api, select, sync: it.sync, remove: () => { seen.disconnect(); it.remove(); } };
}
