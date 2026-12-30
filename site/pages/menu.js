import { el, chip, tab, enter, space, svg, propParts, given, quote, safe, button as kitButton, fourWays, imports, sheets, rest, press, KEYS, keycap, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { smallScreen, together } from '../small-screen.js';
import { moveTo, shortcutKeys } from '../../src/select/select-list.js';
import { S } from './select.js';
import { P as open } from './popover.js';

const I = {
  rename: '<path d="m10.500 3 2.500 2.500L6 12.500l-3 .5.5-3z"/>',
  copy: '<rect x="5.500" y="5.500" width="8" height="8" rx="2"/><path d="M10.500 3.500v-.2A1.300 1.300 0 0 0 9.200 2H3.800A1.800 1.800 0 0 0 2 3.800v5.400c0 .7.6 1.300 1.300 1.300h.2"/>',
  move: '<path d="M2.500 11.500v-7A1.500 1.500 0 0 1 4 3h2.200l1.500 1.800H12a1.500 1.500 0 0 1 1.500 1.500v5.200A1.500 1.500 0 0 1 12 13H4a1.500 1.500 0 0 1-1.500-1.500z"/>',
  link: '<path d="M6.800 9.200a2.600 2.600 0 0 0 3.700 0l2-2a2.600 2.600 0 0 0-3.700-3.700l-.6.6M9.200 6.800a2.600 2.600 0 0 0-3.700 0l-2 2a2.600 2.600 0 0 0 3.700 3.700l.6-.6"/>',
  bin: '<path d="M3 4.500h10M6.500 4.500V3h3v1.500M4.500 4.500l.5 8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l.5-8"/>',
  open: '<path d="M6 3.500H4A1.500 1.500 0 0 0 2.500 5v7A1.500 1.500 0 0 0 4 13.500h7a1.500 1.500 0 0 0 1.500-1.500v-2M9 2.500h4.500V7M13.500 2.500l-6 6"/>',
  down: '<path d="M8 3v10M4.500 9.500 8 13l3.500-3.500"/>',
  up: '<path d="M8 13V3M4.500 6.500 8 3l3.500 3.500"/>',
};
const DOTS = '<g fill="currentColor" stroke="none"><circle cx="3.500" cy="8" r="1.250"/><circle cx="8" cy="8" r="1.250"/><circle cx="12.500" cy="8" r="1.250"/></g>', ARROW = '<svg class="crumb-menu-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.500 6.500 3.500 3.500 3.500-3.500"/></svg>';
let count = 0;
// An action: { t, icon, keys, danger, off }. A group: { name, list }
const item = (a, show) => `<button type="button" role="menuitem" tabindex="-1" class="crumb-menu-item"${a.danger ? ' data-danger' : ''}${a.off ? ' aria-disabled="true"' : ''}${a.id ? ` data-do="${a.id}"` : ''}>${show.icons ? svg(I[a.icon]) : ''}<span class="crumb-menu-label">${a.t}</span>${show.keys && a.keys ? `<span class="crumb-menu-keys" aria-hidden="true">${shortcutKeys(a.keys)}</span>` : ''}</button>`;
const MARK = '<span class="crumb-list-mark" aria-hidden="true"></span>';
const inside = (list, show = {}) => MARK + list.map(a => a.list ? `<div role="group" class="crumb-menu-group"${a.name ? ` aria-labelledby="mg${count}"` : ''}>${MARK}${a.name ? `<div class="crumb-list-group" id="mg${count++}">${a.name}</div>` : ''}${a.list.map(x => item(x, show)).join('')}</div>` : item(a, show)).join('');
const trigger = (o = {}) => `<button type="button" class="crumb-button"${o.size === 'small' ? ' data-size="small"' : ''}${o.dots ? ` data-variant="ghost" data-icon-only aria-label="${o.label || 'Options'}"` : ''} aria-haspopup="menu" aria-expanded="${!!o.open}"><span class="crumb-button-label">${o.dots ? svg(DOTS) : `Options${ARROW}`}</span></button>`;
/** A button and its closed menu */
export const M = ({ list, show, side, align, size, ...o }) => trigger({ size, ...o }) + `<div class="crumb-list crumb-menu"${size === 'small' ? ' data-size="small"' : ''}${side && side !== 'bottom' ? ` data-side="${side}"` : ''}${align ? ` data-align="${align}"` : ''}>${inside(list, show)}</div>`;

/** An open menu, for a picture */
export const OM = (list, show) => `<div class="crumb-list crumb-menu" role="menu" aria-label="Pages in between" data-open>${inside(list, show)}</div>`;

const RENAME = { t: 'Rename', icon: 'rename', keys: 'R' }, COPY = { t: 'Duplicate', icon: 'copy', keys: 'Mod+D' }, MOVE = { t: 'Move to…', icon: 'move', keys: 'M' }, LINK = { t: 'Copy link', icon: 'link', keys: 'Mod+L' }, BIN = { t: 'Delete', icon: 'bin', keys: 'Backspace', danger: true };
const FILE = svg('<path d="M4 2.500h5L12.500 6v6A1.500 1.500 0 0 1 11 13.500H5A1.500 1.500 0 0 1 3.500 12V4A1.500 1.500 0 0 1 5 2.500zM9 2.500V6h3.500"/>');

export default function () {
  const ITEMS = 'MenuItem', GROUPS = 'MenuGroup', ALL = [RENAME, COPY, MOVE, BIN];
  // The example at the top. It starts on the defaults, apart from Delete, which should always be red
  const set = { children: GROUPS, side: 'bottom', align: 'start', size: 'default' }, group = { label: '' }, every = { icon: false }, last = { shortcut: '', danger: true, disabled: false };
  let it;
  const grouped = () => { const list = ALL.map((a, i) => i === 3 ? { ...a, danger: last.danger, off: last.disabled, keys: safe(last.shortcut.trim()) } : { ...a, keys: '' }); return set.children === ITEMS ? list : [{ name: safe(group.label.trim()), list: list.slice(0, 3) }, { list: list.slice(3) }]; };
  const stage = smallScreen('Menu', ({ menu }, page, win) => {
    it?.stop(); page.innerHTML = M({ list: grouped(), show: { icons: every.icon, keys: !!last.shortcut.trim() }, size: set.size, side: set.side, align: set.align }); const [b, list] = page.children; it = menu(b, list); together(win, b, list, set.side, set.align);
    // The same as pressing the button
    b.dispatchEvent(new win.MouseEvent('click', { detail: 1, bubbles: true }));
  }, 336);
  const controls = propParts([
    { name: 'Menu', set, list: [['children', [ITEMS, GROUPS]], ['side', ['bottom', 'top', 'left', 'right']], ['align', ['start', 'center', 'end']], ['size', ['small', 'default']]] },
    { name: 'MenuItem', note: 'The last one', set: last, list: [['danger'], ['disabled'], ['shortcut', null, null, 'Mod+Backspace']], hints: { shortcut: 'Mod means ⌘ or Ctrl' } },
    { name: 'MenuGroup', note: 'The first one', set: group, list: [['label', null, null, 'Logo final']] },
    { name: 'MenuItem', note: 'All of them', set: every, list: [['icon']] },
  ], k => {
    // Only a group has a name
    if (k === 'label' && group.label.trim() && set.children === ITEMS) controls.put('children', GROUPS); if (k === 'children' && set.children === ITEMS) controls.put('label', '', 2);
    stage.show(); add.draw();
  });
  const NAMES = { rename: 'RenameIcon', copy: 'CopyIcon', move: 'FolderIcon', bin: 'BinIcon' }, RUN = { Rename: 'rename', Duplicate: 'duplicate', 'Move to…': 'move', Delete: 'remove' };
  const react = () => {
    const one = (a, pad) => `${pad}<MenuItem${every.icon ? ` icon={<${NAMES[a.icon]} />}` : ''}${a.t === 'Delete' && last.shortcut.trim() ? ' ' + given(last, 'shortcut') : ''}${a.t === 'Delete' && last.danger ? ' danger' : ''}${a.t === 'Delete' && last.disabled ? ' disabled' : ''} onClick={${RUN[a.t]}}>${a.t}</MenuItem>`, small = set.size === 'small' ? ' size="small"' : '';
    const props = [set.side !== 'bottom' && `side="${set.side}"`, set.align !== 'start' && `align="${set.align}"`, small && small.trim(), `trigger={<Button${small} iconAfter={<MenuArrow />}>Options</Button>}`].filter(Boolean);
    return imports('Button', 'Menu', 'MenuArrow', 'MenuItem', ...(set.children === GROUPS ? ['MenuGroup'] : [])) + (every.icon ? `import { ${ALL.map(a => NAMES[a.icon]).join(', ')} } from "your-icons"\n\n` : '') + `<Menu${props.length > 1 ? props.map(p => '\n  ' + p).join('') + '\n' : ' ' + props[0]}>\n${set.children === ITEMS ? ALL.map(a => one(a, '  ')).join('\n') : [ALL.slice(0, 3), ALL.slice(3)].map((l, i) => `  <MenuGroup${!i && group.label.trim() ? ' ' + given(group, 'label') : ''}>\n${l.map(a => one(a, '    ')).join('\n')}\n  </MenuGroup>`).join('\n')}\n</Menu>`;
  };
  const html = () => {
    const small = set.size === 'small' ? ' data-size="small"' : '', name = quote(group.label.trim());
    const one = (a, pad) => `${pad}<button type="button" role="menuitem" tabindex="-1" class="crumb-menu-item"${a.t === 'Delete' && last.danger ? ' data-danger' : ''}${a.t === 'Delete' && last.disabled ? ' aria-disabled="true"' : ''}>\n${every.icon ? `${pad}  <svg aria-hidden="true"><!-- icon --></svg>\n` : ''}${pad}  <span class="crumb-menu-label">${a.t}</span>\n${a.t === 'Delete' && last.shortcut.trim() ? `${pad}  <span class="crumb-menu-keys" aria-hidden="true">${quote(last.shortcut.trim())}</span>\n` : ''}${pad}</button>`;
    const inner = set.children === ITEMS ? ALL.map(a => one(a, '  ')).join('\n') : [ALL.slice(0, 3), ALL.slice(3)].map((l, i) => `  <div role="group" class="crumb-menu-group"${!i && name ? ' aria-labelledby="file"' : ''}>\n${!i && name ? `    <div class="crumb-list-group" id="file">${name}</div>\n` : ''}${l.map(a => one(a, '    ')).join('\n')}\n  </div>`).join('\n');
    return `${sheets('button', 'select', 'menu')}<button type="button" class="crumb-button"${small} id="options">\n  <span class="crumb-button-label">Options</span>\n</button>\n<div class="crumb-list crumb-menu"${small}${set.side === 'bottom' ? '' : ` data-side="${set.side}"`}${set.align === 'start' ? '' : ` data-align="${set.align}"`} id="file-menu" popover="manual">\n${inner}\n</div>\n\n<script type="module">\n  import { menu } from "../../src/menu/menu-list.js"\n  menu(document.querySelector("#options"), document.querySelector("#file-menu"))\n</script>`;
  };
  const add = fourWays('menu', react, html, 'Needs menu-list.js and select-list.js. Listen for a click on each action.', 'Includes the usage rules, such as when to use Select instead.', 'Installs as a package. Each MenuItem takes onClick. Give it href instead, and it’s a link.');

  // A menu held open. The highlight needs measuring, so it's placed once the page shows
  const later = [], icons = { icons: true };
  const flat = ({ list, show, button, up }) => { const m = `<div class="crumb-list crumb-menu" role="menu" aria-label="Options" data-open${up ? ' style="--from:1"' : ''}>${inside(list, show)}</div>`, b = button ? trigger({ open: true }) : ''; return `<div class="held">${up ? m + b : b + m}</div>`; };
  const held = o => {
    const d = el('div', '', flat(o)).firstChild, m = d.querySelector('.crumb-menu'); d.menu = m; d.button = d.querySelector('.crumb-button');
    d.to = (i, jump) => { const l = [...m.querySelectorAll('.crumb-menu-item')], n = i === undefined ? null : l[i]; l.forEach(x => x.toggleAttribute('data-at', x === n)); if (n) moveTo(m, n, jump); else m.querySelectorAll('.crumb-list-mark').forEach(x => x.removeAttribute('data-show')); };
    d.open = yes => { m.toggleAttribute('data-open', yes); d.button?.setAttribute('aria-expanded', yes); };
    if (o.key) keycap(d, o.key);
    if (o.shut) d.open(false); later.push(() => d.to(o.at, true)); return d;
  };
  // Usage: this kit's own misuses
  const plain = (...l) => l.map(t => ({ t }));
  const usage = [
    [flat({ list: [RENAME, COPY, MOVE] }), 'Actions', 'Use it for actions on one thing. Each MenuItem runs something, or opens a page.', 'Don’t use it to choose a value, such as a role. Use Select.'],
    [flat({ list: [RENAME, COPY, MOVE], show: icons }), 'Icons', `Pass ${chip('icon')} to every MenuItem, or to none.`, 'Don’t pass it to only some. The words stop lining up.'],
    [flat({ list: [{ list: [RENAME, COPY] }, { list: [BIN] }], show: icons }), 'Delete', `Set ${chip('danger')}, and put it last in its own MenuGroup.`, `Don’t set ${chip('danger')} on anything else. Red means it deletes something.`],
    [flat({ list: [{ name: 'File', list: [RENAME, COPY] }, { list: [LINK] }] }), 'Groups', `MenuGroup adds a line above itself. Pass ${chip('label')} to show a name instead.`, 'Don’t put a Divider between groups. The line is built in.'],
    [flat({ list: [RENAME, COPY, MOVE], show: { keys: true } }), 'Shortcuts', `Write the keys in words, such as ${chip('Mod+D')}. It shows ⌘D on a Mac and Ctrl+D elsewhere.`, 'Don’t expect Menu to listen for them. Your own code does that.'],
    [flat({ list: plain('Rename', 'Duplicate'), button: true }).replaceAll('class="crumb-button"', 'class="crumb-button" data-size="small"').replace('crumb-menu"', 'crumb-menu" data-size="small"'), 'Size', `Use the same ${chip('size')} on Menu and its Button.`, 'Don’t mix them. The rows look too large or too small beside the Button.'],
  ];
  const m = html => `<div class="mock">${html}</div>`;
  const similar = similarTiles('Menu', [
    [flat({ list: [RENAME, COPY, MOVE], show: icons }), 'Menu', '', 'Three or more actions on one thing'],
    [m(`<div class="end">${kitButton('Decline', { variant: 'ghost' })}${kitButton('Approve')}</div>`), 'Button', '', 'One or two actions, or the ones people use most'],
    [m(S({ label: 'Role', list: ['Viewer'], value: 'Viewer' })), 'Select', '', 'Choosing a value. Nothing runs'],
    [open({ title: 'Shared with 3 people', description: 'Mia, Tom and Ana can open this file.' }), 'Popover', '', 'Anything that isn’t a list of actions, such as filters'],
  ]);
  const three = [RENAME, COPY, BIN];
  const states = stateTiles(['one'], [
    ['Default', 'Open, with nothing highlighted', [], () => held({ list: three })],
    ['Hover', 'The pointer or the arrow keys are on the item', [], () => held({ list: three, at: 1 })],
    ['Hover, danger', 'The highlight is red', ['danger'], () => held({ list: three, at: 2 })],
    ['Disabled', 'Can’t be chosen', ['disabled'], () => held({ list: [RENAME, { ...COPY, off: true }, BIN] })],
  ], 'rows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const FOUR = [{ list: [RENAME, COPY] }, { list: [BIN] }];
  // Runs the one that's highlighted, then closes
  const choose = async d => { await rest(120); d.menu.dataset.picked = ''; d.open(false); await rest(400); delete d.menu.dataset.picked; d.to(undefined); };
  const behaviour = behaviourTiles([
    ['Opening it', 'The menu fades in and the button’s arrow flips. With no room on that side, it opens on the opposite one.', held({ list: [RENAME, COPY, MOVE], button: true }), async d => { d.open(false); await rest(800); await press(d.button); d.open(true); await rest(500); }, 'mid-tall'],
    ['Moving the highlight', 'The highlight slides within a group, and fades between groups.', held({ list: FOUR, show: icons, at: 1 }), async d => { for (const i of [0, 1, 2, 1]) { d.to(i); await rest(550); } }, 'mid-tall'],
    ['Choosing an action', 'The action runs, the menu closes, and focus returns to the button.', held({ list: [RENAME, COPY, MOVE], button: true, shut: true }), async d => { d.button.removeAttribute('data-look'); d.open(true); await rest(700); d.to(0); await rest(300); d.to(1); await rest(500); await choose(d); d.button.dataset.look = 'focus'; await rest(300); }, 'mid-tall'],
    ['Press, drag and release', 'With a mouse, the menu opens on press. Releasing on an action runs it.', held({ list: [RENAME, COPY, MOVE], button: true, shut: true }), async d => { d.button.dataset.look = 'press'; d.open(true); await rest(500); delete d.button.dataset.look; for (const i of [0, 1, 2]) { d.to(i); await rest(260); } await choose(d); await rest(300); }, 'mid-tall'],
    ['Typing a letter', 'Moves to the next action that starts with it, such as M for Move to…', held({ list: [RENAME, COPY, MOVE], show: icons, at: 2, key: '<kbd>M</kbd>' }), async d => { d.lift(); d.to(0); await rest(900); await d.type(() => d.to(2)); await rest(500); }, 'mid-tall'],
    ['Disabled items', 'The arrow keys skip them. Pressing one does nothing, and the menu stays open.', held({ list: [RENAME, { ...COPY, off: true }, MOVE], show: icons, at: 2, key: KEYS.down }), async d => { d.lift(); d.to(0); await rest(900); await d.type(() => d.to(2)); await rest(500); }, 'mid-tall'],
  ]);
  behaviour.querySelectorAll('.tile')[2].querySelector('.scene .crumb-button').dataset.look = 'focus';
  requestAnimationFrame(() => later.forEach(f => f()));

  const both = (...k) => `<span class="row keys">${k.join('')}</span>`;
  return pageOf({
    top: { title: 'Menu', lead: 'A list of actions that opens from a button, such as Rename and Delete.', md: 'menu.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by what happens when it’s pressed.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [both(space, enter), 'Opens the menu. Pressed again, runs the highlighted action'], [both(KEYS.down, KEYS.up), 'Opens the menu at the first or last action, and moves the highlight'],
      [tab, 'Closes the menu and moves to the next control'], [KEYS.escape, 'Closes the menu without running anything'],
      ['Screen readers', 'Read that the button opens a menu, then each action and its position'], ['Icon buttons', 'Need an <code class="chip">aria-label</code>, such as Options for Logo final.pdf'],
      ['Touch', 'Rows become 44 high, and shortcuts are hidden'], ['High contrast', 'Adds outlines with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The menu fades in without moving, and the highlight doesn’t slide'],
    ],
    props: {
      Menu: [
        ['trigger', 'Button', 'Required', 'Button that opens it'],
        ['children', 'MenuItem, MenuGroup', 'Required', 'MenuItem and MenuGroup elements'],
        ['side', '"bottom" | "top" | "left" | "right"', '"bottom"', 'Preferred side. If there’s no room, it opens on the opposite side automatically'],
        ['align', '"start" | "center" | "end"', '"start"', 'Alignment with the button'],
        ['size', '"small" | "default"', '"default"', 'Row height: 32 or 36. Match the Button'],
        ['open', 'boolean', null, 'Controlled value. Use with <code class="chip">onOpenChange</code>'],
        ['onOpenChange', '(open) => void', null, 'Called when it opens or closes'],
        ['aria-label', 'string', null, 'Label for screen readers. Not visible. Defaults to the Button’s text'],
      ],
      MenuItem: [
        ['children', 'string', 'Required', 'Visible label, starting with a verb'],
        ['onClick', '(event) => void', null, 'Called when the item is chosen'],
        ['href', 'string', null, 'Makes the item a link'],
        ['linkAs', 'ElementType', null, 'Your router’s link component'],
        ['danger', 'boolean', 'false', 'Red text, for destructive actions'],
        ['disabled', 'boolean', 'false', 'Prevents choosing the item'],
        ['shortcut', 'string', null, 'Keys in words, such as Mod+D. Shows ⌘D on a Mac and Ctrl+D elsewhere. Doesn’t listen for the keys'],
        ['icon', 'ReactNode', null, 'Icon before the label, 16 by 16'],
      ],
      MenuGroup: [
        ['label', 'string', null, 'Visible label, above the group. Without it, a line separates the groups'],
        ['children', 'MenuItem', 'Required', 'MenuItem elements'],
      ],
    },
  });
}
