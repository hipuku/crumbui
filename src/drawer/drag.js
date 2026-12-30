// Lets a drawer at the bottom be dragged away, by its handle or its title.
/** @param {HTMLDialogElement} drawer @param {() => void} close @returns {() => void} stops it */
export function drag(drawer, close) {
  const stop = new AbortController(), on = (e, f) => drawer.addEventListener(e, f, { signal: stop.signal });
  let from = 0, at = 0, last = 0, speed = 0, id = -1;
  on('pointerdown', e => {
    const n = /** @type {HTMLElement} */ (e.target); if (drawer.dataset.side !== 'bottom' || e.button || !n.closest('.crumb-drawer-handle, .crumb-dialog-head') || n.closest('button, a, input')) return;
    id = e.pointerId; from = e.clientY; at = speed = 0; last = e.timeStamp;
  });
  on('pointermove', e => {
    if (e.pointerId !== id) return; const y = e.clientY - from; if (!drawer.hasAttribute('data-drag')) { if (Math.abs(y) < 4) return; drawer.setPointerCapture(id); drawer.setAttribute('data-drag', ''); }
    const now = y > 0 ? y : -Math.sqrt(-y); speed = (now - at) / Math.max(1, e.timeStamp - last); at = now; last = e.timeStamp;   // upwards, it gives a little and no more
    drawer.style.setProperty('--pull', at + 'px');
  });
  const end = e => {
    if (e.pointerId !== id) return; id = -1; if (!drawer.hasAttribute('data-drag')) return; drawer.removeAttribute('data-drag');
    // Let go past a third of the way, or flicked down
    const go = e.type === 'pointerup' && (at > drawer.offsetHeight / 3 || (speed > .5 && at > 16)); if (go) close(); drawer.style.setProperty('--pull', '0px');
  };
  on('pointerup', end); on('pointercancel', end);
  return () => stop.abort();
}
