# Badge

A short status or a number.

## Usage

- **Kind:** Set `variant` by what it means: `info` is new, `success` is finished, `warning` needs someone, `error` is wrong or late. Don't use the colours for categories, such as Brand and Print. Those are `neutral`.
- **Words:** One or two words that say what the colour means. Don't write a sentence. It stays on one line, and is cut short with three dots.
- **Number:** Pass it to `children` as a number, and say what it counts in `label`. Don't pass it as text, such as "12". `max` only works on a number.
- **Icon:** Pass `icon` with a word that says the same thing. Don't pass it without text. Screen readers skip it.
- **Pressing:** Use it to show something. Put a Button beside it to change it. Don't add `onClick`. It has no hover, and the keyboard can't reach it.
- **Changing:** Change `children` or `variant` on the same Badge. The new words move in. Don't give it a new `key` each time. It changes without moving.

Rules:

- Use it for the status of one thing, or for a number.
- A colour means the same thing everywhere: `info` is new, `success` is finished, `warning` needs someone, `error` is wrong or late. Everything else is `neutral`.
- The words always say what the colour means.
- Pass a number as `{12}`, not `12` or `"12"`, and give it a `label`.

## Similar components

| Component | When to use it |
|---|---|
| Badge | The state of one thing, or a number |
| Callout | It needs a sentence, or something has to be done |
| Button | It does something when it's pressed |

## Behaviour

| When | What happens |
|---|---|
| Changing status | The new text slides up into place, and the colour changes at the same time |
| Counting up | The new number slides up |
| Counting down | The new number slides down |
| Going over the maximum | Above `max`, a plus shows and the width stays the same |

- It's 24 high.
- If it's drawn again with a new `key`, it changes without moving.

## Screen readers

- Screen readers read `label` after the number, such as 12 new comments.

## React (written and tested, not published)

```jsx
import { Badge } from "crumbui"

<Badge variant="warning">In review</Badge>
<Badge variant="info" label="new comments">{12}</Badge>
```

## HTML

Needs `tokens.css` and `badge.css`. No script.

```html
<span class="crumb-badge" data-variant="warning"><span class="crumb-badge-text">In review</span></span>
```

- `data-count` is for a number.
- To show new words with movement, replace the text element with one that has `data-new="up"` or `data-new="down"`.

## States

This component has no states.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `children` | `string \| number` | Required | One or two words, or a number |
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "error"` | `"neutral"` | Status colour |
| `label` | `string` | none | Label for screen readers. Not visible. Says what the number counts |
| `max` | `number` | `99` | Highest number shown. Above it, shows a plus |
| `icon` | `ReactNode` | none | Icon before the text, 12 by 12 |
