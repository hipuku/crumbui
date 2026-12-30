// Makes a slider work: the handle follows, and the value shows beside the label.
import { follow } from './follow.js';
import { words } from './words.js';

/** One slider: .crumb-field.crumb-slider. data-prefix and data-suffix go around the number. `format` changes the number itself, such as 90 to "1 h 30 min" */
export function slider(field, { format } = {}) {
  const input = field.querySelector('.crumb-slider-input'), shown = field.querySelector('.crumb-slider-value'), { sync } = follow(input, field.querySelector('.crumb-slider-box'));
  const write = () => { const { prefix, suffix } = field.dataset, t = words(input.valueAsNumber, { prefix, suffix, format, min: input.min, step: input.step }); if (shown) shown.textContent = t; input.setAttribute('aria-valuetext', t); };
  input.addEventListener('input', write); input.form?.addEventListener('reset', () => setTimeout(write)); write();
  return { input, set: value => { input.value = value; sync(); write(); } };
}
