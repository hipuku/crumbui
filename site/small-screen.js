// The first card for things that open over a page: Dialog, Drawer, Menu, Popover, Tooltip and Toast.
// The box is a small screen of its own, so the real component opens inside it. It's open on arrival, and again after a prop changes
import { reduce } from './calm.js';
const root = document.documentElement;

/** @param {string} name @param {(kit: any, page: HTMLElement, win: Window) => void} draw puts the component in the page and opens it @param {number} height */
export function smallScreen(name, draw, height) {
  const f = document.createElement('iframe'); f.className = 'small-screen'; f.title = `${name} example`; f.src = '/screen.html'; f.style.height = height + 'px';
  let win, timer;
  // The same colours and speed as the page around it
  const same = () => { if (!f.isConnected) return seen.disconnect(); const r = win.document.documentElement; r.dataset.theme = root.dataset.theme; r.style.setProperty('--crumb-slow', root.style.getPropertyValue('--crumb-slow') || 1); if (root.dataset.calm && r.dataset.calm !== root.dataset.calm) { r.dataset.calm = root.dataset.calm; reduce(win, root.dataset.calm === 'true'); } }, seen = new MutationObserver(same);
  // Opens it without movement, and leaves the focus where it is
  f.show = () => {
    if (!win) return; const had = document.activeElement, proto = win.HTMLElement.prototype, focus = proto.focus; f.inert = true;
    proto.focus = () => {}; try { const page = win.document.getElementById('page'); draw(win.kit, page, win); win.fields(page); settle(win); } finally { proto.focus = focus; }
    // A dialog takes the focus by itself. If nothing had it, it goes to the page and off again
    if (document.activeElement !== had) { const to = had === document.body ? document.querySelector('main') : had; to.focus({ preventScroll: true }); if (to !== had) to.blur(); }
    clearTimeout(timer); timer = setTimeout(() => { f.inert = false; }, 200);
  };
  f.onload = async () => {
    const w = f.contentWindow; if (!w?.kit) return; const fonts = ['400', '500', '600'].map(n => w.document.fonts.load(n + ' 14px "Mona Sans"'));
    await Promise.race([Promise.allSettled(fonts), new Promise(r => setTimeout(r, 1000))]); if (!f.isConnected) return;
    win = w; same(); seen.observe(root, { attributes: true }); f.show();
  };
  return f;
}
/** Ends every movement at once, apart from the ones that never end */
export function settle(win) { for (const a of win.document.getAnimations()) if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish(); }

/** Puts a button where it and what it opens are in the middle together, on every side. It stays there when the box changes width */
export function together(win, button, panel, side = 'bottom', align = 'start') {
  const put = () => {
    if (!button.isConnected) return win.removeEventListener('resize', put);
    const closed = !panel.matches(':popover-open'); if (closed) panel.showPopover(); const w = panel.offsetWidth, h = panel.offsetHeight; if (closed) panel.hidePopover();
    const b = [button.offsetWidth, button.offsetHeight], p = [w, h], GAP = 4, beside = (side === 'left' || side === 'right') && b[0] + GAP + w + 16 <= win.innerWidth, main = beside ? 0 : 1, at = [0, 0];
    at[main] = side === 'left' && beside || side === 'top' ? -GAP - p[main] : b[main] + GAP; at[1 - main] = { start: 0, center: (b[1 - main] - p[1 - main]) / 2, end: b[1 - main] - p[1 - main] }[align];
    [['left', win.innerWidth], ['top', win.innerHeight]].forEach(([edge, room], i) => { const from = Math.min(0, at[i]), to = Math.max(b[i], at[i] + p[i]); button.style[edge] = Math.round((room - to + from) / 2 - from) + 'px'; });
  };
  put(); win.addEventListener('resize', put);
}
/** For things that go away by themselves. Runs once nobody is using the box */
export function whenLeft(win, run) {
  let t; const soon = ms => { clearTimeout(t); t = setTimeout(run, ms); }, html = win.document.documentElement;
  html.onpointerenter = () => clearTimeout(t); html.onpointerleave = e => soon(e.pointerType === 'mouse' ? 400 : 1500); win.onblur = () => soon(400);
}
