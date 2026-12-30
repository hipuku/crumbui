# Text area

Several lines of text, such as feedback, a description or a message.

## Usage

- **Height:** Set `rows` to the length of a usual answer. It grows from there. Don't set `rows` to 1. It looks like a Text field, but Return starts a new line.
- **Growing:** It grows by itself, then scrolls after `maxRows`. Don't set a height in your own CSS. It stops the field from growing.
- **Limit:** Pass `characterLimit`. The count and the error are built in. Don't use `maxLength`. It cuts pasted text without a warning.
- **Optional:** Pass `optional`. It adds the word beside the label. Don't write "(optional)" in the label, or mark the required ones with a star.
- **Error:** Pass `validate`, for rules of your own. Don't check the length there. `characterLimit` does it, with its own error.
- **Background:** Put it on a card. Don't put it straight on the page. The field's fill is too close to the page colour.

Rules:

- Keep the label above the field. Don't use the placeholder as the label, because it disappears when typing starts.
- Set a `characterLimit` only when there's a reason, such as space on a printed card. If it's short, say so in `description`.
- An error takes the place of the description, and the description comes back when the error clears.
- Return starts a new line. It doesn't submit the form.
- It has no resize handle.

## Similar components

| Component | When to use it |
|---|---|
| Text area | The answer can be more than one line, such as feedback |
| Text field | The answer is one line of text |
| Select | The answer is chosen from a list, such as months |

## Behaviour

| When | What happens |
|---|---|
| Typing | The fill gets lighter, and the edge turns blue. The height follows the text, one line at a time |
| Reaching the last line | After `maxRows`, it stops growing and scrolls |
| Getting near the limit | With `characterLimit`, a count fades in for the last fifth of the characters |
| Going over the limit | Typing isn't blocked. The count turns red, and the error shows on leaving the field |
| Leaving the field | If `validate` finds a problem, its error replaces the description |
| Submitting it empty | The error shows only now, and goes once something is typed. Focus moves to the first field with an error |

- `validate` shows and clears the error for you. Use `error` only when something else decides, such as a form library or your server. It shows until you clear it, and doesn't stop the form from being sent.
- Screen readers hear the count when typing pauses.

## React (written and tested, not published)

```jsx
import { TextArea } from "crumbui"

<TextArea label="Your feedback" description="The studio sees this straight away" characterLimit={500} />
```

## HTML

Needs `tokens.css`, `text-field.css` and `text-area.css`.

```html
<div class="crumb-field crumb-text-area">
  <label class="crumb-field-label" for="feedback">Your feedback</label>
  <div class="crumb-field-box">
    <textarea class="crumb-field-input" id="feedback" rows="3" placeholder=" " aria-describedby="feedback-description"></textarea>
  </div>
  <div class="crumb-field-note" data-kind="description" id="feedback-description" data-show><span><span>The studio sees this straight away</span></span></div>
  <div class="crumb-field-note" data-kind="error" id="feedback-error" aria-live="polite"></div>
</div>
```

```js
import { textArea } from "./text-area-html.js"
textArea(document.querySelector(".crumb-text-area"), { limit: 500 })
```

For a different height, set `style="--rows:5; --max:12"` on the outer element. After setting the value in code, call the `refresh()` that `textArea` returns.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over it | the user |
| Focus | The field has focus | the user |
| Error | The value is invalid | `validate`, `error` |
| Near the limit | The last fifth of the characters | `characterLimit` |
| Over the limit | Too long, while still typing | `characterLimit` |
| Disabled | Not interactive | `disabled` |
| Read-only | The text can be selected and copied, but not changed | `readOnly` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the field |
| `hideLabel` | `boolean` | `false` | Visually hides the label and the count. Screen readers still read them |
| `optional` | `boolean` | `false` | Shows “Optional” beside the label |
| `description` | `ReactNode` | none | Text under the field. An error replaces it |
| `placeholder` | `string` | none | Shown while the field is empty. It doesn't replace the label |
| `rows` | `number` | `3` | Minimum number of lines |
| `maxRows` | `number` | `10` | Maximum number of lines before it scrolls |
| `defaultValue` | `string` | none | Initial value (uncontrolled) |
| `value` | `string` | none | Controlled value. Use with `onChange` |
| `size` | `"small" \| "default"` | `"default"` | Font size and corner radius |
| `validate` | `(value) => string \| undefined` | none | Returns an error message, or undefined if the value is valid. Called on blur |
| `error` | `string` | none | Error message, instead of `validate`. Shows until the prop is cleared |
| `disabled` | `boolean` | `false` | Disables the field |
| `readOnly` | `boolean` | `false` | Makes the value read-only. It can still be selected and copied |
| `required` | `boolean` | `false` | Blocks form submission while the field is empty |
| `onChange` | `(event) => void` | none | Called on every change. Other textarea attributes are passed through, such as `name` and `value` |
| `labels` | `{ optional, left, over, tooLong }` | English | Overrides the built-in text, for translation |
| `characterLimit` | `number` | none | Maximum number of characters. Adds a count and an error |

Every `<textarea>` attribute works too, such as `name` and `value`.
