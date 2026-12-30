# Skeleton

A placeholder shown while content loads, in the shape of that content.

## Usage

- **Layout:** Lay the shapes out like the content that replaces them. Don't use one block for everything. The page jumps when the content comes.
- **Text:** Set `lines` for several. The last one is shorter. Don't set `height` on them. A line is as high as the words that replace it.
- **Pictures:** Use `rectangle`, and set `height` to the height of the picture. Don't leave `height` out. The block can't be seen without it.
- **SkeletonGroup:** Put them in the `fallback` of one SkeletonGroup. They fade together, and its `label` is read once. Don't use a Skeleton without a group. Screen readers read nothing.
- **Loading again:** Keep the old content on the page until the new content is there. Don't set `loading` again to refresh. The page goes grey each time.
- **Delay:** Set `loading` as soon as it starts. The fallback has a 360 ms delay. Don't add a delay of your own. It's built in.

Rules:

- Use it when a page or a list is loading for the first time.
- Show the main shapes only. A few lines are enough.

## Similar components

| Component | When to use it |
|---|---|
| Skeleton | A page or a list is loading, and you know its layout |
| Spinner | One part is loading, or you don't know the layout |
| Progress | You know how much is left |

## Behaviour

| When | What happens |
|---|---|
| Loading takes over 360 ms | The fallback appears after a 360 ms delay. Then the children fade in |
| Loading takes under 360 ms | The children are ready within 360 ms, so the fallback never shows |

- All the shapes in a group fade together, slowly.

## React (written and tested, not published)

```jsx
import { Skeleton, SkeletonGroup } from "crumbui"

<SkeletonGroup label="Loading files" loading={!files} fallback={<Skeleton lines={3} />}>
  <FileList files={files} />
</SkeletonGroup>
```

- `height` needs `shape="rectangle"`, and `lines` needs `text`. TypeScript shows an error for any other shape, and the component ignores the prop.

## HTML

Needs `tokens.css` and `skeleton.css`. No script.

```html
<div>
  <span class="crumb-skeleton-label" role="status">Loading files</span>
  <div class="crumb-skeleton-shapes" aria-busy="true">
    <span class="crumb-skeleton" data-shape="circle" aria-hidden="true"></span>
    <span class="crumb-skeleton" data-shape="text" style="--w:60%" aria-hidden="true"></span>
    <span class="crumb-skeleton" data-shape="rectangle" style="--tall:120px" aria-hidden="true"></span>
  </div>
</div>
```

When the content is ready, replace the shapes with it, inside a `.crumb-skeleton-content`, and empty the label. Keep the label outside the part with `aria-busy`. Screen readers can skip what's in there.

## States

| State | When it happens | Set by |
|---|---|---|
| Loading | The fallback pulses | `loading` |
| Ready | The children replace the fallback | nothing |

## Props for Skeleton

| Name | Type | Default | Description |
|---|---|---|---|
| `shape` | `"text" \| "circle" \| "rectangle"` | `"text"` | Shape of the placeholder |
| `width` | `number \| string` | none | Width in pixels, or a CSS value such as "60%". For a circle, its diameter. Default: 36 for a circle, 100% for the others |
| `height` | `number \| string` | none | Height in pixels, or a CSS value. Rectangle only. Text is as high as the words it stands for |
| `lines` | `number` | `1` | Number of lines. Text only. The last is 60% of the width of the others |

## Props for SkeletonGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Label for screen readers. Not visible. Names what's loading |
| `loading` | `boolean` | required | Shows the fallback while true, and the children when false |
| `fallback` | `ReactNode` | required | Skeletons, shown while loading |
| `children` | `ReactNode` | none | The content |
