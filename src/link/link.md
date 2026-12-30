# Link

Goes to another page, section or site. To do something here, such as sending or deleting, use Button.

## Usage

- `inline`: inside a sentence. This is the default.
- `standalone`: on its own, such as "See all feedback" under a list. Don't use it inside a sentence, because it's bolder than the text around it.

Either one can be `muted`: grey instead of blue, for links that matter less. Use it for fine print and footers. Don't use it for the only link on a card. Don't mix muted and blue links in the same block of text.

Rules:

- Every kind of link has an underline. The text, the underline and the arrow are the same colour.
- Link only the words you need, not the whole sentence.
- The text names the destination: "Read the brand rules", not "Click here" or "Learn more".
- Links with the same text must go to the same place.
- Open a new tab only when leaving would lose someone's work. `newTab` tells screen readers.
- Use `arrow` on a `standalone` link. In a sentence, leave it off. Don't type an arrow or add an icon, because the underline won't join it.
- `arrow` and `newTab` are separate. The arrow points forward, or out with `newTab`.
- With `newTab`, show the arrow or say "new tab" in the words. Without either, people who can see the page aren't told.
- A link has no size option. It matches the text around it.
- There's no disabled link. If a link can't be used, show plain text and explain why.

## Similar components

A link goes somewhere else. A button does something here.

| Component | When to use it | Example |
|---|---|---|
| Link | It goes to another page. It's always underlined | "See all feedback" |
| Button, `primary` | It does something here, and it's the main action | "Send feedback" |
| Button, `ghost` | It does something here, and it's a small action. The background appears on hover | "Reply" |

## Behaviour

| When | What happens |
|---|---|
| Pointing at it | A thicker underline draws in from the left. It leaves to the right |
| With an arrow | The underline continues into the arrow |
| Opening a new tab | The arrow points out, and the underline continues into it |
| On two lines | The underline follows each line of text |

## React (written and tested, not published)

```jsx
import { Link } from "crumbui"

<Link href="/brand-rules">The brand rules</Link>
<Link href="/feedback" variant="standalone" arrow>See all feedback</Link>
```

## HTML

Needs `tokens.css` and `link.css`.

```html
<a class="crumb-link" href="/brand-rules">
  <span class="crumb-link-label">The brand rules</span>
</a>
```

- Muted: `data-muted` on the link.
- Arrow: add `&#8288;<span class="crumb-link-arrow" data-to="forward" aria-hidden="true"></span>` after the label.
- New tab: add `target="_blank"`, `rel="noreferrer"` and `<span class="crumb-link-note"> (opens in a new tab)</span>` at the end. If there's an arrow, use `data-to="out"`.

## States

Every variant has the same ones, and props can't set them.

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction. Visited links look the same | nothing |
| Hover | The pointer is over it | the user |
| Pressed | It's held down | the user |
| Focus | Keyboard focus | the user |

## Props

You set these.

| Name | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` | required | Link text. Inherits the surrounding font size |
| `variant` | `"inline" \| "standalone"` | `"inline"` | Placement: in a sentence, or on its own |
| `muted` | `boolean` | `false` | Uses the muted text colour |
| `newTab` | `boolean` | `false` | Opens in a new tab, and says so to screen readers. An arrow points out |
| `href` | `string` | required | Destination URL |
| `linkAs` | `ElementType` | `"a"` | Element or router link component. Its props are passed through |
| `labels` | `{ newTab }` | English | Overrides the screen reader label, for translation |
| `arrow` | `boolean` | `false` | Shows an arrow after the text. For standalone links |

Any other `<a>` attribute works too, such as `onClick`, `id` and `ref`, but not `target`.
