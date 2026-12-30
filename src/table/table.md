# Table

Rows of the same kind of thing, to compare across columns.

## Usage

- **First column:** Put what names the row first. Screen readers read it before each value. Don't start with a number, a date or a Badge.
- **Numbers:** Set `align` to `end` on columns of numbers, so they're easy to compare. Don't use it for words. They're harder to scan.
- **Opening a row:** Pass `rowHref` or `onRowClick`. The whole row can be pressed. Don't add an Open button to every row as well.
- **Selecting rows:** Pass `selectedKeys` and `onSelectionChange`. They add a checkbox to each row, and one that selects all. Don't make your own column of Checkboxes. The rows wouldn't turn blue.
- **In a Card:** Set the Card's `padding` to `wide`. The words line up with everything else on it. Don't use the default one. The hover colour almost touches the edge.
- **No rows:** Say in `empty` what will be here, and how to add one. Don't leave the default, Nothing here yet. It doesn't say what to do.

Rules:

- Use it when people compare the same details across many things.
- Headings are one or two words.
- Set `muted` on the less important columns.
- Rows only have a hover colour if they open something.
- The first time, while there's nothing to show yet, use Skeletons instead of `loading`.

## Similar components

| Component | When to use it |
|---|---|
| Table | Many things with the same details, to compare |
| Card | A few things, each with a picture or several parts |
| Accordion | Things to open and read, not to compare |

## Behaviour

| When | What happens |
|---|---|
| Sorting by a heading | The rows move into order, ascending first, and an arrow shows. Empty values go last |
| Sorting again | The order reverses and the arrow flips |
| Selecting a row | The row turns blue. The checkbox in the header becomes indeterminate |
| Selecting all rows | The checkbox in the header selects every row. Pressing it again clears them |
| Loading new rows | With `loading`, the current rows stay, faded, until the new ones arrive |
| Overflowing | The table scrolls horizontally inside the card |

- Rows are 44 high, or 36 with `size="small"`.
- Thin lines are under the headings and between the rows. None at the top or bottom.
- Over fifty rows, sorting changes them at once, without moving.

## Keyboard

| Key | Description |
|---|---|
| Tab | Moves through sortable headings, then links and checkboxes in the rows |
| Space or Return | Sorts, opens or selects |
| Left and right arrows | Scroll it sideways when it doesn't fit |

## React (written and tested, not published)

```jsx
import { Badge, Card, Table, type TableColumn } from "crumbui"

type ProjectFile = { id: string; name: string; status: string; variant: "success" | "warning"; comments: number }

const columns: TableColumn<ProjectFile>[] = [
  { id: "name", title: "Name", sortable: true },
  { id: "status", title: "Status", cell: file => <Badge variant={file.variant}>{file.status}</Badge> },
  { id: "comments", title: "Comments", align: "end", sortable: true },
]

<Card padding="wide">
  <Table aria-label="Files" columns={columns} rows={files} rowKey={file => file.id} rowHref={file => `/files/${file.id}`} />
</Card>
```

- To select rows, keep the keys in your own state: `selectedKeys={selected}` and `onSelectionChange={setSelected}`.
- If your server sorts, pass `sort` and change it, with the rows, in `onSortChange`.

## HTML

Needs `tokens.css` and `table.css`, and `text-field.css` and `checkbox.css` when rows can be selected. The script, `glide.js`, is only for sorting and selecting.

```html
<div class="crumb-table-box">
  <table class="crumb-table" id="files">
    <caption>Files</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending"><button type="button" class="crumb-table-sort">Name<!-- the arrow --></button></th>
        <th scope="col" data-align="end">Comments</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><a class="crumb-table-link" href="/files/logo">Logo final</a></th>
        <td data-align="end">12</td>
      </tr>
    </tbody>
  </table>
</div>

<script type="module">
  import { table } from "./glide.js"
  table(document.querySelector("#files"))
</script>
```

- For dates, put a number to sort by in `data-value` on the cell.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | Rows aren't interactive | nothing |
| Hover | The row opens something | `rowHref` |
| Focus | Keyboard focus | `rowHref` |
| Selected | The row is selected | `selectedKeys` |
| Loading | New rows are loading. The current ones stay, faded | `loading` |
| Empty | There are no rows | `empty` |

## Props for Table

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | required | Label for screen readers. Not visible |
| `columns` | `TableColumn[]` | required | Columns. The first one names the row |
| `rows` | `Row[]` | required | Data to show |
| `rowKey` | `(row) => Key` | required | Returns a unique, stable key for each row, such as its id |
| `size` | `"small" \| "default"` | `"default"` | Row height: 36 or 44 |
| `defaultSort` | `{ column, direction }` | none | Initial sort (uncontrolled). `column` is a column's id |
| `sort` | `{ column, direction }` | none | Controlled sort, for data sorted on the server. Use with `onSortChange` |
| `onSortChange` | `(sort) => void` | none | Called when a sortable heading is pressed |
| `rowHref` | `(row) => string` | none | Returns a URL. Makes each row a link |
| `linkAs` | `ElementType` | none | Your router's link component |
| `onRowClick` | `(row) => void` | none | Called when a row is pressed |
| `selectedKeys` | `Key[]` | none | Keys of the selected rows. Adds a checkbox to each row |
| `onSelectionChange` | `(selectedKeys) => void` | none | Called when a checkbox changes |
| `loading` | `boolean` | `false` | Fades the rows while new ones load |
| `empty` | `ReactNode` | `"Nothing here yet"` | Shown when there are no rows |
| `labels` | `{ selectAll, selectRow }` | English | Overrides the checkboxes' screen reader labels, for translation |

## Props for TableColumn

| Name | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | required | Unique id. Also the key of the value in the row |
| `title` | `string` | required | Heading, in one or two words |
| `value` | `(row) => value` | none | Returns the value to sort by, if it isn't under `id` |
| `cell` | `(row) => ReactNode` | none | Renders the cell, such as a Badge |
| `sortable` | `boolean` | `false` | Allows sorting by this column |
| `align` | `"start" \| "end"` | `"start"` | Horizontal alignment. Use end for numbers |
| `muted` | `boolean` | `false` | Grey text, for less important columns |
