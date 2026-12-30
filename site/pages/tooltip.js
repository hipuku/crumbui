import { keycap, el, I, svg, chip, tab, propControls, given, attr, quote, safe, fourWays, imports, sheets, tag, rest, press, button, KEYS, similarTiles, behaviourTiles, pageOf } from '../site.js';
import { smallScreen, together, whenLeft } from '../small-screen.js';
import { P } from './popover.js';
import { shortcutKeys } from '../../src/select/select-list.js';

const LINK = svg('<path d="M6.500 9.500 9.500 6.500M7 4.500l1.200-1.200a3.200 3.200 0 0 1 4.500 4.500L11.500 9M9 11.500l-1.200 1.200a3.200 3.200 0 0 1-4.500-4.500L4.500 7"/>'), DOWN = svg('<path d="M8 2.500v8M4.500 7 8 10.500 11.500 7M3 13.500h10"/>'), BIN = svg('<path d="M3 4.500h10M6 4.500V3h4v1.500M4.500 4.500l.5 9h6l.5-9"/>');
const inside = (text, keys) => `<span class="crumb-tooltip-text">${text}</span>${keys ? `<span class="crumb-tooltip-keys" aria-hidden="true">${keys}</span>` : ''}`;
/** A tooltip held open, for examples */
export const TT = (text, keys) => `<div class="crumb-tooltip" data-open>${inside(text, keys)}</div>`;
const TOOLS = [['Edit', I.edit], ['Copy link', LINK], ['Download original', DOWN], ['Delete', BIN]];

export default function () {
  const TEXT = 'Copy link';
  // The example at the top. It starts on the defaults
  const set = { content: TEXT, shortcut: '', side: 'top', align: 'center' }; let live;
  const stage = smallScreen('Tooltip', ({ tooltip }, page, win) => {
    live?.stop(); page.innerHTML = `${button(TEXT, { icon: LINK })}<div class="crumb-tooltip" popover="manual" data-side="${set.side}" data-align="${set.align}">${inside(safe(set.content.trim()) || TEXT, safe(set.shortcut.trim()))}</div>`;
    const [b, tip] = page.children; live = tooltip(b, tip); together(win, b, tip, set.side, set.align);
    // The same as pointing at the button, without the wait. It goes when the pointer does, so it comes back once nobody is using the box
    const point = () => { tip.style.setProperty('--crumb-slow', .001); b.dispatchEvent(new win.PointerEvent('pointerenter', { pointerType: 'mouse' })); tip.style.removeProperty('--crumb-slow'); };
    point(); whenLeft(win, point);
  }, 216);
  const controls = propControls(set, () => { stage.show(); add.draw(); }, [['content', null, TEXT], ['shortcut', null, null, 'Mod+C'], ['side', ['top', 'bottom', 'left', 'right']], ['align', ['start', 'center', 'end']]], { shortcut: 'Mod means ⌘ or Ctrl' });
  const react = () => imports('Button', 'Tooltip') + 'import { LinkIcon } from "your-icons"\n\n' + tag('Tooltip', [given(set, 'content') || attr('content', TEXT), given(set, 'shortcut'), set.side !== 'top' && `side="${set.side}"`, set.align !== 'center' && `align="${set.align}"`], '  <Button aria-label="Copy link" iconBefore={<LinkIcon />} />');
  const html = () => sheets('button', 'tooltip') + `<button type="button" class="crumb-button" data-icon-only aria-label="Copy link" id="copy">\n  <span class="crumb-button-label"><!-- a 16 by 16 icon --></span>\n</button>\n<div class="crumb-tooltip" id="tip" popover="manual"${set.side === 'top' ? '' : ` data-side="${set.side}"`}${set.align === 'center' ? '' : ` data-align="${set.align}"`}>\n  <span class="crumb-tooltip-text">${quote(set.content.trim() || TEXT)}</span>\n${set.shortcut.trim() ? `  <span class="crumb-tooltip-keys" aria-hidden="true">${quote(set.shortcut.trim())}</span>\n` : ''}</div>\n\n<script type="module">\n  import { tooltip } from "../../src/tooltip/tip.js"\n  tooltip(document.querySelector("#copy"), document.querySelector("#tip"))\n</script>`;
  const add = fourWays('tooltip', react, html, 'Needs tip.js and select-list.js, which places it on the page.', 'Includes the usage rules, such as what never goes in a tooltip.');

  const icon = (n = TEXT, i = LINK, o) => button(n, { icon: i, ...o }), flat = (tip, b) => `<div class="held">${tip.replace('class="crumb-tooltip"', 'class="crumb-tooltip" style="--from:1"')}${b}</div>`;
  // Usage: this kit's own misuses
  const usage = [
    [flat(TT('Download original'), icon('Download original', DOWN)), 'Words', `Use the same words as the Button’s ${chip('aria-label')}. Screen readers then read them once.`, 'Don’t put one on a Button that already has words. It says them twice.'],
    [flat(TT('Copy a link that anyone in the studio can open'), icon()), 'Length', 'Keep it to a few words. It wraps at 240 wide.', 'Don’t write more than one sentence, or add a link. Use Popover.'],
    [flat(TT(TEXT, shortcutKeys('Mod+C')), icon()), 'Shortcuts', `Write the keys in words, such as ${chip('Mod+C')}. It shows ⌘C on a Mac and Ctrl+C elsewhere.`, `Don’t type them into ${chip('content')}. Tooltip doesn’t listen for the keys either.`],
    [flat(TT('Copy link'), `<div class="tip-tools">${TOOLS.slice(0, 3).map(([n, i]) => icon(n, i, { variant: 'ghost', look: n === 'Copy link' ? 'hover' : '' })).join('')}</div>`), 'Several buttons', 'Put a Tooltip around each Button in a row.', 'Don’t put one around the whole row. It takes one Button or Link.'],
    [`<div class="mock say"><p class="quiet-word">Deleting this file can’t be undone.</p>${button('Delete', { variant: 'danger' })}</div>`, 'Touch', 'Put anything people need to know on the page.', 'Don’t count on the tooltip. It never shows on a touch screen.'],
    [`<div class="mock say"><p class="quiet-word">Add the client’s address first.</p>${button('Send invoice', { variant: 'primary', extra: 'disabled' })}</div>`, 'Disabled buttons', 'Write the reason on the page.', 'Don’t put it in a Tooltip. A keyboard can’t reach a disabled Button.'],
  ];
  const similar = similarTiles('Tooltip', [
    [flat(TT(TEXT), icon()), 'Tooltip', '', 'A few words that name an icon button. Nothing inside can be pressed'],
    [P({ title: 'Shared with 3 people', description: 'Mia, Tom and Ana can open this file.' }), 'Popover', '', 'More than a few words, or something to press'],
    [`<div class="set">${button(LINK + TEXT)}</div>`, 'Button', '', 'The icon isn’t widely known, or there’s room for words'],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const one = (tip, b = icon()) => { const d = el('div', '', flat(tip, b)).firstChild; d.tip = d.firstChild; d.btn = d.lastChild; d.show = yes => d.tip.toggleAttribute('data-open', yes); return d; }, look = (n, v) => v ? n.dataset.look = v : delete n.dataset.look;
  const place = (d, i) => { d.tips.forEach((t, n) => { t.toggleAttribute('data-open', n === i); t.style.cssText = `position:absolute;bottom:calc(100% + 4px);left:${22 + n * 40}px;margin-left:${-t.offsetWidth / 2}px`; }); d.btns.forEach((b, n) => look(b, n === i && 'hover')); };
  const row = el('div', 'tip-tools', TOOLS.map(([n, i]) => icon(n, i, { variant: 'ghost' })).join('') + TOOLS.map(([n]) => `<div class="crumb-tooltip" data-jump>${inside(n)}</div>`).join('')); row.tips = [...row.querySelectorAll('.crumb-tooltip')]; row.btns = [...row.querySelectorAll('.crumb-button')];
  const travel = async d => {
    const css = getComputedStyle(d), o = { duration: 180 * (parseFloat(css.getPropertyValue('--crumb-slow')) || 1), easing: 'cubic-bezier(.2,.8,.2,1)' };
    for (const i of [0, 1, 2, 1]) {
      const was = d.tips.find(t => t.hasAttribute('data-open')).getBoundingClientRect(); place(d, i); const t = d.tips[i], me = t.getBoundingClientRect();
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { t.animate([{ translate: `${was.left + was.width / 2 - me.left - me.width / 2}px 0` }, { translate: '0 0' }], o); t.animate([{ inset: `0 ${(me.width - was.width) / 2}px` }, { inset: '0' }], { ...o, pseudoElement: '::before' }); t.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], o); }
      await rest(650);
    }
  };
  const pointed = one(TT(TEXT)), tabbed = one(TT(TEXT)), pressed = one(TT(TEXT)); look(pointed.btn, 'hover'); look(tabbed.btn, 'focus'); keycap(tabbed, tab); pressed.show(false); look(pressed.btn, 'hover');
  const behaviour = behaviourTiles([
    ['Hovering', 'Shows after 500 ms.', pointed, async d => { d.show(false); look(d.btn); await rest(700); look(d.btn, 'hover'); await rest(500); d.show(true); await rest(500); }],
    ['Moving to the next button', 'The next tooltip shows with no delay, and slides across.', row, travel],
    ['Keyboard focus', 'Shows with no delay.', tabbed, async d => { d.lift(); d.show(false); look(d.btn); await rest(900); await d.type(() => { look(d.btn, 'focus'); d.show(true); }); await rest(500); }],
    ['Pressing the button', 'The tooltip hides until the pointer leaves and returns. Escape also hides it.', pressed, async d => { d.show(true); await rest(1000); d.show(false); await press(d.btn); look(d.btn, 'hover'); await rest(400); }],
  ]);
  // The row is measured, so it waits until the page is showing
  requestAnimationFrame(() => place(row, 1));

  return pageOf({
    top: { title: 'Tooltip', lead: 'A few words that name a button, shown when someone points at it.', md: 'tooltip.md', stage, controls },
    add, usage,
    similar: ['Choose by how much there is to say.', similar],
    behaviour,
    access: [
      [tab, 'Shows the tooltip on focus, and hides it on blur'], [KEYS.escape, 'Hides the tooltip'],
      ['Screen readers', 'Read the button’s label, then the tooltip if it’s different. They skip the shortcut'], ['Hover', 'The pointer can move onto the tooltip without hiding it'],
      ['Touch', 'Not shown. Screen readers still read the label'], ['Reduced motion', 'The tooltip fades in without moving'],
    ],
    props: [
      ['content', 'string', 'Required', 'Text, in a few words'],
      ['shortcut', 'string', null, 'Keys in words, such as Mod+C. Shows ⌘C on a Mac and Ctrl+C elsewhere. Doesn’t listen for the keys'],
      ['side', '"top" | "bottom" | "left" | "right"', '"top"', 'Preferred side. If there’s no room, it opens on the opposite side automatically'],
      ['align', '"start" | "center" | "end"', '"center"', 'Alignment with the button'],
      ['children', 'Button, Link', 'Required', 'Element it describes'],
    ],
  });
}
