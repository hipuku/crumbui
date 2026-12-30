# Spinner

Shows that something is loading, when the remaining time is unknown.

## Usage

- **Label:** Name what's loading in `label`. The label shows, unless `hideLabel` is set. Don't write “Please wait”. It doesn't say what's loading.
- **In a line:** Leave `size` as default. The label goes beside it. Don't use `large` in a line. It's taller than the words.
- **In an empty space:** Set `size` to large. The label goes underneath. Don't add your own words next to it. They're read out twice.
- **In a button:** Set `loading` on Button. It has its own spinner. Don't put a Spinner inside a Button.
- **Several things:** Use one for everything that loads together. Don't add one to every row.
- **Colour:** It takes the colour of the words around it. Don't set a colour on it. Set it on the text it belongs to.

Rules:

- Show the label for waits over a few seconds.
- If loading fails, replace the spinner with an error that says what to do next.

## Similar components

| Component | When to use it |
|---|---|
| Spinner | One part is loading, and the time left isn't known |
| Button `loading` | An action is running. It has its own spinner |
| Skeleton | A page or a list is loading, and its layout is known |
| Progress | The amount left is known, such as an upload |

## Behaviour

| When | What happens |
|---|---|
| Showing | It appears after a 360 ms delay, so a short wait shows no spinner |
| Finishing | The ring closes, then a tick draws |

- Don't add another delay before it shows.

## React (written and tested, not published)

```jsx
import { Spinner } from "crumbui"

<Spinner label="Loading feedback" />
```

## HTML

Needs `tokens.css` and `spinner.css`.

```html
<span class="crumb-spinner" role="status">
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle class="crumb-spinner-ring" cx="8" cy="8" r="6" pathLength="100"/>
    <circle class="crumb-spinner-close" cx="8" cy="8" r="6" pathLength="100"/>
    <path class="crumb-spinner-tick" d="M3.5 8.5 6.5 11.5 12.5 5" pathLength="100"/>
  </svg>
  <span class="crumb-spinner-label">Loading feedback</span>
</span>
```

## States

| State | When it happens | Set by |
|---|---|---|
| Loading | The line draws around the circle, then clears from its start | nothing |
| Done | The ring closes and a tick shows | `done` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label. Names what's loading |
| `size` | `"default" \| "large"` | `"default"` | Diameter: 16 or 24 |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `done` | `boolean` | `false` | Shows a tick when something finishes in place, such as saving. Update the label as well |
