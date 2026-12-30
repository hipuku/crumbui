# Switch

Turning one setting on or off. The change happens as soon as it's pressed.

## Usage

- **Switch:** A setting that changes as soon as it's pressed. Don't use it in a form that gets sent. Use Checkbox.
- **Saving:** Pass `action`. It runs at every press. Don't add a Save button. The change is already saved.
- **Not saved:** Let `action` fail. The switch goes back and shows the error itself. Don't catch the error inside `action`. The switch stays on, as if it had worked.
- **Your own value:** To keep it yourself, use `checked` with `onChange` and `error`. Don't pass `action` as well. It doesn't run when `checked` is set.
- **SwitchGroup:** Related settings. Set `size` on the group. Don't set it on each Switch inside. The group ignores it.
- **Width:** Put it on a narrow card. The switch sits at the end of the row. Don't let it fill a wide page. The switch ends up far from its label.

Rules:

- Name the thing that's on or off: "Comments", not "Turn on comments". Keep the label the same whether it's on or off.
- If the two options have names of their own, such as Email and Post, use Radio.
- Leave 12 clear on both sides, because the row's hover colour reaches past the words and the switch.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Switch | On or off, and it changes as soon as it's pressed |
| Checkbox | Yes or no, in a form that gets sent |
| Segmented control | Two or more choices with names, such as list or board |

## Behaviour

| When | What happens |
|---|---|
| Turning it on | It changes at once, and saves in the background. The front of the circle moves first, and the back catches up |
| Holding it down | The circle stretches towards the other end. The whole row can be pressed, including the words |
| Failing to save | It goes back, with an error underneath until the next press |
| Pressing it while it saves | It doesn't wait. The newest position is saved next |

- `action` is your own function. It gets `true` or `false`, and returns a promise. If the promise fails, the switch goes back.
- `error` shows until you clear it.

## Keyboard

| Key | Does |
|---|---|
| Space | Turns it on or off |
| Tab | Moves to the next switch |

## React (written and tested, not published)

```jsx
import { Switch, SwitchGroup } from "crumbui"

<Switch label="Comments" description="Clients can leave comments on files" defaultChecked action={saveComments} />

<SwitchGroup label="Project settings">
  <Switch label="Comments" defaultChecked action={saveComments} />
  <Switch label="Downloads" action={saveDownloads} />
</SwitchGroup>
```

`action` is your own function. It gets `true` or `false`, and returns a promise. If the promise fails, the switch goes back.

To keep the value yourself, use `checked` with `onChange` and `error`. `action` doesn't run then, because only your code can put the switch back.

## HTML

The words come first, then the input, then an empty span. Needs `tokens.css`, `text-field.css`, `checkbox.css` and `switch.css`.

```html
<div class="crumb-field crumb-checkbox crumb-switch">
  <label class="crumb-checkbox-row">
    <span class="crumb-checkbox-words">
      <span id="comments-label">Comments</span>
      <span class="crumb-checkbox-description" id="comments-description">Clients can leave comments on files</span>
    </span>
    <input type="checkbox" role="switch" class="crumb-checkbox-input" aria-labelledby="comments-label" aria-describedby="comments-description" checked>
    <span class="crumb-checkbox-box" aria-hidden="true"></span>
  </label>
  <div class="crumb-field-note" data-kind="error" id="comments-error" aria-live="polite"></div>
</div>
```

In a group, use `<fieldset class="crumb-field crumb-checkbox-group">` with a `legend`, and leave `crumb-field` off each switch.

Turning it on and off works without a script. For saving and errors:

```js
import { switchField } from "./switch-html.js"
switchField(document.querySelector(".crumb-switch"), { action: on => saveComments(on) })
```

`switch-html.js` also needs `save.js` and `text-field-html.js`.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over one row | the user |
| Pressed | One row is held down | the user |
| Focus | Keyboard focus on one row | the user |
| Error | Saving failed, so it reverted | `action`, `error` |
| Disabled | Not interactive | `disabled` |

## Props for Switch

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | required | Visible label. Name the setting, not the action |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `description` | `ReactNode` | none | Text under the label |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36. In a group, set it on the group |
| `defaultChecked` | `boolean` | `false` | Initial state (uncontrolled) |
| `action` | `(on) => Promise` | none | Saves the change. If the promise rejects, the switch reverts and shows an error |
| `checked` | `boolean` | none | Controlled state. Use with `onChange`. `action` isn't called |
| `error` | `string` | none | Error message. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables the switch |
| `onChange` | `(event) => void` | none | Called when it's toggled. Other checkbox attributes are passed through, such as `name` |
| `labels` | `{ error }` | English | Overrides the built-in text, for translation |

## Props for SwitchGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the group |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `children` | `Switch` | required | The switches |
| `description` | `ReactNode` | none | Text under the label |
| `size` | `"small" \| "default"` | `"default"` | Height of each row: 32 or 36 |
| `disabled` | `boolean` | `false` | Disables every switch |
