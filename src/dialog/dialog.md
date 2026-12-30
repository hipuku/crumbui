# Dialog

A window over the page, for something that has to be done or answered first.

## Usage

- **Alert dialog:** Set `role` to alertdialog when closing it by accident would lose something. Always include Cancel. Don't leave Cancel out. There's no close button, so only Escape would close it.
- **Form:** Pass `onSubmit` to Dialog, and `type="submit"` to the main Button. Return sends it. Don't put your own form inside. The Buttons in `actions` would be outside it.
- **Buttons:** Put the main Button last, and the safe one first. Don't put Delete first with `role="alertdialog"`. The first one has the focus when it opens.
- **Closing:** Add `data-close` to a Button that should also close it, such as Done. Don't expect every Button to close it. Without that, the dialog stays open.
- **Long content:** Put it in `children`. It scrolls between the title and the Buttons. Don't put it in `description`. That doesn't scroll.
- **Size:** Use `small` for a question, and `large` only for something wide, such as a table. Don't use `large` for a question. The Buttons end up far from the words.

Rules:

- Ask the question in the title: "Delete “Logo final”?", not "Are you sure?".
- Buttons name what they do: Delete, not Yes. Use up to three. With more, the console shows an error. Put the others in a Menu.
- Say what happens in the text, such as what else is deleted and whether it can be undone.
- If something can be undone, do it and offer Undo in a Toast. Don't ask first.
- Don't open a dialog from inside a dialog.
- Don't open one by itself when a page loads.

## Similar components

| Component | When to use it |
|---|---|
| Dialog | A question that has to be answered first, or a short form |
| Drawer | Detail or a longer form, with the page still in view |
| Popover | A small task next to its button. The rest of the page still works |
| Toast | Something that can be undone. Do it, then offer Undo |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The dialog scales up from its button, and the page behind dims and can't be used |
| Closing it | The close button, Escape, pressing outside, or any Button with `data-close` closes it |
| Pressing outside | With `role` set to alertdialog, it stays open and scales up briefly |
| Moving with Tab | Focus stays inside. After the last control, it returns to the first |
| Scrolling it | The title and Buttons stay in view. A hairline marks the hidden part |
| Submitting with errors | The dialog stays open and focus moves to the first invalid field |

- With `role="alertdialog"`, there's no cross. Escape is the same as Cancel.
- A text field that comes first is ready to type in, except on touch. With `role="alertdialog"`, the first button has the focus.
- 384, 480 or 720 wide, with at least 16 between it and the edge of the screen.
- 24 between each edge and what you can see inside.
- When there's almost no room, such as on a phone held sideways, the whole dialog scrolls.

## Keyboard

| Key | Does |
|---|---|
| Tab | Moves through the controls inside |
| Escape | Closes the dialog. An open list inside closes first |
| Return | Submits the form |

## React (written and tested, not published)

```jsx
import { Button, Dialog } from "crumbui"

<Dialog
  role="alertdialog"
  size="small"
  trigger={<Button>Delete file</Button>}
  title="Delete “Logo final”?"
  description="Its 12 comments are deleted too. This can’t be undone."
  actions={<>
    <Button variant="ghost" data-close>Cancel</Button>
    <Button variant="danger" data-close onClick={remove}>Delete</Button>
  </>}
/>
```

To open it from your own code, such as from a menu, leave out `trigger`:

```jsx
<Dialog open={open} onOpenChange={setOpen} title="Delete “Logo final”?" actions={…} />
```

With `onSubmit`, the inside is a form, and the page doesn't reload when it's sent. A button with `type="submit"` and `data-close` only closes it once the form is filled in correctly.

## HTML

Needs `tokens.css`, `button.css`, `dialog.css` and `modal.js`. It uses the browser's own `<dialog>`, so nothing else has to be installed.

```html
<button type="button" class="crumb-button" id="open"><span class="crumb-button-label">Delete file</span></button>
<dialog class="crumb-dialog" id="window" data-size="small" role="alertdialog">
  <div class="crumb-dialog-form">
    <div class="crumb-dialog-head">
      <h2 class="crumb-dialog-title">Delete “Logo final”?</h2>
      <p class="crumb-dialog-text">This can’t be undone.</p>
    </div>
    <div class="crumb-dialog-actions">
      <button type="button" class="crumb-button" data-variant="ghost" data-close><span class="crumb-button-label">Cancel</span></button>
      <button type="button" class="crumb-button" data-variant="danger" data-close><span class="crumb-button-label">Delete</span></button>
    </div>
  </div>
</dialog>

<script type="module">
  import { modal } from "./modal.js"
  modal(document.querySelector("#window"), { button: document.querySelector("#open") })
</script>
```

- For a form, use `<form class="crumb-dialog-form">`. Fields go in `<div class="crumb-dialog-content">`, after the title.
- The cross is a small ghost icon Button with the class `crumb-dialog-close` and `data-close`. It goes last inside the dialog.
- `modal()` returns `set(true)` or `set(false)` to open and close it, and `stop()` to remove it.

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
| `size` | `"small" \| "default" \| "large"` | `"default"` | Width: 384, 480 or 720. Never wider than the screen |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | alertdialog removes the close button, and pressing outside doesn't close it |
| `actions` | `ReactNode` | none | Up to three Buttons at the bottom, with the main one last. They wrap when there's no room |
| `onSubmit` | `(event) => void` | none | Wraps the content in a form. Called on submit |
| `open` | `boolean` | none | Controlled value. Use with `onOpenChange` |
| `onOpenChange` | `(open) => void` | none | Called when it opens or closes |
| `labels` | `{ close }` | English | Overrides the close button's screen reader label, for translation |
