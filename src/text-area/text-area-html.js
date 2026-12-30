// Makes a .crumb-text-area work: growing, the count, and errors. Errors follow the same rules as Text field.
import { textField } from '../text-field/text-field-html.js';
const WORDS = { left: n => `${n} left`, over: n => `${n} over`, tooLong: n => `Keep it to ${n} characters` };

export function textArea(field, { characterLimit, validate, onError, labels } = {}) {
  const say = { ...WORDS, ...labels }, box = field.querySelector('.crumb-field-box'), input = field.querySelector('.crumb-field-input');
  const size = v => [...v].length, sizes = CSS.supports('field-sizing', 'content');
  const api = textField(field, { onError, validate: v => (characterLimit && size(v) > characterLimit && say.tooLong(characterLimit)) || validate?.(v) });
  let height = box.offsetHeight, count, spoken, timer;

  // The text area takes its new height at once. The box around it moves there
  const grow = () => {
    const from = box.style.height ? box.offsetHeight : height; box.style.height = '';
    if (!sizes) { input.style.height = 'auto'; input.style.height = input.scrollHeight + 'px'; }
    height = box.offsetHeight; if (from === height) return;
    box.style.height = from + 'px'; box.offsetWidth; box.style.height = height + 'px';
    if (!box.getAnimations().some(a => a.transitionProperty === 'height')) box.style.height = '';
  };
  box.addEventListener('transitionend', e => { if (e.target === box && e.propertyName === 'height') box.style.height = ''; });
  input.addEventListener('focus', () => { if (!box.style.height) height = box.offsetHeight; });   // the window may have changed size
  if (!sizes) { let w = 0; new ResizeObserver(([e]) => { if (e.contentRect.width !== w) { w = e.contentRect.width; grow(); } }).observe(field); }

  if (characterLimit) {
    count = document.createElement('span'); count.className = 'crumb-text-area-count'; count.ariaHidden = 'true'; field.querySelector('.crumb-field-label').append(count);
    spoken = document.createElement('span'); spoken.className = 'crumb-text-area-say'; spoken.setAttribute('role', 'status'); field.append(spoken);
  }
  // Shows for the last fifth of the characterLimit. Screen readers hear it once typing pauses
  const tally = quiet => {
    if (!characterLimit) return; const n = characterLimit - size(input.value), near = n <= characterLimit / 5, text = n < 0 ? say.over(-n) : say.left(n);
    if (near) count.textContent = text; count.toggleAttribute('data-show', near); count.toggleAttribute('data-over', n < 0);
    clearTimeout(timer); if (!quiet) timer = setTimeout(() => { spoken.textContent = near ? text : ''; }, 1000);
  };
  const refresh = quiet => { grow(); tally(quiet === true); };
  input.addEventListener('input', () => refresh());
  input.form?.addEventListener('reset', () => setTimeout(() => { api.setError(''); refresh(true); }));
  refresh(true); box.style.height = '';
  return { ...api, refresh };   // call refresh after setting the value yourself
}
