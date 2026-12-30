# Menu

A list of actions that opens from a button, such as Rename and Delete.

## Usage

- **Actions:** Use it for actions on one thing. Each MenuItem runs something, or opens a page. Don't use it to choose a value, such as a role. Use Select.
- **Icons:** Pass `icon` to every MenuItem, or to none. Don't pass it to only some. The words stop lining up.
- **Delete:** Set `danger`, and put it last in its own MenuGroup. Don't set `danger` on anything else. Red means it deletes something.
- **Groups:** MenuGroup adds a line above itself. Pass `label` to show a name instead. Don't put a Divider between groups. The line is built in.
- **Shortcuts:** Write the keys in words, such as `Mod+D`. It shows ⌘D on a Mac and Ctrl+D elsewhere. Don't expect Menu to listen for them. Your own code does that.
- **Size:** Use the same `size` on Menu and its Button. Don't mix them. The rows look too large or too small beside the Button.

Rules:

- Don't use it for a site's main navigation.
- Start each action with a verb, in one to three words.
- Add … when the action asks for more before it runs, such as Move to…
- Ask before deleting, or offer an undo.
- Disable an action that's possible at other times. Leave out one that never is.
- A button with only an icon needs a label that says what it's for, such as "Options for Logo final.pdf".
- Don't open a menu from inside a menu.

## Similar components

| Component | When to use it |
|---|---|
| Menu | Three or more actions on one thing |
| Button | One or two actions, or the ones people use most |
| Select | Choosing a value. Nothing runs |
| Popover | Anything that isn't a list of actions, such as filters |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The menu fades in and the button's arrow flips. With no room on that side, it opens on the opposite one |
| Moving the highlight | The highlight slides within a group, and fades between groups |
| Choosing an action | The action runs, the menu closes, and focus returns to the button |
| Press, drag and release | With a mouse, the menu opens on press. Releasing on an action runs it |
| Typing a letter | Moves to the next action that starts with it, such as M for Move to… |
| Disabled items | The arrow keys skip them. Pressing one does nothing, and the menu stays open |

- If neither the left nor the right has room, it opens below or above.
- It closes when something else is pressed, or when the button scrolls out of view.

## Keyboard

| Key | Does |
|---|---|
| Space or Return | Opens the menu. Pressed again, runs the highlighted action |
| Down | Opens the menu at the first action, then moves down |
| Up | Opens the menu at the last action, then moves up |
| Home, End | First and last action |
| Letters | Moves to the action that starts with them |
| Tab | Closes the menu and moves to the next control |
| Escape | Closes the menu without running anything |

## React (written and tested, not published)

```jsx
import { Button, Menu, MenuArrow, MenuGroup, MenuItem } from "crumbui"

<Menu trigger={<Button iconAfter={<MenuArrow />}>Options</Button>}>
  <MenuGroup>
    <MenuItem icon={<RenameIcon />} onClick={rename}>Rename</MenuItem>
    <MenuItem icon={<CopyIcon />} onClick={duplicate}>Duplicate</MenuItem>
  </MenuGroup>
  <MenuGroup>
    <MenuItem icon={<BinIcon />} danger onClick={remove}>Delete</MenuItem>
  </MenuGroup>
</Menu>
```

`href` makes a MenuItem a link. `linkAs` takes your router's link component. `MenuArrow` is the arrow for the Button. It turns over when the menu opens.

To open and close it from your own code, such as with a key:

```jsx
<Menu open={open} onOpenChange={setOpen} trigger={<Button>Options</Button>}>…</Menu>
```

## HTML

Needs `tokens.css`, `button.css`, `select.css`, `menu.css`, and the scripts `menu-list.js` and `select-list.js`. The script adds the attributes for screen readers. Without a browser that supports popovers (before April 2024), the menu doesn't open.

```html
<button type="button" class="crumb-button" id="options">
  <span class="crumb-button-label">Options</span>
</button>
<div class="crumb-list crumb-menu" id="file-menu" popover="manual">
  <div role="group" class="crumb-menu-group">
    <button type="button" role="menuitem" tabindex="-1" class="crumb-menu-item">
      <span class="crumb-menu-label">Rename</span>
    </button>
  </div>
  <div role="group" class="crumb-menu-group">
    <button type="button" role="menuitem" tabindex="-1" class="crumb-menu-item" data-danger>
      <span class="crumb-menu-label">Delete</span>
    </button>
  </div>
</div>

<script type="module">
  import { menu } from "./menu-list.js"
  menu(document.querySelector("#options"), document.querySelector("#file-menu"))
</script>
```

- Small: `data-size="small"` on the menu and the button.
- Position: `data-side="top"`, `left` or `right` on the menu. Below if not set.
- Lined up with the center or the end of the button: `data-align="center"` or `data-align="end"` on the menu.
- With an icon: an `<svg aria-hidden="true">` before the label.
- Shortcut: `<span class="crumb-menu-keys" aria-hidden="true">Mod+D</span>` after the label. The script turns the words into keys.
- Disabled: `aria-disabled="true"` on the action.
- Named group: `<div class="crumb-list-group" id="…">` first in the group, and `aria-labelledby` on the group with the same id.
- `menu()` returns `set(open)`, which opens and closes it from your own code, and `stop()`, which removes it.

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

| State | When it happens | Set by |
|---|---|---|
| Default | Open, with nothing highlighted | nothing |
| Hover | The pointer or the arrow keys are on the item | the user |
| Hover, danger | The highlight is red | `danger` |
| Disabled | Can't be chosen | `disabled` |

## Props for Menu

| Name | Type | Default | Description |
|---|---|---|---|
| `trigger` | `Button` | required | Button that opens it |
| `children` | `MenuItem, MenuGroup` | required | MenuItem and MenuGroup elements |
| `side` | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"` | Preferred side. If there's no room, it opens on the opposite side automatically |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alignment with the button |
| `size` | `"small" \| "default"` | `"default"` | Row height: 32 or 36. Match the Button |
| `open` | `boolean` | none | Controlled value. Use with `onOpenChange` |
| `onOpenChange` | `(open) => void` | none | Called when it opens or closes |
| `aria-label` | `string` | none | Label for screen readers. Not visible. Defaults to the Button's text |

## Props for MenuItem

| Name | Type | Default | Description |
|---|---|---|---|
| `children` | `string` | required | Visible label, starting with a verb |
| `onClick` | `(event) => void` | none | Called when the item is chosen |
| `href` | `string` | none | Makes the item a link |
| `linkAs` | `ElementType` | none | Your router's link component |
| `danger` | `boolean` | `false` | Red text, for destructive actions |
| `disabled` | `boolean` | `false` | Prevents choosing the item |
| `shortcut` | `string` | none | Keys in words, such as Mod+D. Shows ⌘D on a Mac and Ctrl+D elsewhere. Doesn't listen for the keys |
| `icon` | `ReactNode` | none | Icon before the label, 16 by 16 |

## Props for MenuGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | none | Visible label, above the group. Without it, a line separates the groups |
| `children` | `MenuItem` | required | MenuItem elements |
