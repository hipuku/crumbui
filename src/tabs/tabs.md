# Tabs

Different content in the same place, one at a time.

## Usage

- **Content:** Put something different behind each one. Don't use it to show the same things another way, such as a list or a board. Use Segmented control.
- **Count:** Pass how many things are behind it to `count`. It's grey, so the label stays clear. Don't put the number in `label`.
- **Icons:** Pass `icon` to every one, or to none. Don't pass it to only some. The words stop looking like one row.
- **Addresses:** If each one is a page of its own, pass `href` to all of them. They become links. Don't pass `content` as well. It doesn't show.
- **Full width:** Set `fullWidth` for two or three in a small space, such as a Drawer. Don't set it across a whole page. The labels are too far apart.
- **Many tabs:** Leave the row to scroll when they don't all fit. Don't add a second row, or a menu for the others.

Rules:

- Labels are one or two words, and say what's behind them.
- Two to six. With more, use Side navigation.
- Put the most used one first. It's open at the start.
- Don't hide something people have to see behind a tab that isn't open.
- Don't put tabs inside tabs.
- With links, set `value` to the page that's open. `defaultValue`, `disabled` and `content` don't work with them.

## Similar components

| Component | When to use it |
|---|---|
| Tabs | Different content in the same place, one at a time |
| Segmented control | The same content, shown another way |
| Side navigation | The main parts of the whole product |
| Accordion | Parts people may want open together |

## Behaviour

| When | What happens |
|---|---|
| Changing tab | The underline stretches to the new tab, then contracts. The content fades in |
| Returning to a tab | Panels stay mounted, so typed text is kept |
| Overflowing | The row scrolls and fades at the edge. The open tab scrolls into view |
| Using the arrow keys | A tab opens when it receives focus |
| Opening a page | With `href`, each tab opens a page with its own address, so people can share it |
| Going back | With `href`, the browser's Back button returns to the last tab |

- The first label starts at the same edge as the content.
- The content is made the first time it's opened, and kept.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves to the open tab, then to its content |
| Left and right arrows | Open the one before or after |
| Home and End | Open the first or last |

## React (written and tested, not published)

```jsx
import { Tabs } from "crumbui"

<Tabs
  aria-label="Project"
  tabs={[
    { value: "files", label: "Files", count: 8, content: <Files /> },
    { value: "feedback", label: "Feedback", content: <Feedback /> },
  ]}
/>
```

With addresses: `{ value: "files", label: "Files", href: "/project/files" }`, and set `value` to the one that's open.

## HTML

Needs `tokens.css`, `tabs.css` and the script, `tab-row.js`.

```html
<div class="crumb-tabs" id="project">
  <div class="crumb-tabs-row" role="tablist" aria-label="Project">
    <button type="button" class="crumb-tab" role="tab" id="files" aria-controls="files-panel" aria-selected="true">Files</button>
    <button type="button" class="crumb-tab" role="tab" id="notes" aria-controls="notes-panel">Notes</button>
  </div>
  <div class="crumb-tab-panel" role="tabpanel" id="files-panel" aria-labelledby="files" tabindex="0">…</div>
  <div class="crumb-tab-panel" role="tabpanel" id="notes-panel" aria-labelledby="notes" tabindex="0" hidden>…</div>
</div>

<script type="module">
  import { tabs } from "./tab-row.js"
  tabs(document.querySelector("#project"))
</script>
```

## States

| State | When it happens | Set by |
|---|---|---|
| Default | The first tab is open | nothing |
| Hover | The pointer is over the tab | the user |
| Focus | Keyboard focus | the user |
| Disabled | Can't be opened | `disabled` |

## Props for Tabs

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | required | Label for screen readers. Not visible |
| `tabs` | `TabsItem[]` | required | Tabs, in order |
| `defaultValue` | `string` | first tab | Initial open tab (uncontrolled) |
| `value` | `string` | none | Controlled value. With `href`, set it to the current page. Use with `onValueChange` |
| `onValueChange` | `(value) => void` | none | Called when another tab opens |
| `fullWidth` | `boolean` | `false` | Tabs share the full width |
| `linkAs` | `ElementType` | none | Your router's link component |

## Props for TabsItem

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | required | Unique value |
| `label` | `string` | required | Visible label, in one or two words |
| `content` | `ReactNode` | none | Panel shown when the tab is open |
| `icon` | `ReactNode` | none | Icon before the label, 16 by 16 |
| `count` | `number` | none | Number after the label |
| `disabled` | `boolean` | `false` | Prevents opening. Not available with `href` |
| `href` | `string` | none | Makes the tab a link to its own page. Pass to all tabs or none |
