# Card

A surface for things that belong together.

## Usage

- **Shadow:** Pass `href` or `onClick` when the card opens something. It adds the shadow. Don't add a shadow to one that's only for reading. It looks like it can be pressed.
- **Buttons on it:** On a card that opens something, put Buttons in `extra` or `actions`. They still work on their own. Don't put them in `children`. The card's link covers them.
- **Inside it:** Separate things with space. It puts 16 between its parts. Don't put a Card inside a Card.
- **Padding:** Set `padding` to `wide` for a Table or an Accordion. Don't use the default one for them. Their hover colour almost touches the edge.
- **Picture:** Pass it to `media`. It sits 8 from the edges, and its corners follow the card's. Don't put it in `children`. It has square corners there, and sits under the title.
- **Main button:** Pass Buttons to `actions`, with the main one last. They stay at the bottom, whatever the card's height. Don't use two primary Buttons on one card.

Rules:

- Use it for one thing with several parts, such as a file or a project.
- For many of the same thing, use Table, or a list with space between the rows.
- A shadow means it opens something. Without `href` or `onClick`, it's flat.
- Don't add an arrow or a link inside a card that opens something. The whole card is the link.
- It needs a `title` if it opens something.
- With several cards in a list, set `as` to `li` or `article`.

## Similar components

| Component | When to use it |
|---|---|
| Card | One thing with several parts, such as a file or a project |
| Table | Many of the same thing, to compare |
| Accordion | Several parts, and people only need one or two |

## Behaviour

| When | What happens |
|---|---|
| Hovering | The card rises and the shadow deepens. The text doesn't change colour |
| Pressing it | The card moves back down and darkens, then opens the link |
| Pressing a button on it | Only the button responds. The card doesn't open |
| Using the keyboard | Tab moves to the card, then to its buttons |

- It has 16 on every side and between its parts. With wide padding, 24 on every side.
- A picture at the top is 8 from the edges, with a corner of 12.
- With reduced motion, it doesn't rise. Only the shadow changes.
- It's as wide as the space it's in.

## React (written and tested, not published)

```jsx
import { Badge, Card } from "crumbui"

<Card
  title="Logo final"
  description="Version 3, updated today"
  extra={<Badge variant="warning">In review</Badge>}
  media={<img src="/logo.png" alt="" />}
  href="/files/logo-final"
/>
```

With a router's own link: `<Card title="Logo final" linkAs={RouterLink} linkProps={{ to: "/files/logo-final" }} />`.

## HTML

Needs `tokens.css` and `card.css`. No script.

```html
<div class="crumb-card">
  <div class="crumb-card-media"><img src="/logo.png" alt=""></div>
  <div class="crumb-card-head">
    <div class="crumb-card-words">
      <h3 class="crumb-card-title"><a class="crumb-card-link" href="/files/logo-final">Logo final</a></h3>
      <p class="crumb-card-text">Version 3, updated today</p>
    </div>
    <div class="crumb-card-extra"><!-- a Badge --></div>
  </div>
  <div class="crumb-card-content"><!-- anything else --></div>
  <div class="crumb-card-actions"><!-- Buttons --></div>
</div>
```

Every part is optional. Keep them in this order.

## States

Only when it opens something. Without `href` or `onClick`, it has none.

| State | When it happens | Set by |
|---|---|---|
| Default | Has a shadow, because it can be pressed | `href` or `onClick` |
| Hover | The card rises by 4 and the shadow deepens | the user |
| Pressed | The background darkens and the shadow is removed | the user |
| Focus | Keyboard focus. The outline goes around the whole card | the user |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `title` | `ReactNode` | none | Heading. Required with `href` or `onClick` |
| `description` | `ReactNode` | none | Text under the title |
| `media` | `ReactNode` | none | Image or preview at the top |
| `children` | `ReactNode` | none | Content under the description |
| `extra` | `ReactNode` | none | Content after the title, such as a Badge or a Menu |
| `href` | `string` | none | Makes the whole card a link |
| `onClick` | `(event) => void` | none | Makes the whole card a button |
| `padding` | `"default" \| "wide"` | `"default"` | 16 or 24. Use wide for a Table or an Accordion |
| `actions` | `ReactNode` | none | Up to 3 Buttons at the bottom, with the main one last |
| `linkAs` | `ElementType` | none | Your router's link component |
| `linkProps` | `object` | none | Props for the `linkAs` component |
| `level` | `2 \| 3 \| 4` | `3` | Heading level of the title |
| `as` | `"div" \| "article" \| "section" \| "li"` | `"div"` | HTML element to render |
