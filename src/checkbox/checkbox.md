# Checkbox

Choosing any number of options, or saying yes to one thing, such as terms.

## Usage

- **Checkbox:** Yes or no, in a form that gets sent. Don't use it for a setting that changes as soon as it's pressed. Use Switch.
- **CheckboxGroup:** Related choices. Set `size` and `error` on the group. Don't set them on each Checkbox inside. The group ignores them.
- **All:** Pass `selectAll`. It ticks the others, and shows a line when only some are ticked. Don't build your own with `indeterminate`.
- **Required:** Pass `required` to the group, so at least one has to be ticked. Don't pass it to each Checkbox. Then every one of them has to be ticked.
- **Hidden label:** Pass `hideLabel` in a table or a list, where the row explains it. Don't leave `label` out. Screen readers still read it.
- **Space:** Leave 12 clear on both sides. The hover colour reaches past the words. Don't put it right against an edge. The hover colour gets cut off.

Rules:

- The label says what happens when it's ticked: "Email me about new feedback". Don't use a negative, such as "Don't email me".
- Leave permissions unticked, so people choose them.
- Put a group's options in the order people expect. Add `selectAll` only when choosing everything is common.
- Mark what's optional, not what's required.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Checkbox | Any number of options, or one yes or no in a form |
| Radio | Only one of 2 to 4 options |
| Switch | A setting that changes as soon as it's pressed |

## Behaviour

| When | What happens |
|---|---|
| Ticking it | Blue grows from the middle, then the tick draws. The whole row can be pressed, including the words |
| Ticking all of them | They tick one after another, from the top. Pressed again, it clears them |
| Clearing one of them | The tick on All files flattens into a line |
| With one disabled | It stays as it is when All files is pressed |
| Submitting it unticked | The box turns red, and the error lines up with the words |
| Fixing the error | The error goes as soon as it's ticked |

- `required` shows and clears the error for you. Use `error` only when something else decides, such as a form library or your server. It shows until you clear it, and doesn't stop the form from being sent.
- The checkbox from `selectAll` has no value of its own. It runs `onChange` on each checkbox it changes.

## Keyboard

| Key | Does |
|---|---|
| Space | Ticks it, or clears it |
| Tab | Moves to the next checkbox |

## React (written and tested, not published)

```jsx
import { Checkbox, CheckboxGroup } from "crumbui"

<Checkbox label="I agree to the terms" name="terms" required />

<CheckboxGroup label="Files to share" selectAll="All files" required>
  <Checkbox label="Logo" name="files" value="logo" defaultChecked />
  <Checkbox label="Guidelines" name="files" value="guidelines" />
</CheckboxGroup>
```

`checked`, `defaultChecked` and `onChange` work the same as on an `<input type="checkbox">`.

## HTML

Needs `tokens.css`, `text-field.css` and `checkbox.css`. One checkbox works without a script.

```html
<div class="crumb-field crumb-checkbox">
  <label class="crumb-checkbox-row">
    <input type="checkbox" class="crumb-checkbox-input" name="terms" required>
    <span class="crumb-checkbox-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="crumb-checkbox-tick" d="M3.5 8.5 L6.5 11.5 L12.5 5" pathLength="100"/><path class="crumb-checkbox-line" d="M4 8 L12 8" pathLength="100"/></svg></span>
    <span class="crumb-checkbox-words"><span>I agree to the terms</span></span>
  </label>
  <div class="crumb-field-note" data-kind="error" id="terms-error" aria-live="polite"></div>
</div>
```

For a group, put each `.crumb-checkbox` inside `<fieldset class="crumb-field crumb-checkbox-group">` with a `<legend class="crumb-field-label">`, then an optional `<p class="crumb-group-description">`, and one error note at the end. Rows in a group don't have the `crumb-field` class or their own error note. Add `data-all` to the row that ticks the others, and `data-required` to the fieldset if at least one has to be ticked.

```js
import { checkbox, checkboxGroup } from "./checkbox-html.js"
checkbox(document.querySelector(".crumb-field.crumb-checkbox"))
checkboxGroup(document.querySelector(".crumb-checkbox-group"))
```

`checkbox-html.js` also needs `select-all.js` and `text-field-html.js`.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over one row | the user |
| Pressed | One row is held down | the user |
| Focus | Keyboard focus on one row | the user |
| Error | Required, and nothing is ticked | `required`, `error` |
| Disabled | Not interactive | `disabled` |

## Props for Checkbox

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | required | Visible label. Can include a link |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `description` | `ReactNode` | none | Text under the label |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36. In a group, set it on the group |
| `defaultChecked` | `boolean` | `false` | Initial state (uncontrolled) |
| `checked` | `boolean` | none | Controlled state. Use with `onChange` |
| `indeterminate` | `boolean` | `false` | Shows a line instead of a tick. Controlled by the prop |
| `error` | `string` | none | Error message. Shows until the prop is cleared. In a group, set it on the group |
| `disabled` | `boolean` | `false` | Disables the control |
| `required` | `boolean` | `false` | Blocks form submission until it's ticked. In a group, set it on the group |
| `onChange` | `(event) => void` | none | Called when it's toggled. Other checkbox attributes are passed through, such as `name` and `value` |
| `labels` | `{ empty }` | English | Overrides the built-in text, for translation |

Every `<input type="checkbox">` attribute works too, such as `name` and `value`.

## Props for CheckboxGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the group |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the label. It stays when an error shows |
| `children` | `Checkbox` | required | The checkboxes |
| `size` | `"small" \| "default"` | `"default"` | Height of each row: 32 or 36 |
| `error` | `string` | none | Error message. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables every option |
| `required` | `boolean` | `false` | Blocks form submission until at least one is ticked |
| `labels` | `{ optional, none }` | English | Overrides the built-in text, for translation |
| `selectAll` | `string` | none | Label of a checkbox that ticks all the others |
