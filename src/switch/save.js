// Saves a switch each time it changes. If that fails, puts the switch back.
// One save at a time. Pressed again while saving, it saves the newest position next.
const busy = new WeakSet();

/** @param {HTMLInputElement} input @param {(on: boolean) => unknown} save @param {() => void} failed */
export async function saveChange(input, save, failed) {
  if (busy.has(input)) return;
  busy.add(input);
  let saved = !input.checked;   // it has only just changed
  while (input.checked !== saved) {
    const on = input.checked;
    try { await save(on); saved = on; }
    catch { if (input.checked === on) { input.checked = saved; failed(); } }
  }
  busy.delete(input);
}
