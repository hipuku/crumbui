// Saves a switch when it changes, and shows the error if that fails.
// Turning it on and off works without this.
import { errors } from '../text-field/text-field-html.js';
import { saveChange } from './save.js';

const WORDS = { error: 'Couldn’t save it. Try again' };

/** One switch: .crumb-switch. `action(on)` can return a promise. If it fails, the switch goes back */
export function switchField(field, { action, labels, onError } = {}) {
  const input = field.querySelector('.crumb-checkbox-input'), description = input.getAttribute('aria-describedby');
  const setError = errors(field, input, text => { const about = [description, text && field.querySelector('[data-kind="error"]').id].filter(Boolean).join(' '); if (about) input.setAttribute('aria-describedby', about); onError?.(text); });   // the description stays
  input.addEventListener('change', () => { setError(''); if (action) saveChange(input, action, () => setError({ ...WORDS, ...labels }.error)); });
  return { input, setError };
}
