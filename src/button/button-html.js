// Runs an action from a button and shows how it's going.
// Every wait follows --crumb-slow, so the timers and the movement always match.
// Quick actions (under 150ms) skip the spinner. If it shows, it stays 500ms, so it never flickers.
const wait = ms => new Promise(r => setTimeout(r, ms));
const STATUS = '<span class="crumb-button-status" aria-hidden="true"><svg viewBox="0 0 16 16"><circle class="crumb-button-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-button-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-button-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg></span>';

// Tells screen readers. One place for the whole page, made the first time it's needed
let spoken;
const tell = text => { if (!spoken?.isConnected) { spoken = document.createElement('span'); spoken.className = 'crumb-button-note'; spoken.setAttribute('role', 'status'); document.body.append(spoken); } spoken.textContent = text; };

export async function runButton(button, action, { loading = 'Loading', success = 'Done', say = tell } = {}) {
  if (button.getAttribute('aria-disabled') === 'true') return;           // already busy
  if (!button.querySelector('.crumb-button-status')) { button.insertAdjacentHTML('beforeend', STATUS); button.offsetWidth; }
  const slow = parseFloat(getComputedStyle(button).getPropertyValue('--crumb-slow')) || 1;
  button.setAttribute('aria-disabled', 'true');                           // not `disabled`: that would lose keyboard focus
  let shownAt = 0;
  const timer = setTimeout(() => { button.dataset.state = 'loading'; shownAt = performance.now(); say(loading); }, 150);
  try {
    const result = await action();
    if (shownAt) await wait(500 * slow - (performance.now() - shownAt));
    clearTimeout(timer);
    button.dataset.state = 'done'; say(success);
    await wait(1200 * slow);
    return result;
  } catch (error) {
    if (shownAt) await wait(500 * slow - (performance.now() - shownAt));
    throw error;                                                          // the page says what went wrong
  } finally {
    clearTimeout(timer);
    delete button.dataset.state; button.removeAttribute('aria-disabled');
  }
}
