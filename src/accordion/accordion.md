# Accordion

Rows that open to show more.

## Usage

- **Title:** Say what's inside in `title`, or ask what it answers. Don't put a Link or a Button in `title`. Pressing it would open the row as well.
- **Single:** Set `type` to single when each part is read by itself. Don't set `defaultOpen` on several with it. Only the first stays open.
- **Dividers:** Set `dividers` when what's inside is long. Don't put a Divider between the items. There would be two lines.
- **In a Card:** Set the Card's `padding` to `wide`. The titles line up with everything else on it. Don't use the default one. The hover colour almost touches the edge.
- **Heading level:** Set `level` to one below the heading above it. Don't choose it for its size. The titles look the same at every level.
- **Disabled:** Set `disabled` on one that can be opened at other times, and say why nearby. Don't use it for one that never has anything inside. Leave it out.

Rules:

- Use it for several short parts when most people only need one or two.
- If most people need to read all of it, leave it open.
- Don't hide something people have to see, such as an error or a price.
- Don't put an accordion inside an accordion.

## Similar components

| Component | When to use it |
|---|---|
| Accordion | Several short parts, and most people only need one or two |
| Tabs | Parts people switch between. One is always open |
| Card | Most people need to read all of it |

## Behaviour

| When | What happens |
|---|---|
| Opening | The content slides down and the arrow flips |
| Closing | The content slides up, slightly faster than it opens |
| Opening another | The first item stays open |
| Single | With `type` set to single, the open item closes as another opens |

- The whole row can be pressed. It's at least 44 high.
- Long words break onto the next line.
- In Chrome and Edge, searching the page finds words in closed rows and opens them.
- In older browsers, rows open and close without sliding.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves between rows, and through controls inside open ones |
| Space or Return | Opens or closes the item |

## React (written and tested, not published)

```jsx
import { Accordion, AccordionItem } from "crumbui"

<Accordion>
  <AccordionItem title="Who can see my files?" defaultOpen>
    Only people you've shared them with.
  </AccordionItem>
  <AccordionItem title="How many rounds of feedback are there?">
    As many as you agree with the client.
  </AccordionItem>
</Accordion>
```

## HTML

Needs `tokens.css` and `accordion.css`. No script.

```html
<div class="crumb-accordion">
  <details class="crumb-accordion-item">
    <summary class="crumb-accordion-row">
      <h3 class="crumb-accordion-title">Who can see my files?</h3>
      <!-- the arrow -->
    </summary>
    <div class="crumb-accordion-inside">Only people you've shared them with.</div>
  </details>
</div>
```

- For one at a time, give every `details` in it the same `name`.
- `data-dividers` on `.crumb-accordion` adds hairlines.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | Items are closed | nothing |
| Open | The content is visible | `defaultOpen` |
| Hover | The pointer is over the row | the user |
| Pressed | The row is being pressed | the user |
| Focus | Keyboard focus | the user |
| Disabled | Can't be opened | `disabled` |

## Props for Accordion

| Name | Type | Default | Description |
|---|---|---|---|
| `type` | `"single" \| "multiple"` | `"multiple"` | How many items can be open at once |
| `children` | `AccordionItem` | required | AccordionItem elements |
| `dividers` | `boolean` | `false` | Lines between the items |
| `level` | `2 \| 3 \| 4` | `3` | Heading level of the titles |

## Props for AccordionItem

| Name | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | required | Heading of the item |
| `children` | `ReactNode` | required | Content shown when it's open |
| `defaultOpen` | `boolean` | `false` | Open on first render |
| `disabled` | `boolean` | `false` | Prevents opening |
| `onOpenChange` | `(open) => void` | none | Called after it opens or closes |
