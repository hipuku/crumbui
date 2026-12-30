# Drawer

A panel from the side of the screen, for detail or a longer form.

## Usage

- **Content:** Use it for something about what's on the page, such as the feedback on a file. Don't use it for a short question. Use Dialog.
- **Side:** Leave `side` as right. Use left for navigation on small screens, and bottom on phones. Don't open the same drawer from different sides on one screen.
- **From the bottom:** It's as high as what's in it, and can be dragged away. Don't set `size` as well. It's always 576 wide, or the width of the phone.
- **Buttons:** Pass them in `actions`. They stay in view while the content scrolls. Don't put them in `children`. They scroll away with the content.
- **Fields:** What was typed is still there when it opens again. Don't expect empty fields each time. Clear them in your own code.
- **Opening more:** A Select, a Menu or a Dialog can open from inside it. Don't open another Drawer from inside it.

Rules:

- If it needs the full width or its own web address, make it a page.
- Give it a title, and buttons only if there's something to save or do. Use up to three, with the main one last. With more, the console shows an error. Put the others in a Menu.

## Similar components

| Component | When to use it |
|---|---|
| Drawer | Detail or a longer form, with the page still in view |
| Dialog | A question that has to be answered first, or a short form |
| Popover | A few options next to their button |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The drawer slides in from its side, and the page behind dims and can't be used |
| Closing it | The close button, Escape, pressing outside, or any Button with `data-close` closes it |
| Dragging | With `side` set to bottom, drag the handle or title down. It closes past a third of its height, or on a flick |
| Releasing early | The drawer returns to its open position |
| Scrolling it | The title and Buttons stay in view. A hairline marks the hidden part |
| Opening from the left | With `side` set to left. Used for navigation on small screens |

- 384 or 576 wide. From the bottom it's 576 wide and as high as what's in it. Never wider than the screen.
- 8 between it and the edges of the screen.
- When there's almost no room, such as on a phone held sideways, the whole drawer scrolls.

## Keyboard

| Key | Does |
|---|---|
| Tab | Moves through the controls inside |
| Escape | Closes the drawer. An open list inside closes first |
| Return | Submits the form |

## React (written and tested, not published)

```jsx
import { Button, Drawer } from "crumbui"

<Drawer
  trigger={<Button>Feedback</Button>}
  title="Feedback on Logo final"
  description="3 comments"
  actions={<Button variant="primary" data-close>Done</Button>}
>
  <Comments file="logo-final" />
</Drawer>
```

## HTML

Needs `tokens.css`, `button.css`, `dialog.css`, `drawer.css` and `modal.js`. From the bottom, it also needs `drag.js`.

```html
<button type="button" class="crumb-button" id="open"><span class="crumb-button-label">Feedback</span></button>
<dialog class="crumb-dialog crumb-drawer" id="panel" data-side="right">
  <!-- the same parts as Dialog -->
  <span class="crumb-drawer-handle" aria-hidden="true"></span>
</dialog>

<script type="module">
  import { modal } from "./modal.js"
  import { drag } from "./drag.js"
  const panel = document.querySelector("#panel")
  const it = modal(panel, { button: document.querySelector("#open") })
  drag(panel, () => it.set(false))
</script>
```

## States

| State | When it happens | Set by |
|---|---|---|
| Closed | The default. Only the button shows | nothing |
| Open | The page behind is dimmed | `open` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `trigger` | `Button` | none | Button that opens it. Not needed when `open` is set |
| `title` | `ReactNode` | required | Heading. Also the name read by screen readers |
| `description` | `ReactNode` | none | Text under the title |
| `children` | `ReactNode` | none | Any content, such as fields or text. Scrolls when it's long |
| `side` | `"right" \| "left" \| "bottom"` | `"right"` | Edge of the screen it opens from |
| `size` | `"default" \| "large"` | `"default"` | Width: 384 or 576. Always 576 from the bottom |
| `actions` | `ReactNode` | none | Up to three Buttons at the bottom, with the main one last. They wrap when there's no room |
| `onSubmit` | `(event) => void` | none | Wraps the content in a form. Called on submit |
| `open` | `boolean` | none | Controlled value. Use with `onOpenChange` |
| `onOpenChange` | `(open) => void` | none | Called when it opens or closes |
| `labels` | `{ close }` | English | Overrides the close button's screen reader label, for translation |
