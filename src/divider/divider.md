# Divider

A thin line between things you read.

## Usage

- **Between:** Put it between things people read, one after another. Don't add one above the first or below the last.
- **Space:** Set the space around it yourself, the same on both sides. It's usually 16. Don't leave it out. Divider has none of its own, so it touches the words.
- **In a row:** Set `orientation` to `vertical` between things in a row. It's as high as the row. Don't pass `label` with it. It doesn't show.
- **Word on it:** Pass one word to `label`, such as or, or a date. Don't use it as a heading. Screen readers don't read it as one.
- **Built-in lines:** Leave the lines to Table, Menu and Accordion. They draw their own. Don't put a Divider inside them. There would be two lines.
- **Lists:** Use only space between rows that people scan and open. Don't put a Divider between every row. The lines are louder than the names.

Rules:

- Use space first. Add a line between things people read one after another, such as comments.
- Use a word on it when it says how the two sides relate, such as "or" or a date.
- Set `decorative` to false only if it separates two topics.

## Similar components

| Component | When to use it |
|---|---|
| Divider | Things people read, one after another |
| Card | Separate things, with several parts each |
| Accordion `dividers` | Longer parts, and people only open the ones they need |

## Behaviour

- It has no space of its own. Give it the same space on both sides, usually 16.
- It's as wide as its space. A vertical one is as high as the row.

## Screen readers

- Screen readers skip it, unless `decorative` is false.

## React (written and tested, not published)

```jsx
import { Divider } from "crumbui"

<Divider />
<Divider label="or" />
<Divider orientation="vertical" />
```

## HTML

Needs `tokens.css` and `divider.css`. No script.

```html
<div class="crumb-divider" aria-hidden="true"></div>
<div class="crumb-divider" data-label="center">or</div>
<div class="crumb-divider" data-orientation="vertical" aria-hidden="true"></div>
```

## States

This component has no states.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Direction of the line |
| `label` | `string` | none | Visible label, on the line. Horizontal only |
| `labelPosition` | `"center" \| "start"` | `"center"` | Position of the label |
| `decorative` | `boolean` | `true` | Hides it from screen readers. Set to false if it separates two topics |
