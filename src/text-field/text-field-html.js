// Makes a .crumb-field work: clear, show password, and errors.
// Errors show on leaving the field and clear as soon as the entry is valid.
// An empty field shows no error until the form is submitted.
const SPIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg><span class="crumb-spinner-label"></span>';
const WORDS = { show: 'Show password', hide: 'Hide password', loading: 'Checking', success: 'Looks good' };

/** Swaps the description for an error, and back. `target` is what the error describes. Text field, Text area, Select, Combobox, Checkbox and Switch use it. */
export function errors(field, target, onError = () => {}) {
  const description = field.querySelector(':scope > [data-kind="description"]'), error = field.querySelector(':scope > [data-kind="error"]'), group = field.querySelector(':scope > .crumb-group-description');   // a group's own description stays
  // '' removes the error. The text stays until the transition ends
  return text => {
    if (text && text === error.textContent && error.hasAttribute('data-show')) return;
    if (text) error.innerHTML = '<span><span></span></span>', error.querySelector('span span').textContent = text;
    else if (error.hasAttribute('data-show')) error.addEventListener('transitionend', () => { if (!error.hasAttribute('data-show')) error.textContent = ''; }, { once: true });
    error.offsetWidth;
    error.toggleAttribute('data-show', !!text); field.toggleAttribute('data-error', !!text); description?.toggleAttribute('data-show', !text);
    if (target.matches('input, select, textarea')) text ? target.setAttribute('aria-invalid', 'true') : target.removeAttribute('aria-invalid');
    const about = [group, text ? error : description].filter(Boolean).map(n => n.id).join(' '); about ? target.setAttribute('aria-describedby', about) : target.removeAttribute('aria-describedby');
    onError(text);
  };
}

export function textField(field, { validate, validateAsync, onError = () => {}, labels } = {}) {
  const say = { ...WORDS, ...labels }, input = field.querySelector('.crumb-field-input'), box = field.querySelector('.crumb-field-box');
  let turn = 0, wasEmpty = false, asked = {};   // asked: the last thing the server was asked, and what it said

  const show = errors(field, input, onError);
  // Never a tick beside an error
  const setError = text => { if (text && box.querySelector('.crumb-spinner[data-state="done"]')) put(''); show(text); if (!text && held) put(held); };
  // 'loading', 'success' or ''. One you set yourself stays until you change it
  let held = ''; const setStatus = status => { held = status; put(status); };
  const put = status => {
    let s = box.querySelector('.crumb-spinner'); if (!status || (status === 'success' && field.hasAttribute('data-error'))) return s?.remove();
    if (!s) { s = document.createElement('span'); s.className = 'crumb-spinner'; s.setAttribute('role', 'status'); s.dataset.hideLabel = ''; s.innerHTML = SPIN; box.insertBefore(s, box.querySelector('.crumb-field-button')); s.offsetWidth; }
    status === 'success' ? s.dataset.state = 'done' : delete s.dataset.state; s.lastChild.textContent = say[status];
  };
  // Your own check first, then the browser's, which is already translated
  const wrong = () => { input.setCustomValidity((input.value && (validate?.(input.value) || (asked.value === input.value && asked.bad))) || ''); return input.validationMessage; };

  input.addEventListener('input', () => { turn++; put(held); const w = wrong(); if (field.hasAttribute('data-error') && (input.value || !w)) setError(wasEmpty ? '' : w); wasEmpty = false; });   // after an empty submit, no error until they leave
  input.addEventListener('blur', async () => {
    if (!input.value) return; const w = wrong(); if (w) return setError(w);
    if (!validateAsync || held || asked.value === input.value || box.querySelector('.crumb-spinner')) return;
    const mine = ++turn; put('loading');
    let bad; try { bad = await validateAsync(input.value); } catch { if (mine === turn) put(''); return; }   // the check itself failed, such as offline: say nothing, and ask again next time
    if (mine !== turn) return;   // they've typed since
    asked = { value: input.value, bad };
    if (bad) { put(''); setError(wrong()); } else put('success');
  });
  // The form was sent: show our error instead of the browser's, and focus the first one
  input.addEventListener('invalid', e => { e.preventDefault(); wasEmpty = !input.value; setError(input.validationMessage); if (input.form?.querySelector('input:invalid, select:invalid, textarea:invalid') === input) input.focus(); });

  const fill = v => { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); };
  field.querySelector('.crumb-field-clear')?.addEventListener('click', () => { fill(''); input.focus(); });
  if (input.type === 'search') input.addEventListener('keydown', e => { if (e.key === 'Escape' && input.value) { e.preventDefault(); e.stopPropagation(); fill(''); } });
  field.querySelector('.crumb-field-show')?.addEventListener('click', e => { const b = e.currentTarget, on = b.toggleAttribute('data-on'); input.type = on ? 'text' : 'password'; b.setAttribute('aria-label', on ? say.hide : say.show); });
  box.addEventListener('mousedown', e => { if (e.target !== input && !e.target.closest('button')) { e.preventDefault(); input.focus(); } });
  return { input, setError, setStatus };
}
