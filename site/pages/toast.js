import { el, I, chip, propParts, fourWays, imports, sheets, rest, press, button, key, KEYS, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { smallScreen, settle, whenLeft } from '../small-screen.js';
import { CO } from './callout.js';
import { ICONS } from '../../src/callout/icons.js';
import { D, DELETE, over } from './dialog.js';

const SPIN = done => `<span class="crumb-spinner"${done ? ' data-state="done"' : ''}><svg viewBox="0 0 16 16" aria-hidden="true"><circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/><circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/><path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/></svg></span>`;
/** A toast held still, for examples */
export const TO = ({ title, description, action, bad, spin }) => `<div class="crumb-toast"${bad ? ' data-variant="error"' : ''}>${spin ? SPIN(spin === 'done') : ''}<div class="crumb-toast-words">${bad ? `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS.error}"/></svg>` : ''}<div class="crumb-toast-title">${title}</div>${description ? `<div class="crumb-toast-text">${description}</div>` : ''}</div>${action || bad ? `<div class="crumb-toast-end">${action ? button(action, { size: 'small' }) : ''}${bad ? button('Close', { variant: 'ghost', size: 'small', icon: I.cross }) : ''}</div>` : ''}</div>`;

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, slowed = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--crumb-slow')) || 1, ease = () => getComputedStyle(document.documentElement).getPropertyValue('--crumb-ease-out').trim();

export default function () {
  const WORKED = 'File deleted', FAILED = 'Couldn’t delete the file';
  // The example at the top. It starts on the defaults
  const set = { title: WORKED, description: '', variant: 'neutral', action: false, duration: '' }, all = { position: 'bottom' }; let resting = false;
  const t = k => set[k].trim(), bad = () => set.variant === 'error', first = () => bad() ? FAILED : WORKED, label = () => bad() ? 'Try again' : 'Undo';
  // Milliseconds. 0 keeps it open
  const time = () => { const n = parseFloat(set.duration); return n >= 0 ? n : undefined; };
  const run = toast => toast(t('title') || first(), { description: t('description') || undefined, action: set.action ? { label: label(), onClick() {} } : undefined, variant: set.variant, duration: time() });
  const stage = smallScreen('Toast', ({ toast }, page, win) => {
    const region = () => win.document.querySelector('.crumb-toasts'), hold = yes => { resting = yes; region()?.dispatchEvent(new win.PointerEvent(yes ? 'pointerover' : 'pointerout', { pointerType: 'mouse', bubbles: true })); };
    const clear = () => { toast.closeAll(); settle(win); };
    // At rest there's one toast, and its time doesn't run
    const rest = () => { clear(); run(toast); hold(true); };
    page.innerHTML = button('Show toast').replace('crumb-button"', 'crumb-button middle"'); toast.settings(all); rest();
    page.querySelector('.crumb-button').onclick = () => { if (resting) { clear(); hold(false); } run(toast); };
    // It goes away by itself, so it comes back once nobody is using the box
    whenLeft(win, () => { if (resting) return; if (region()?.querySelector('.crumb-toast')) hold(true); else rest(); });
    win.document.onvisibilitychange = () => { if (!win.document.hidden && resting) setTimeout(() => hold(true)); };
  }, 288);
  const controls = propParts([
    { name: 'toast', set, list: [['title', null, first], ['description', null, null, 'You can undo this'], ['variant', ['neutral', 'error']], ['action'], ['duration', Number, null, '8000']], hints: { duration: '0 keeps it open' }, units: { duration: 'ms' } },
    { name: 'toast.settings', note: 'For all toasts', set: all, list: [['position', ['bottom', 'bottom-end', 'top', 'top-end']]] },
  ], k => {
    // The title follows the variant, unless someone has changed it
    if (k === 'variant' && [WORKED, FAILED].includes(set.title)) controls.put('title', first());
    stage.show(); add.draw();
  });
  const str = v => JSON.stringify(v);
  const call = () => {
    const o = [t('description') && `description: ${str(t('description'))},`, bad() && 'variant: "error",', set.action && `action: { label: "${label()}", onClick: ${bad() ? 'deleteFile' : 'restore'} },`, time() !== undefined && `duration: ${time()},`].filter(Boolean);
    return `${all.position === 'bottom' ? '' : `// Once, when your app starts\ntoast.settings({ position: "${all.position}" })\n\n`}toast(${str(t('title') || first())}${o.length ? `, {\n${o.map(x => '  ' + x).join('\n')}\n}` : ''})\n\n// For a task that takes a while: loading, then success or error\ntoast.promise(upload(file), {\n  loading: "Uploading the logo",\n  success: "Logo uploaded",\n  error: "Couldn’t upload the logo",\n})`;
  };
  const react = () => imports('toast') + call();
  const html = () => sheets('button', 'spinner', 'toast') + `<script type="module">\n  import { toast } from "../../src/toast/toast.js"\n\n  ${call().replace(/\n(?=.)/g, '\n  ')}\n</script>`;
  const add = fourWays('toast', react, html, 'toast.js adds the toasts to the page.', 'Includes the usage rules, such as when to offer Undo.', 'Installs as a package. Call it from any client code. No provider component.');

  // Usage: this kit's own misuses
  const w = html => `<div class="fill-w">${html}</div>`;
  const usage = [
    [w(TO({ title: 'File deleted', action: 'Undo' })), 'Undo', `If it can be undone, do it, then offer Undo with ${chip('action')}.`, 'Don’t make it the only way to do something. It goes away after 10 seconds.'],
    [w(TO({ title: 'Couldn’t save it', description: 'Check your connection.', bad: true })), 'Error', `Set ${chip('variant')} to error. It’s red with an icon, and stays until it’s closed.`, `Don’t set a short ${chip('duration')}. Errors take longer to read.`],
    [w(TO({ title: 'Uploading the logo', spin: 'loading' })), 'Promise', `Pass the promise to ${chip('toast.promise')}. One toast follows it to the end.`, 'Don’t show one toast at the start and another at the end.'],
    [w(TO({ title: 'Invite sent' })), 'Words', 'Use a few words that say what happened.', 'Don’t put anything in it that people need later. Use Callout.'],
    [`<div class="toast-tile">${TO({ title: 'Link copied' })}${TO({ title: 'Invite sent' })}${TO({ title: 'File deleted' })}</div>`, 'Several', 'At most three show. When a fourth comes, the oldest goes.', 'Don’t show one for each file. Say “8 files uploaded” once.'],
    [over(`<div class="toast-tile at-top">${TO({ title: 'Link copied' })}</div>`).replace('screen"', 'screen" data-shut'), 'Position', `Call ${chip('toast.settings')} once, when your app starts.`, 'Don’t change it between toasts. The ones that are showing jump too.'],
  ];
  const similar = similarTiles('Toast', [
    [w(TO({ title: 'File deleted', action: 'Undo' })), 'Toast', '', 'Something just happened, and people can carry on'],
    [w(CO({ variant: 'warning', title: '2 files need your approval' })), 'Callout', '', 'Something people need to know while they’re here'],
    [D(DELETE), 'Dialog', '', 'It has to be answered before anything else'],
  ]);
  const N = o => () => el('div', 'fill-w', TO(o));
  const states = stateTiles(['one'], [
    ['Default', 'Closes after 5 seconds, or 10 with an action', [], N({ title: 'File deleted', action: 'Undo' }), 'one-col'],
    ['Loading', 'The task is running', ['toast.promise'], N({ title: 'Uploading the logo', spin: 'loading' }), 'one-col'],
    ['Success', 'The task worked', ['toast.promise'], N({ title: 'Logo uploaded', spin: 'done' }), 'one-col'],
    ['Error', 'Stays until closed', ['variant'], N({ title: 'Couldn’t save it', description: 'Check your connection.', bad: true }), 'one-col'],
  ]);

  // Behaviour. The real one shows at the edge of the window, so these are the same pieces with the same times, on a small page.
  // Each picture rests on its result. Play goes back to the start and runs it once
  const page = (...list) => { const d = el('div', '', over(`<div class="toast-tile at-end">${list.map(TO).join('')}</div>`)).firstChild; d.dataset.shut = ''; d.box = d.querySelector('.toast-tile'); return d; };
  const rise = n => n.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none' }], { duration: 320 * slowed(), easing: ease() }).finished;
  const go = (n, x = 0) => n.animate([{ opacity: x ? .7 : 1, transform: `translateX(${x}px)` }, { opacity: 0, transform: calm() ? 'none' : x ? `translateX(${x * 1.5}px)` : 'translateY(8px)' }], { duration: 180 * slowed(), easing: 'ease-in', fill: 'forwards' }).finished;
  const put = (d, o) => { d.box.append(el('div', '', TO(o)).firstChild); return d.box.lastChild; }, UP = { title: 'Uploading the logo', spin: 'loading' };
  // Follows a promise: the ring closes, or what went wrong takes its place
  const follow = end => async d => { d.box.innerHTML = ''; await rest(500); const n = put(d, UP); await rise(n); await rest(1500); if (end.spin) { n.querySelector('.crumb-spinner').dataset.state = 'done'; n.querySelector('.crumb-toast-title').textContent = end.title; } else { n.dataset.variant = 'error'; n.replaceChildren(...el('div', '', TO(end)).firstChild.children); } n.querySelector('.crumb-toast-words').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 * slowed() }); await rest(700); };
  const COPIED = { title: 'Link copied' }, DELETED = { title: 'File deleted', action: 'Undo' };
  const behaviour = behaviourTiles([
    ['Appearing', 'It rises from the edge of the window. The focus stays where it was.', page(DELETED), async d => { d.box.innerHTML = ''; await rest(700); await rise(put(d, DELETED)); await rest(300); }, 'mid-tall'],
    ['Closing automatically', 'After 5 seconds, or 10 with a button. Pointing at it, or moving the focus to it, stops the time. It’s shorter here.', page(), async d => { const n = put(d, COPIED); await rise(n); await rest(1600); await go(n); d.box.innerHTML = ''; await rest(200); }, 'mid-tall'],
    ['Stacking', 'Earlier toasts move to make room.', page(COPIED, DELETED), async d => { d.box.lastChild.remove(); const a = d.box.firstChild; await rest(800); const y = a.getBoundingClientRect().top, b = put(d, DELETED); if (!calm()) a.animate([{ translate: `0 ${y - a.getBoundingClientRect().top}px` }, { translate: '0 0' }], { duration: 320 * slowed(), easing: ease() }); await rise(b); await rest(300); }, 'mid-tall'],
    ['Finishing', `With ${chip('toast.promise')}, the ring closes, a tick shows and the message changes. It’s the same toast.`, page({ title: 'Logo uploaded', spin: 'done' }), follow({ title: 'Logo uploaded', spin: 'done' }), 'mid-tall'],
    ['Failing', 'It turns red and an icon takes the ring’s place. A close button shows, because it stays open.', page({ title: 'Couldn’t upload the logo', bad: true }), follow({ title: 'Couldn’t upload the logo', bad: true }), 'mid-tall'],
    ['Swiping it away', 'Sideways, in either direction. If it’s let go too early, it slides back.', page(), async d => { const n = put(d, COPIED); await rest(700); for (let i = 1; i <= 20; i++) { const x = 96 * (.5 - Math.cos(i / 20 * Math.PI) / 2); n.style.transform = `translateX(${x}px)`; n.style.opacity = 1 - x / 300; await rest(18); } await go(n, 96); d.box.innerHTML = ''; await rest(300); }, 'mid-tall'],
  ]);

  return pageOf({
    top: { title: 'Toast', lead: 'A short message that closes automatically.', md: 'toast.md', stage, controls },
    add, usage,
    similar: ['Choose by how long it matters.', similar],
    states: ['A chip names the option that sets the state.', states],
    behaviour,
    access: [
      [key('<path d="M4 12V4h8M4 8h6"/>', 'F6'), 'Goes to the newest toast, and back to where you were'], [KEYS.escape, 'Closes the toast that has the focus'],
      ['Screen readers', 'Read it out without moving the focus. If something failed, it’s read straight away'], ['Time', 'Stops while someone points at it, has the focus in it, or is on another page'],
      ['With a dialog open', 'It shows above the dialog, and can still be pressed and read out'], ['Touch', 'Swipe sideways to close it'], ['Reduced motion', 'It fades in and out without moving'],
    ],
    props: {
      toast: [
        ['title', 'string', 'Required', 'Message. The first argument'],
        ['description', 'string', null, 'Second line of text'],
        ['variant', '"neutral" | "error"', '"neutral"', 'Error makes it red with an icon, and announces it at once'],
        ['action', '{ label, onClick }', null, 'One Button. Pressing it also closes the toast'],
        ['duration', 'number', '5000', 'Time before it closes, in milliseconds. 0 keeps it open. Default with an action: 10000. Default for errors: 0'],
      ],
      'toast.promise': [
        ['loading', 'string', 'Required', 'Message while the task is running'],
        ['success', 'string | (value) => string', 'Required', 'Message if the task works. The promise resolves'],
        ['error', 'string | (error) => string', 'Required', 'Message if the task fails. The promise rejects'],
      ],
      'toast.settings': [
        ['position', '"bottom" | "bottom-end" | "top" | "top-end"', '"bottom"', 'Position in the window'],
        ['labels', '{ region, close }', 'English', 'Overrides the screen reader labels, for translation'],
      ],
    },
  });
}
