# Select

Choosing one option from a list, such as a role, a month or a status.

## Usage

- **Length:** About 5 to 15 options, such as months. Don't use it for more than 15. Combobox finds an option by typing any word in it.
- **Prompt:** Pass `placeholder` when there's no safe default. Don't add an empty option for it. People could choose it, and it would show in the list.
- **Groups:** Put related options in an `optgroup`. Don't use a disabled option as a title. It looks like an option that can't be chosen.
- **Hidden label:** Pass `hideLabel` for a filter whose options explain it. Don't use `placeholder` as the label. It's gone once something is chosen.
- **One answer:** Only one option can be chosen. Don't pass `multiple`. It isn't supported. Use Checkbox.
- **Background:** Put it on a card. Don't put it straight on the page. The field's fill is too close to the page colour.

Rules:

- For 2 to 4 options, use Radio. For a list of actions, such as Rename and Delete, use Menu.
- Don't pick the first option for people when there's no safe default.
- Start each option with the word that's different, so typing a letter finds it. Write "Viewer", not "Can view".
- Put options in the order people expect: months in order, sizes from small to large, names from A to Z.
- Mark what's optional, not what's required.

## Similar components

| Component | When to use it |
|---|---|
| Select | One of about 5 to 15 options, such as months |
| Combobox | One of more than 15 options, found by typing |
| Radio | One of 2 to 4 options, all visible |
| Menu | A list of actions, such as Rename and Delete |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The arrow flips, and the list moves down from the field. With no room below, it moves up |
| Moving through the list | The highlight slides from one option to the next |
| Typing a letter | It finds an option by its first letters. J finds Jess, and J again finds Jon |
| Choosing | The tick draws on the new choice while the list fades out |
| A long list | It scrolls after eight options. Half of one shows at the end, so it's clear there's more |
| Moving to another group | The highlight fades out of one group, and into the next |
| Submitting it empty | The error shows only now. Focus moves to the first field with an error |
| Fixing the error | The error goes as soon as an option is chosen |

- `required` shows and clears the error for you. Use `error` only when something else decides, such as a form library or your server. It shows until you clear it, and doesn't stop the form from being sent.
- The list shows eight and a half rows at most, and is at least as wide as the field.
- Phones and tablets open their own list.

## Keyboard

| Key | Closed | Open |
|---|---|---|
| Space or Return | Opens the list | Chooses the highlighted option |
| Down, Up | Opens the list | Moves the highlight |
| Letters | Opens the list and finds an option | Finds an option |
| Home, End | | Goes to the first or last option |
| Tab | Moves on | Chooses the option and moves on |
| Escape | | Closes without changing anything |

## React (written and tested, not published)

```jsx
import { Select } from "crumbui"

<Select label="Role" placeholder="Choose a role" name="role" required>
  <option value="viewer">Viewer</option>
  <option value="commenter">Commenter</option>
  <option value="approver">Approver</option>
</Select>
```

Use `<optgroup label="Brand">` for groups. `value`, `defaultValue` and `onChange` work the same as on a `<select>`.

## HTML

Needs `tokens.css`, `text-field.css` and `select.css`.

```html
<div class="crumb-field crumb-select">
  <label class="crumb-field-label" for="role">Role</label>
  <div class="crumb-field-box">
    <select class="crumb-field-input" id="role" name="role" required>
      <option value="" hidden>Choose a role</option>
      <option value="viewer">Viewer</option>
      <option value="commenter">Commenter</option>
    </select>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>
  </div>
  <div class="crumb-field-note" data-kind="error" id="role-error" aria-live="polite"></div>
</div>
```

```js
import { select } from "./select-html.js"
select(document.querySelector(".crumb-select"))
```

`select-html.js` also needs `select-list.js` and `text-field-html.js`. Without them, the field looks the same and opens the browser's own list.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | Nothing is chosen, so the placeholder shows | nothing |
| Chosen | An option has been chosen | `value`, `defaultValue` |
| Hover | The pointer is over it | the user |
| Focus | Keyboard focus, or just used | the user |
| Open | The list is showing. A tick marks the chosen option | the user |
| Open, no room below | The list opens above the field | the user |
| Error | The value is invalid | `required`, `error` |
| Disabled | Not interactive | `disabled` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the field |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the field. An error replaces it |
| `placeholder` | `string` | none | Shown while nothing is chosen. Without it, the first option is chosen |
| `children` | `<option> \| <optgroup>` | required | Native option and optgroup elements |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36 |
| `error` | `string` | none | Error message. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables the field |
| `required` | `boolean` | `false` | Blocks form submission until an option is chosen |
| `defaultValue` | `string` | none | Initial value (uncontrolled) |
| `value` | `string` | none | Controlled value. Use with `onChange` |
| `onChange` | `(event) => void` | none | Called when an option is chosen. Other select attributes are passed through, such as `name` |
| `labels` | `{ optional, empty }` | English | Overrides the built-in text, for translation |

Every `<select>` attribute works too. `multiple` isn't supported.
