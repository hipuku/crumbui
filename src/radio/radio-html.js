// Shows the error under a group of radios. Choosing works without this.
import { errors } from '../text-field/text-field-html.js';

/** .crumb-field.crumb-checkbox-group.crumb-radio-group. Put `required` on the radios if one has to be chosen */
export function radioGroup(group, { labels, onError } = {}) {
  const setError = errors(group, group, onError), say = { none: 'Choose one', ...labels }, form = group.closest('form');
  group.addEventListener('change', () => setError(''));
  // The form was sent: show our error instead of the browser's, and focus the first one
  group.addEventListener('invalid', e => { e.preventDefault(); setError(say.none); if (form?.querySelector('input:invalid, select:invalid, textarea:invalid') === e.target) e.target.focus(); }, true);
  form?.addEventListener('reset', () => setTimeout(() => setError('')));
  return { setError };
}
