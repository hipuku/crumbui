# Radio

Choosing only one of a few options, all of them visible.

## Usage

- **Length:** 2 to 4 options, all visible. Don't use it for more. Select takes up one line.
- **Column:** Options go one under another. The dot moves up or down between them. Don't put them in a row with your own CSS. Use Segmented control.
- **No answer:** Add an option for it, such as "Any time". Don't count on people clearing it. Pressing a chosen option again does nothing.
- **First choice:** Set `defaultValue` on RadioGroup, if one suits most people. Don't set `checked` or `defaultChecked` on a Radio. The group ignores them.
- **Description:** Pass `description` to a Radio to explain that option. Don't explain one option in the group's `description`. That's for all of them.
- **Space:** Leave 12 clear on both sides. The hover colour reaches past the words. Don't put it right against an edge. The hover colour gets cut off.

Rules:

- The group's label is the question: "Who can see this project".
- Choose one in advance only if it suits most people and is safe if missed. Otherwise start with nothing chosen.
- Mark what's optional, not what's required.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Radio | Only one of 2 to 4 options, all visible |
| Select | Only one of about 5 to 15 options |
| Checkbox | Any number of options |
| Segmented control | Switching a view, such as day, week and month |

## Behaviour

| When | What happens |
|---|---|
| Choosing the first time | The blue fades in, and the dot grows |
| Changing the choice | The dot leaves towards the new option, and arrives there from the same side |
| Pressing it again | It stays chosen. A choice can't be cleared |
| Skipping a disabled one | It can't be chosen, and the arrow keys go past it |
| Submitting it empty | The circles turn red, and the error slides in under the last option |
| Fixing the error | The error goes as soon as one is chosen |

- `required` shows and clears the error for you. Use `error` only when something else decides, such as a form library or your server. It shows until you clear it, and doesn't stop the form from being sent.

## Keyboard

| Key | Does |
|---|---|
| Down, Up | Moves to another option and chooses it |
| Tab | Moves to the chosen option, or to the first one. Then moves out of the group |
| Space | Chooses the option in focus, when nothing is chosen yet |

## React (written and tested, not published)

```jsx
import { Radio, RadioGroup } from "crumbui"

<RadioGroup label="Who can see this project" name="access" defaultValue="studio">
  <Radio label="Only me" value="me" />
  <Radio label="My studio" value="studio" />
  <Radio label="Anyone with the link" value="link" description="They don't need to sign in" />
</RadioGroup>
```

`onValueChange` runs with the value that was chosen. Use it with `value` to keep the choice yourself. A Radio has to be inside a RadioGroup.

## HTML

The same HTML as a Checkbox group, plus the classes `crumb-radio-group` and `crumb-radio`. The box is an empty span. Needs `tokens.css`, `text-field.css`, `checkbox.css` and `radio.css`. Give every option the same `name`.

```html
<fieldset class="crumb-field crumb-checkbox-group crumb-radio-group">
  <legend class="crumb-field-label">Who can see this project</legend>
  <div class="crumb-checkbox crumb-radio">
    <label class="crumb-checkbox-row">
      <input type="radio" class="crumb-checkbox-input" name="access" value="me" required>
      <span class="crumb-checkbox-box" aria-hidden="true"></span>
      <span class="crumb-checkbox-words"><span>Only me</span></span>
    </label>
  </div>
  <div class="crumb-checkbox crumb-radio">
    <label class="crumb-checkbox-row">
      <input type="radio" class="crumb-checkbox-input" name="access" value="studio" required>
      <span class="crumb-checkbox-box" aria-hidden="true"></span>
      <span class="crumb-checkbox-words"><span>My studio</span></span>
    </label>
  </div>
  <div class="crumb-field-note" data-kind="error" id="access-error" aria-live="polite"></div>
</fieldset>
```

Choosing works without a script. For errors:

```js
import { radioGroup } from "./radio-html.js"
radioGroup(document.querySelector(".crumb-radio-group"))
```

`radio-html.js` also needs `text-field-html.js`.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over one row | the user |
| Pressed | One row is held down | the user |
| Focus | Keyboard focus on the chosen option | the user |
| Error | Required, and nothing is chosen | `required`, `error` |
| Disabled | No option is interactive | `disabled` |

## Props for RadioGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the options |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the label. It stays when an error shows |
| `children` | `Radio` | required | The options, 2 to 4 |
| `size` | `"small" \| "default"` | `"default"` | Height of each row: 32 or 36 |
| `error` | `string` | none | Error message. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables every option |
| `required` | `boolean` | `false` | Blocks form submission until an option is chosen |
| `name` | `string` | auto-generated | Form field name |
| `onValueChange` | `(value) => void` | none | Called when an option is chosen |
| `labels` | `{ optional, none }` | English | Overrides the built-in text, for translation |
| `defaultValue` | `string` | none | Initial value (uncontrolled). Without it, nothing is chosen |
| `value` | `string` | none | Controlled value. Use with `onValueChange` |

## Props for Radio

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `ReactNode` | required | Visible label |
| `value` | `string` | required | Value submitted with the form |
| `description` | `ReactNode` | none | Text under the label |
| `disabled` | `boolean` | `false` | Disables this option |
