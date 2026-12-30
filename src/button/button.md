# Button

Runs an action and shows its progress.

## Usage

- `primary`: the main action, once per view. Don't put two in one view. Make the others `secondary` or `ghost`.
- `secondary`: all other actions. This is the default. Don't swap it for `ghost` to save space: ghost has no background until hover, so it can look like plain text.
- `ghost`: small or repeated actions, such as Cancel, Undo or a row of icons. Don't use it to open a page. Use Link.
- `danger`: the confirmation step of an action that can't be undone. Don't use it on the button that opens the confirmation. That one is `secondary`.

Rules:

- Label it with a verb that names the action: "Delete brand", not "OK" or "Yes".
- Keep labels short. One that doesn't fit goes onto a second line.
- An icon-only button always needs an `aria-label`.
- Pass `action` instead of building a loading state or changing the label to "Sending…". The button shows the loading and success states, and keeps its width.
- Use `fullWidth` on phones and in narrow forms, such as signing in. On a wide page, let the label set the width. It does nothing on an icon-only button.
- If an action fails, throw an error with a message that says what to do next. It appears under the button.

## Similar components

A button does something here. A link goes somewhere else.

| Component | When to use it | Example |
|---|---|---|
| Button, `primary` | It does something here, and it's the main action | "Send feedback" |
| Button, `ghost` | It does something here, and it's a small action. The background appears on hover | "Reply" |
| Link | It goes to another page. It's always underlined | "See all feedback" |

## Behaviour

| When | What happens |
|---|---|
| Holding it down | It scales down and loses its shadow |
| Taking a while | With `action`, a ring replaces the label after 150 ms, and stays for at least 500 ms. The width stays the same |
| Finishing | The ring closes, and a tick shows for 1.2 seconds. Then the label returns |
| Finishing at once | No ring shows, only the tick |
| Failing | The label returns, and the error shows underneath until the next press |
| Pressing it while it loads | Nothing happens. Keyboard focus stays on the button |

## React (written and tested, not published)

```jsx
import { Button } from "crumbui"

<Button variant="primary" action={sendFeedback}>Send feedback</Button>

{/* In another language */}
<Button action={save} labels={{ loading: "Wird gespeichert", success: "Gespeichert" }}>Speichern</Button>
```

- For a fault in the code, people see the built-in words, and the error goes to the console.
- With `type="submit"` and `action`, the action runs only when the form is filled in correctly.

### When a button's only job is to open a page

Some main actions open a page, such as "Start a project". Give the button an `href`. It looks the same, but it's a real link, so people can open it in a new tab. Never open a page with `onClick`.

```jsx
<Button variant="primary" href="/projects/new">Start a project</Button>
<Button variant="primary" linkAs={RouterLink} to="/projects/new">Start a project</Button>
```

- It can't have `action`, `loading` or `disabled`.
- To open a new tab, use `newTab`, not `target`. It tells screen readers. To show it as well, add an arrow with `iconAfter`. Its words are `newTab` in `labels`.

## HTML

Needs `tokens.css` and `button.css`.

```html
<button class="crumb-button" data-variant="primary">
  <span class="crumb-button-label">Send feedback</span>
</button>

<a class="crumb-button" data-variant="primary" href="/projects/new">
  <span class="crumb-button-label">Start a project</span>
</a>
```

- Full width: `data-full-width` on the button.
- Icon only: `data-icon-only`, and an `aria-label`.
- New tab: add `target="_blank"` and `rel="noreferrer"`, and `<span class="crumb-button-note"> (opens in a new tab)</span>` after it.
- The loading and success states: `runButton`, in `button-html.js`. It throws if the action fails, so show the error under the button.
- Other languages: pass `loading` and `success` to `runButton`.
- Screen readers hear `loading` and `success`. To announce them your own way, pass `say`, a function that gets the words.

```js
import { runButton } from "./button-html.js"
runButton(document.querySelector(".crumb-button"), sendFeedback, { loading: "Sending", success: "Sent" })
```

## States

Every variant has the same ones.

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over it | the user |
| Pressed | It's held down | the user |
| Focus | Keyboard focus | the user |
| Loading | The action is pending | `action`, `loading` |
| Success | The action resolved | `action` |
| Error | The action threw an error | `action` |
| Disabled | Not interactive | `disabled` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | none | Label text. Wraps when it doesn't fit |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger"` | `"secondary"` | Visual style, by importance |
| `size` | `"small" \| "default" \| "large"` | `"default"` | Height: 32, 36 or 44 |
| `fullWidth` | `boolean` | `false` | Fills the container's width. Ignored on icon-only buttons |
| `iconBefore` | `ReactNode` | none | An icon before the label. With no label, add an `aria-label` |
| `iconAfter` | `ReactNode` | none | An icon after the label |
| `loading` | `boolean` | `false` | Controlled loading state |
| `disabled` | `boolean` | `false` | Disables the button |
| `action` | `() => unknown` | none | Called on press. Sets the loading, success and error states from the returned promise |
| `onClick` | `(event) => void` | none | Called on press. Doesn't set the loading, success or error state. Other button attributes are passed through, such as `type` and `id` |
| `labels` | `{ loading, success, error, newTab }` | English | Overrides the built-in text, for translation |

Any other `<button>` attribute works too, such as `onClick`, `type`, `id` and `ref`.
