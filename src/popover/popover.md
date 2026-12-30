# Popover

A small panel that opens from a button, for a short task or some detail.

## Usage

- **Title and label:** With one field or list, the title names it. Set `hideLabel` on the field. Don't show both. They say the same thing twice.
- **Saving:** Let changes show at once, or wait for a Save Button. Don't do both in one popover. People can't tell if their change was kept.
- **Closing:** Add `data-close` to a Button that should also close it. Don't expect every Button to close it. Without that, it stays open.
- **Typing:** What was typed is still there when it opens again. Don't expect an empty field each time. Clear it in your own code.
- **Width:** It's always 288 wide. Longer content scrolls. Don't put two columns or a long form in it. Use Dialog.
- **Position:** Set `align` to end for a Button at the end of a row. Don't move it with your own CSS. It already stays inside the window.

Rules:

- The button says what opens, such as Filter or Rename.
- Give it a title, unless one label or sentence already explains it. With more than one field, each keeps its own label.
- Use up to three Buttons in `actions`, with the main one last. With more, the console shows an error. Put the others in a Menu.
- Don't hide something people have to know. Show it on the page.
- Don't open a popover from inside a popover.

## Similar components

| Component | When to use it |
|---|---|
| Popover | A short task or some detail, next to its button |
| Menu | A list of actions, such as Rename and Delete |
| Dialog | Something that has to be answered first, or needs more space |
| Tooltip | A few words that name an icon. Nothing inside can be pressed |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The popover fades in beside the button. Focus moves to the first text field, except on touch |
| Closing it | Escape, pressing the button again, or pressing outside closes it |
| Changing an option | The page updates immediately, and the popover stays open |
| Saving | The change applies on Save or Return, with `onSubmit`. `data-close` also closes the popover |
| No room below | It opens above instead. This is automatic, even with `side` set to bottom |
| Scrolling it | The title and Buttons stay in view. A hairline marks the hidden part |

- If neither the left nor the right has room, it opens below or above.
- With almost no room, such as above a phone's keyboard, the title and Buttons scroll with the content.
- The rest of the page still works while it's open.
- On touch, a text field waits for a tap.
- It closes when the button scrolls out of view, unless someone is typing in it.
- There's 16 between each edge and what you can see inside. The title, labels, fields and options share one left edge. An option's hover colour reaches 12 past it.

## Keyboard

| Key | Does |
|---|---|
| Space or Return | Opens the popover and moves to the first control. On the button again, closes it |
| Tab | Moves through the controls inside, then to the page, which closes it |
| Return | In a form, submits it |
| Escape | Closes the popover and returns to the button. An open list inside closes first |

## React (written and tested, not published)

```jsx
import { Button, Popover, TextField } from "crumbui"

<Popover
  trigger={<Button>Rename</Button>}
  title="Rename file"
  onSubmit={rename}
  actions={<>
    <Button variant="ghost" data-close>Cancel</Button>
    <Button variant="primary" type="submit" data-close>Save</Button>
  </>}
>
  <TextField label="Name" hideLabel defaultValue="Logo final" />
</Popover>
```

To open and close it from your own code, such as after saving:

```jsx
<Popover open={open} onOpenChange={setOpen} trigger={<Button>Rename</Button>} title="Rename file" />
```

A button that sends a form only closes the popover once the form is filled in correctly.

## HTML

Needs `tokens.css`, `button.css`, `popover.css`, and the scripts `popover-panel.js` and `select-list.js`. The script adds the attributes for screen readers. In a browser that doesn't support popovers (before April 2024), it doesn't open.

```html
<button type="button" class="crumb-button" id="open">
  <span class="crumb-button-label">Rename</span>
</button>
<div class="crumb-popover" id="panel" popover="manual">
  <h2 class="crumb-popover-title">Rename file</h2>
  <p class="crumb-popover-text">Everyone sees the new name.</p>
  <div class="crumb-popover-content">
    <!-- a Text field, with data-hidden on its label -->
  </div>
  <div class="crumb-popover-actions">
    <button type="button" class="crumb-button" data-variant="primary" data-close>
      <span class="crumb-button-label">Save</span>
    </button>
  </div>
</div>

<script type="module">
  import { popover } from "./popover-panel.js"
  popover(document.querySelector("#open"), document.querySelector("#panel"))
</script>
```

- Put the panel right after the button, so Tab goes from one to the other.
- Every part inside is optional. Keep them in this order.
- For a form, put `<form class="crumb-popover-form">` around the parts, and `type="submit"` on the main button.
- Position: `data-side="top"`, `left` or `right` on the panel. Without it, it opens below.
- Lined up with the center or the end of the button: `data-align="center"` or `end` on the panel.
- `popover()` returns `set(true)` or `set(false)` to open and close it, and `stop()` to remove it.

## States

| State | When it happens | Set by |
|---|---|---|
| Closed | The default. Only the button shows | nothing |
| Open | The button keeps its hover colour | `open` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `trigger` | `Button` | required | Button that opens it |
| `title` | `ReactNode` | none | Heading. Also the name read by screen readers |
| `description` | `ReactNode` | none | Text under the title |
| `children` | `ReactNode` | none | Any content, such as fields or text. Scrolls when it's long |
| `side` | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"` | Preferred side. If there's no room, it opens on the opposite side automatically |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alignment with the button |
| `actions` | `ReactNode` | none | Up to three Buttons at the bottom, with the main one last. They wrap when there's no room |
| `onSubmit` | `(event) => void` | none | Wraps the content in a form. Called on submit |
| `open` | `boolean` | none | Controlled value. Use with `onOpenChange` |
| `onOpenChange` | `(open) => void` | none | Called when it opens or closes |
| `aria-label` | `string` | none | Label for screen readers. Not visible. Used when there's no `title`. Defaults to the Button's text |
