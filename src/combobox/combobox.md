# Combobox

Finding one option in a long list by typing, such as a client, a city or a country.

## Usage

- **Length:** More than 15 options, such as clients or cities. Don't use it for a few options. Select needs no typing.
- **Prompt:** Say what to choose, such as "Choose a client". Don't use it as a search box. Text that isn't in the list is an error. Use a search Text field.
- **Answers:** The answer has to be in the list. Don't use it to add new answers. They're an error, and nothing gets sent. Use Text field.
- **Loading:** Have all the options on the page from the start. Up to 1,000 is fine. Don't load them while people type. That isn't supported yet.
- **Changes:** `onChange` runs once an option is chosen. Don't use it to follow each letter. It doesn't run while people type.
- **One answer:** Only one option can be chosen. Don't pass `multiple`. It isn't supported yet.

Rules:

- Keep the label above the field. Hide it only for a filter whose placeholder explains it.
- Put options in the order people expect, usually A to Z.
- Mark what's optional, not what's required.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Combobox | One of more than 15 options, such as clients or cities |
| Select | One of about 5 to 15 options, such as months |
| Text field | Any answer, not only ones from a list |

## Behaviour

| When | What happens |
|---|---|
| Opening it | The arrow flips, and the list moves down from the field. With no room below, it moves up |
| Typing a word | The list gets shorter. It looks at the start of every word, then inside words if nothing starts that way |
| Typing several words | Each one starts a word, so "ha sw" finds Harbour Swim Club |
| Leaving out accents | Accents and capitals aren't needed. "cafe" finds Café Lune |
| Finding nothing | The list says so, and the entry stays |
| Choosing | The name fills the field, and the tick draws while the list fades out |
| Leaving the field | A full name is chosen, even without pressing it. Anything else stays, with an error |
| Submitting it empty | The error shows only now, and goes once something is typed. Focus moves to the first field with an error |

- `required` shows and clears the error for you. Use `error` only when something else decides, such as a form library or your server. It shows until you clear it, and doesn't stop the form from being sent.
- The first match is highlighted, so Return chooses it.
- An empty field clears the choice. A field with an error has no value until it's corrected.

## Keyboard

| Key | Closed | Open |
|---|---|---|
| Letters | Opens the list and finds matches | Finds matches |
| Down, Up | Opens the list | Moves the highlight |
| Return | Submits the form | Chooses the highlighted option |
| Tab | Moves on | Chooses the highlighted option and moves on |
| Escape | | Closes the list and puts back the last choice |

## React (written and tested, not published)

```jsx
import { Combobox } from "crumbui"

<Combobox label="Client" placeholder="Choose a client" name="client" required>
  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
</Combobox>
```

The props are the same as Select's, so one can replace the other. `value`, `defaultValue` and `onChange` work the same as on a `<select>`, and `onChange` runs when an option is chosen, not on every letter.

All the options have to be on the page. Loading them from a server while people type isn't supported yet.

## HTML

The same HTML as Select, plus the class `crumb-combobox`. Needs `tokens.css`, `text-field.css`, `select.css` and `combobox.css`.

```html
<div class="crumb-field crumb-select crumb-combobox">
  <label class="crumb-field-label" for="client">Client</label>
  <div class="crumb-field-box">
    <select class="crumb-field-input" id="client" name="client" required>
      <option value="" hidden>Choose a client</option>
      <option value="1">Alder Street Bakery</option>
      <option value="2">Bright Dental</option>
    </select>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>
  </div>
  <div class="crumb-field-note" data-kind="error" id="client-error" aria-live="polite"></div>
</div>
```

```js
import { combobox } from "./combobox-html.js"
combobox(document.querySelector(".crumb-combobox"))
```

`combobox-html.js` also needs `combo-list.js`, `select-list.js` and `text-field-html.js`. Without them, the field is a normal select.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | Nothing is chosen, so the placeholder shows | nothing |
| Chosen | An option has been chosen | `value`, `defaultValue` |
| Hover | The pointer is over it | the user |
| Focus | The field has focus | the user |
| Open | The list is filtered. Matching letters stay dark | the user |
| No matches | No option matches the text | the user |
| Error | The value is invalid | `required`, `error` |
| Disabled | Not interactive | `disabled` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the field |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it. |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the field. An error replaces it |
| `placeholder` | `string` | none | Shown while nothing is chosen, such as "Choose a client" |
| `children` | `<option> \| <optgroup>` | required | Native option and optgroup elements |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36 |
| `error` | `string` | none | Error message. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables the field |
| `required` | `boolean` | `false` | Blocks form submission until an option is chosen |
| `defaultValue` | `string` | none | Initial value (uncontrolled) |
| `value` | `string` | none | Controlled value. Use with `onChange` |
| `onChange` | `(event) => void` | none | Called when an option is chosen, not on every keystroke. Other select attributes are passed through, such as `name` |
| `labels` | `{ optional, empty, missing, none, count }` | English | Overrides the built-in text, for translation |

Every `<select>` attribute works too. `multiple` isn't supported.
