# Text field

A single line of text, such as a name, an email, a password or a search.

## Usage

- `text`, `email`, `tel`, `url`: look the same. The type sets the keyboard on a phone, so don't use `text` for an email. For long answers, use Text area.
- `search`: has a search icon and a clear button. Escape also clears it. Don't add your own icon or clear button.
- `password`: has a button to show the password. Don't switch `type` to show it.

Any of them can have a `prefix` or `suffix`: fixed text before or after the entry, such as "https://" or "px".

Rules:

- Keep the label above the field. The label, the description and the error line up with the field's edge. Don't use the placeholder as the label, because it disappears when typing starts.
- `description` is for information needed before typing, such as "At least 12 characters". It goes under the field.
- An error takes the place of the description, and the description comes back when the error clears. They're separate props, so a field with no description can still show an error. Don't put an error in `description`: the field won't turn red, and screen readers won't hear it's wrong.
- Mark what's optional, not what's required.
- Put it on a card, not on the page background. The field's fill is too close to the page colour.
- Match the height of the button beside it. There is no large size. On a touch screen both sizes become 44, so use the default for phones too.
- Make the field about as wide as the answer.

## Similar components

| Component | When to use it | Example |
|---|---|---|
| Text field | The answer is one line of text | Brand name |
| Text area | The answer can be more than one line, such as feedback | Your feedback |
| Select | The answer is chosen from a list, such as months | Month it ends |

## Behaviour

| When | What happens |
|---|---|
| Typing | The fill gets lighter, and the edge turns blue. No error shows yet |
| Leaving the field | If the entry isn't valid, an error replaces the description |
| Fixing the error | The error goes as soon as the entry is valid, before leaving the field |
| Submitting it empty | The error shows only now. Focus moves to the first field with an error |
| Async validation passes | A spinner shows, then a green tick |
| Async validation fails | A spinner shows, then the error |
| Showing the password | A line draws across the eye, and the entry shows |
| Clearing a search | The cross fades in with the first letter. Pressing it empties the field |

- `validate` and `validateAsync` show and clear the error for you. Use `error` only when something else decides, such as a form library. It shows until you clear it, and doesn't stop the form from being sent.
- If `validateAsync` itself fails, such as offline, nothing shows, and it runs again the next time they leave the field. Always check again when the form is sent.
- Say how to fix the problem: "Add the ending, like mia@harbour.com", not "Invalid email".

## React (written and tested, not published)

```jsx
import { TextField } from "crumbui"

<TextField
  label="Client's email"
  type="email"
  description="They'll get a link to leave feedback."
  validate={value => !/@.+\..+/.test(value) && "Add the ending, like mia@harbour.com"}
/>
```

## HTML

Needs `tokens.css` and `text-field.css`. For errors, search and passwords it also needs `text-field-html.js`.

```html
<div class="crumb-field">
  <label class="crumb-field-label" for="email">Client's email</label>
  <div class="crumb-field-box">
    <input class="crumb-field-input" id="email" type="email" placeholder=" " aria-describedby="email-description">
  </div>
  <div class="crumb-field-note" data-kind="description" id="email-description" data-show><span><span>They'll get a link to leave feedback.</span></span></div>
  <div class="crumb-field-note" data-kind="error" id="email-error" aria-live="polite"></div>
</div>
```

```js
import { textField } from "./text-field-html.js"
textField(document.querySelector(".crumb-field"), { validate: value => !/@.+\..+/.test(value) && "Add the ending, like mia@harbour.com" })
```

## States

Every type has the same ones.

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over it | the user |
| Focus | The field has focus | the user |
| Error | The value is invalid | `validate`, `error` |
| Loading | Async validation is pending | `validateAsync`, `status` |
| Success | Async validation found no error | `validateAsync`, `status` |
| Disabled | Not interactive | `disabled` |
| Read-only | The text can be selected and copied, but not changed | `readOnly` |

An error always wins: the tick never shows beside one.

- `disabled`: isn't sent with the form. Explain why nearby.
- `readOnly`: is sent with the form.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the field |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the field. An error replaces it |
| `placeholder` | `string` | none | Shown while the field is empty. It doesn't replace the label |
| `type` | `"text" \| "search" \| "password" \| "email" \| "tel" \| "url"` | `"text"` | Native input type. Search adds a clear button. Password adds a show button |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36 |
| `icon` | `ReactNode` | none | An icon before the text. Search has its own |
| `prefix` | `string` | none | Fixed text before the value, such as "https://" |
| `suffix` | `string` | none | Fixed text after the value, such as "px" |
| `validate` | `(value) => string \| undefined` | none | Returns an error message, or undefined if the value is valid. Called on blur |
| `validateAsync` | `(value) => Promise<string \| undefined>` | none | Async version of `validate`, for server checks. Shows the loading and success states |
| `error` | `string` | none | Error message, instead of `validate`. Shows until the prop is cleared |
| `status` | `"loading" \| "success"` | none | Shows the loading or success state, instead of `validateAsync` |
| `disabled` | `boolean` | `false` | Disables the field |
| `readOnly` | `boolean` | `false` | Makes the value read-only. It can still be selected and copied |
| `required` | `boolean` | `false` | Blocks form submission while the field is empty |
| `onChange` | `(event) => void` | none | Called on every change. Other input attributes are passed through, such as `name`, `value` and `autoComplete` |
| `labels` | `{ optional, clear, show, hide, loading, success }` | English | Overrides the built-in text, for translation |
| `defaultValue` | `string` | none | Initial value (uncontrolled) |
| `value` | `string` | none | Controlled value. Use with `onChange` |

Every `<input>` attribute works too, such as `name`, `value` and `autoComplete`.
