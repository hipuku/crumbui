// Draws the handle where the browser's own slider is.
// Dragging follows the pointer exactly. Pressing the track, the keyboard and your code make it glide.

/** The place of the handle, from 0 to 1 */
export const placeOf = (value, min, max) => max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
const num = (text, otherwise) => text === '' ? otherwise : +text;

/** @param {HTMLInputElement} input @param {HTMLElement} box */
export function follow(input, box) {
  const range = () => [num(input.min, 0), num(input.max, 100)], place = () => placeOf(input.valueAsNumber, ...range());
  // With 20 steps or fewer, the gaps are wide enough to see it jump, so it glides between them
  const coarse = () => { const [a, b] = range(); return input.step !== 'any' && (b - a) / num(input.step, 1) <= 20; };
  let target = place(), drawn = target, left = 0, began = 0, time = 0, frame = 0, held = false, far = false;
  const draw = () => box.style.setProperty('--at', String(drawn));
  // Each frame closes part of the gap to the real place, wherever that is by now. So it never goes past it
  const tick = now => {
    const p = Math.min(1, Math.max(0, (now - began) / time));
    const rest = (1 - p) ** 3; drawn = target + (drawn - target) * (left ? rest / left : 0); left = rest; draw();
    frame = p < 1 ? requestAnimationFrame(tick) : 0;
  };
  const move = glide => {
    const next = place(); if (next === target) return;
    target = next;
    if (glide) {
      time = parseFloat(getComputedStyle(box).transitionDuration) * 1000;
      if (time) { left = 1; began = performance.now(); frame ||= requestAnimationFrame(tick); return; }
    }
    if (!frame) { drawn = target; draw(); }
  };
  const down = e => {
    const r = input.getBoundingClientRect(), handle = box.querySelector('.crumb-slider-handle').getBoundingClientRect().height, rtl = getComputedStyle(input).direction === 'rtl';
    const middle = handle / 2 + (rtl ? 1 - target : target) * (r.width - handle);
    held = true; far = Math.abs(e.clientX - r.left - middle) > handle / 2;
  };
  const up = () => { held = false; }, changed = () => { move(!held || far || coarse()); far = false; }, reset = () => setTimeout(() => move(true));
  const on = [[input, 'pointerdown', down], [window, 'pointerup', up], [window, 'pointercancel', up], [input, 'input', changed], [input.form, 'reset', reset]];
  on.forEach(([n, type, f]) => n?.addEventListener(type, f)); draw();
  return { sync: () => move(true), stop: () => { cancelAnimationFrame(frame); on.forEach(([n, type, f]) => n?.removeEventListener(type, f)); } };
}
