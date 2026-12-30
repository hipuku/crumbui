# Callout

A message that stays on the page, beside the content it refers to. Some kits call it Alert.

## Usage

- **Variant:** Set `variant` by what it means: `info` is new, `success` worked, `warning` needs someone, `error` is wrong. Don't choose one because its colour suits the page.
- **One at a time:** Show the most important one. Don't stack several. People skip them all.
- **Button:** Pass one small Button to `action`. Don't use a primary or danger Button. It competes with the page's main action.
- **Closing:** It has no cross. For something people only read once, pass a Got it Button to `action`. Don't use it for something that just happened. Use Toast.
- **Appearing later:** Set `role` to status on one that appears after the page has loaded, or to alert if it's an error. Screen readers then read it out. Don't set it on one that was there from the start.
- **Icon:** Each variant has its own. Pass another to `icon`, or false for none. Don't pass one with its own colours. It takes the colour of the words.

Rules:

- Say what happened, then what to do. If there's something to do, add a button for it.
- `neutral` is for everything that's none of the other four.

## Similar components

| Component | When to use it |
|---|---|
| Callout | Something people need to know while they're here. It stays |
| Toast | Something that just happened. It goes away by itself |
| Text field `error` | One field is wrong |
| Dialog | It has to be answered before anything else |

## Behaviour

| When | What happens |
|---|---|
| Appearing later | With `role` set, it makes room for itself, then its words fade in |
| In a narrow space | The button goes under the words |

- As wide as the space it's in. The words are 16 from its edge.

## Screen readers

- One that's there when the page loads is read in its place, like any text.
- With `role="status"`, it's read out when it appears, after a pause. `role="alert"` interrupts, so it's for errors.

## React (written and tested, not published)

```jsx
import { Callout, Button } from "crumbui"

<Callout variant="warning" title="2 files need your approval" action={<Button size="small">Review</Button>}>
  The client can't see them until you do.
</Callout>
```

## HTML

Needs `tokens.css` and `callout.css`, and `button.css` if it has a button. No script.

```html
<div class="crumb-callout" data-variant="warning">
  <div class="crumb-callout-row">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7.13 2.75a1 1 0 0 1 1.74 0l5.25 9.25a1 1 0 0 1-.87 1.5H2.75a1 1 0 0 1-.87-1.5zM8 6.25v3M8 11.25v.01" /></svg>
    <div class="crumb-callout-words">
      <p class="crumb-callout-title">2 files need your approval</p>
      <div class="crumb-callout-text">The client can't see them until you do.</div>
    </div>
    <div class="crumb-callout-end"><!-- a small Button --></div>
  </div>
</div>
```

The icon for each variant is in `icons.js`. Leave the `svg` out for none.

If it appears later, add `role="status"` or `role="alert"`.

## States

This component has no states.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | none | Heading |
| `children` | `ReactNode` | none | Body text |
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "error"` | `"neutral"` | Status, shown by colour and icon |
| `icon` | `ReactNode` | `true` | Each variant has its own. Pass another to replace it, 16 by 16, or false for none |
| `action` | `ReactNode` | none | A small Button, at the end |
| `role` | `"status" \| "alert"` | none | For one that appears after the page has loaded. Screen readers read it out, and it makes room for itself. Use alert for errors |
