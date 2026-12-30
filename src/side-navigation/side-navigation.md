# Side navigation

The main parts of a product, down the side of the screen.

## Usage

- **Main parts:** Use it for the main parts of the whole product. Don't use it for the parts of one thing, such as a project. Use Tabs.
- **Icons:** Pass `icon` to every link if you set `collapsible`. Don't leave any out. That link would be empty when it's collapsed.
- **Groups:** Put links that belong together in one group, and name it with `label`. Don't put a Divider between groups. The space is built in.
- **Count:** Use `count` for things that need someone, such as unread feedback. Don't use it for totals, such as how many projects there are.
- **This page:** Pass `current` the same address as the link's `href`. Don't pass the address of a page further in, such as /projects/logo. No link would be marked.
- **Phones:** Put it in a Drawer from the left, and close that in `onNavigate`. Don't leave it beside the page. There's no room for both.

Rules:

- Use it for five or more main parts. With fewer, a row at the top is enough.
- Labels are one or two words, and the same as the pages' titles.
- Put the most used first. Group them when there are more than about seven.
- Give all of them an icon, or none.
- For a page further in, set `current` to the address of the link it belongs to.

## Similar components

| Component | When to use it |
|---|---|
| Side navigation | The main parts of the whole product |
| Tabs | The parts of one thing, such as a project |
| Breadcrumbs | The way back up from a page further in |
| Menu | Actions on one thing, not places to go |

## Behaviour

| When | What happens |
|---|---|
| Changing page | The highlight slides to the new link, within a group |
| Changing group | The highlight fades out, then in at the new link |
| Collapsing | The labels fade and the width shrinks. The icons don't move |
| In a Drawer | Close the Drawer in `onNavigate`, so it closes when a page opens |

- Links are 32 high, or 44 on phones.
- When it's collapsed, each label is in a Tooltip, and the button is called Expand.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves between links |
| Return | Opens the page |

## React (written and tested, not published)

```jsx
import { SideNavigation } from "crumbui"

<SideNavigation
  aria-label="Main"
  current="/projects"
  collapsible
  groups={[
    { links: [
      { label: "Projects", href: "/projects", icon: <ProjectsIcon /> },
      { label: "Feedback", href: "/feedback", icon: <FeedbackIcon />, count: 4 },
    ] },
    { label: "Studio", links: [{ label: "Clients", href: "/clients", icon: <ClientsIcon /> }] },
  ]}
/>
```

On a phone, put it inside `<Drawer side="left">`, and close the drawer in `onNavigate`.

## HTML

Needs `tokens.css`, `tooltip.css`, `side-navigation.css` and the script, `nav.js`.

```html
<nav class="crumb-nav" aria-label="Main" id="main-nav">
  <div class="crumb-nav-group">
    <h2 class="crumb-nav-title" id="studio"><span class="crumb-nav-words">Studio</span></h2>
    <ul class="crumb-nav-list" aria-labelledby="studio">
      <li><a class="crumb-nav-link" href="/clients" aria-current="page"><!-- an icon --><span class="crumb-nav-label">Clients</span></a></li>
    </ul>
  </div>
</nav>

<script type="module">
  import { sideNavigation } from "./nav.js"
  sideNavigation(document.querySelector("#main-nav"))
</script>
```

- For the button that collapses it, add `<button class="crumb-nav-link crumb-nav-toggle" data-expand="Expand">` at the end, with an icon and `<span class="crumb-nav-label">Collapse</span>`.
- If the page doesn't reload, call `go(link)` on what `sideNavigation()` returns.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | The current page is highlighted | `current` |
| Hover | The pointer is over a link | the user |
| Focus | Keyboard focus | the user |
| Collapsed | Only the icons show. Each label is in a Tooltip | `defaultCollapsed` |

## Props for SideNavigation

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | required | Label for screen readers. Not visible |
| `groups` | `SideNavigationGroup[]` | required | Groups of links |
| `collapsible` | `boolean` | `false` | Adds a Collapse button. Collapsed, only the icons show |
| `current` | `string` | none | URL of the current page. Must match a link's `href` |
| `defaultCollapsed` | `boolean` | `false` | Collapsed on first render (uncontrolled) |
| `collapsed` | `boolean` | none | Controlled value. Use with `onCollapsedChange` |
| `onCollapsedChange` | `(collapsed) => void` | none | Called when it collapses or expands |
| `linkAs` | `ElementType` | none | Your router's link component |
| `onNavigate` | `(href) => void` | none | Called when a link is pressed, such as to close a Drawer |
| `labels` | `{ collapse, expand }` | English | Overrides the Collapse button's text, for translation |

## Props for SideNavigationGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | none | Visible label, above the group |
| `links` | `SideNavigationLink[]` | required | Links in the group |

## Props for SideNavigationLink

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label. The name of the page |
| `href` | `string` | required | URL of the page |
| `icon` | `ReactNode` | none | Icon before the label, 16 by 16. Required with `collapsible` |
| `count` | `number` | none | Number after the label |
