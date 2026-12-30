# Pagination

Moves through a long list, one page at a time.

## Usage

- **How many:** Pass the number of pages to `pageCount`. Don't pass how many things are on them. It would show far too many pages.
- **One page:** Show it from two pages. Don't show it for one. Both arrows are grey, and there's nowhere to go.
- **Addresses:** Pass `pageHref` if each page has its own address. They become links, so a page can be shared. Don't open the address from `onPageChange`. They wouldn't be links.
- **Keeping the page:** If your own code keeps which page it is, pass `page` with `onPageChange`. Don't pass `page` alone. Pressing a number wouldn't do anything.
- **Without numbers:** Set `hidePages` where the numbers are too much, such as in a Drawer. Don't set it for phones. It changes by itself when there's no room.
- **Place:** Set `align` to match what's above it. Don't use your own styles to move it. It's always as wide as its space, and `align` moves what's inside.

Rules:

- Use it for long lists people search through and come back to, such as invoices.
- Put it under the list. Also say how many things there are, such as "Showing 21 to 40 of 236".
- After changing page, go to the top of the list.

## Similar components

| Component | When to use it |
|---|---|
| Pagination | A long list people search through and come back to |
| Button | A list people only look through. It gets longer in place |
| Tabs | A few parts that each have a name |

## Behaviour

| When | What happens |
|---|---|
| Changing page | The highlight slides to the new page |
| In the middle | The highlight stays and the numbers change, so the arrow doesn't move |
| At the end | The highlight moves to the last number, and the arrow is disabled |
| In a narrow space | “Page 3 of 12” replaces the numbers, the same as `hidePages`. The numbers fade, and the arrows glide in |

- There's always the same number of places, up to seven, so the buttons stay where they are.
- The first and last pages always show.
- The narrow version shows when there's 356 or less, or 432 on phones.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves through the arrows and pages |
| Space or Return | Goes to that page |

## React (written and tested, not published)

```jsx
import { Pagination } from "crumbui"

<Pagination pageCount={12} page={page} onPageChange={setPage} />
```

With addresses: `<Pagination pageCount={12} page={3} pageHref={n => `/invoices?page=${n}`} />`.

## HTML

Needs `tokens.css`, `button.css`, `pagination.css` and the script, `page-list.js`, which draws it.

```html
<nav class="crumb-pages" id="pages"></nav>

<script type="module">
  import { pagination } from "./page-list.js"
  pagination(document.querySelector("#pages"), { page: 3, pageCount: 12, change: page => { /* show that page */ } })
</script>
```

## States

| State | When it happens | Set by |
|---|---|---|
| Default | The current page is highlighted | nothing |
| Hover | The pointer is over a page | the user |
| Focus | Keyboard focus | the user |
| Disabled | The arrow is disabled on the first or last page | the page |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `pageCount` | `number` | required | Total number of pages |
| `defaultPage` | `number` | `1` | Initial page (uncontrolled) |
| `page` | `number` | none | Controlled page, starting from 1. Use with `onPageChange` |
| `onPageChange` | `(page) => void` | none | Called when another page is chosen |
| `pageHref` | `(page) => string` | none | Returns a URL. Makes each page a link |
| `linkAs` | `ElementType` | none | Your router's link component |
| `hidePages` | `boolean` | `false` | Hides the page buttons and shows “Page 3 of 12” |
| `align` | `"center" \| "start" \| "end"` | `"center"` | Horizontal alignment |
| `labels` | `{ label, previous, next, page, of }` | English | Overrides the built-in text, for translation |
