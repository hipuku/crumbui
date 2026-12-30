# Breadcrumbs

Where this page is, and the way back up.

## Usage

- **Names:** Use the same words as the title of each page. Don't shorten long names yourself. They're cut short only when there's no room.
- **This page:** Put this page last, without `href`. Don't leave it out. The last one is always shown as the page you're on.
- **Levels:** Pass every page above this one, from the top. Don't leave one out. There'd be no way back to it.
- **The middle ones:** Pass all of them. After `max`, the middle ones go into a menu. Don't add “…” as a page of its own.
- **Place:** Put it above the title, starting at the same edge. Don't put it in Side navigation, or under the title.
- **Steps:** Use it for pages that are inside other pages. Don't use it for the steps of a form. It can't show the ones still to come.

Rules:

- Use them for three levels or more. With two, a muted Link back to the page above is enough.
- They show where the page is, not where someone has been.

## Similar components

| Component | When to use it |
|---|---|
| Breadcrumbs | Where this page is, when pages are inside other pages |
| Side navigation | The main parts of the whole product |
| Tabs | The parts of one page, side by side |
| Link `muted` | Only one level up |

## Behaviour

| When | What happens |
|---|---|
| Following a link | That page opens and becomes the last item |
| Opening the menu | Items over `max` are in a Menu, in the same order |
| Less space | Names are truncated with “…”. The current page is truncated the least |
| Under 340 wide | Only a link back to the parent page shows |

- The narrow version shows when there's 340 or less. The page above this one always shows then, even if it's in the menu.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves between links |
| Return | Opens the page or the menu |

## React (written and tested, not published)

```jsx
import { Breadcrumbs } from "crumbui"

<Breadcrumbs
  items={[
    { label: "Projects", href: "/projects" },
    { label: "Harbour Swim Club", href: "/projects/harbour" },
    { label: "Logo final" },
  ]}
/>
```

## HTML

Needs `tokens.css` and `breadcrumbs.css`. No script. If the middle ones go into a menu, add Menu.

```html
<nav class="crumb-breadcrumbs" aria-label="Breadcrumbs">
  <ol class="crumb-breadcrumbs-list">
    <li class="crumb-breadcrumb">
      <a class="crumb-breadcrumb-link" href="/projects">Projects</a>
      <!-- the arrow -->
    </li>
    <li class="crumb-breadcrumb" data-parent>
      <a class="crumb-breadcrumb-link" href="/projects/harbour">Harbour Swim Club</a>
      <!-- the arrow -->
    </li>
    <li class="crumb-breadcrumb">
      <span class="crumb-breadcrumb-here" aria-current="page">Logo final</span>
    </li>
  </ol>
</nav>
```

`data-parent` goes on the page above this one, with the arrow back before its link. It's the one that stays in a narrow space. If it's in the menu, keep it here too, with `data-away`, so it still shows on a phone.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | The current page is darker and isn't a link | nothing |
| Hover | The pointer is over a link | the user |
| Focus | Keyboard focus | the user |
| Truncated | The name doesn't fit | the space |

## Props for Breadcrumbs

| Name | Type | Default | Description |
|---|---|---|---|
| `items` | `BreadcrumbItem[]` | required | Pages from the top level to the current one |
| `max` | `number` | `4` | Most items shown, including the menu. Minimum 3 |
| `linkAs` | `ElementType` | none | Your router's link component |
| `labels` | `{ label, more }` | English | Overrides the screen reader labels, for translation |

## Props for BreadcrumbItem

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label. The name of the page |
| `href` | `string` | none | URL. Required for every item except the last |
