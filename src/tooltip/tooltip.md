# Tooltip

A few words that name a button, shown when someone points at it.

## Usage

- **Words:** Use the same words as the Button's `aria-label`. Screen readers then read them once. Don't put one on a Button that already has words. It says them twice.
- **Length:** Keep it to a few words. It wraps at 240 wide. Don't write more than one sentence, or add a link. Use Popover.
- **Shortcuts:** Write the keys in words, such as `Mod+C`. It shows ⌘C on a Mac and Ctrl+C elsewhere. Don't type them into `content`. Tooltip doesn't listen for the keys either.
- **Several buttons:** Put a Tooltip around each Button in a row. Don't put one around the whole row. It takes one Button or Link.
- **Touch:** Put anything people need to know on the page. Don't count on the tooltip. It never shows on a touch screen.
- **Disabled buttons:** Write the reason on the page. Don't put it in a Tooltip. A keyboard can't reach a disabled Button, and a touch doesn't show it.

Rules:

- Use it on icon buttons. If an icon isn't widely known, put words on the button instead.

## Similar components

| Component | When to use it |
|---|---|
| Tooltip | A few words that name an icon button. Nothing inside can be pressed |
| Popover | More than a few words, or something to press |
| Button | The icon isn't widely known, or there's room for words |

## Behaviour

| When | What happens |
|---|---|
| Hovering | Shows after 500 ms |
| Moving to the next button | The next tooltip shows with no delay, and slides across |
| Keyboard focus | Shows with no delay |
| Pressing the button | The tooltip hides until the pointer leaves and returns. Escape also hides it |

- Shows above the button. It can also show below, left or right. If there's no room, it uses the opposite side.
- The pointer can move onto the tooltip without hiding it.
- It stays hidden while the button's own menu or popover is open.

## Keyboard

| Key | Does |
|---|---|
| Tab | Shows the tooltip on focus, and hides it on blur |
| Escape | Hides the tooltip |

## React (written and tested, not published)

```jsx
import { Button, Tooltip } from "crumbui"

<Tooltip content="Copy link" shortcut="Mod+C">
  <Button aria-label="Copy link" iconBefore={<CopyIcon />} />
</Tooltip>
```

If the Button also opens a Menu, a Popover, a Dialog or a Drawer, put the Tooltip inside `trigger`:

```jsx
<Menu trigger={<Tooltip content="Options"><Button aria-label="Options" iconBefore={<DotsIcon />} /></Tooltip>}>
  <MenuItem>Rename</MenuItem>
</Menu>
```

## HTML

Needs `tokens.css`, `button.css`, `tooltip.css`, and the scripts `tip.js` and `select-list.js`, which places it on the page and turns the shortcut's words into keys. Screen readers skip the shortcut.

```html
<button type="button" class="crumb-button" data-icon-only aria-label="Copy link" id="copy">
  <span class="crumb-button-label"><!-- a 16 by 16 icon --></span>
</button>
<div class="crumb-tooltip" id="copy-tip" popover="manual">
  <span class="crumb-tooltip-text">Copy link</span>
  <span class="crumb-tooltip-keys" aria-hidden="true">Mod+C</span>
</div>

<script type="module">
  import { tooltip } from "./tip.js"
  tooltip(document.querySelector("#copy"), document.querySelector("#copy-tip"))
</script>
```

- Position: `data-side="bottom"`, `left` or `right` on the tooltip. Without it, it shows above.
- Lined up with the start or end of the button: `data-align="start"` or `end`.
- `tooltip()` returns `stop()` to remove it.

## Shortcut keys

`shortcut` shows the keys for the computer it's on. Join them with +, in any order. Capitals don't matter.

| Write | Mac | Windows and Linux |
|---|---|---|
| `Mod` or `Cmd` | ⌘ | Ctrl |
| `Ctrl` | ⌃ | Ctrl |
| `Alt` or `Option` | ⌥ | Alt |
| `Shift` | ⇧ | Shift |
| `Enter` | ↵ | Enter |
| `Backspace` | ⌫ | Backspace |
| `Delete` | ⌦ | Delete |
| `Tab` | ⇥ | Tab |
| `Esc`, `Space`, `F2` | the same | the same |
| `Up`, `Down`, `Left`, `Right` | ↑ ↓ ← → | ↑ ↓ ← → |
| `Plus` | + | + |

For keys pressed one after the other, leave a space: `G then D`. Symbols such as ⌘C also work, but show as ⌘C on Windows too.

## States

This component has no states.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `content` | `string` | required | Text, in a few words |
| `shortcut` | `string` | none | Keys in words, such as Mod+C. Shows ⌘C on a Mac and Ctrl+C elsewhere. Doesn't listen for the keys |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | Preferred side. If there's no room, it opens on the opposite side automatically |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alignment with the button |
| `children` | `Button, Link` | required | Element it describes |
