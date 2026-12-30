# Progress

Shows how much of a task is done.

## Usage

- **Format:** Set `format` to fraction, and `suffix` to what you're counting, such as files. Don't leave it as a percentage when there are only a few things to count.
- **Indeterminate:** Leave `value` out until you know the amount. Don't pass `0`. It looks as if nothing is happening.
- **Error:** Pass `error`, with what to do next. The bar stops and turns red. Don't set `value` back to 0. It shows how far it got.
- **In a list:** Use the small `size` with `hideLabel` when the name is already there. Don't leave `label` out. Screen readers still read it.
- **Total:** Set `max` to the total, and `value` to how much is done. Don't work out a percentage for `value` yourself. Progress does that.
- **Finished:** Take it away, and show the result or a Toast. Don't leave a full bar on the page.

Rules:

- Use it when something takes more than a few seconds.
- Say what's happening: "Uploading 8 files", not "Please wait".
- It only goes forwards. A percentage stays at 99% until it's done.
- For the steps of a form, use words such as "Step 2 of 4". This isn't for that.

## Similar components

| Component | When to use it |
|---|---|
| Progress | You know how much is left |
| Spinner | A short wait, and you don't know how long |
| Skeleton | A page is loading, and you know its layout |

## Behaviour

| When | What happens |
|---|---|
| Value changes | The bar animates to each new value |
| Value becomes known | The short segment moves along the bar until there's a value. Then the bar fills from the start |
| Failing | The bar stops, turns red and shows the error |
| Trying again | The bar turns blue and continues from the same value |

## React (written and tested, not published)

```jsx
import { Progress } from "crumbui"

<Progress label="Uploading" value={3} max={8} format="fraction" suffix="files" />
```

`value` and `max` set the bar. `format` and `suffix` only change the words at the end:

| Code | With `value={40}` and `max={200}` |
|---|---|
| nothing | 20% |
| `format="value" suffix="cm"` | 40 cm |
| `format="fraction" suffix="cm"` | 40 of 200 cm |
| `format={(value, max) => (max - value) + " cm left"}` | 160 cm left |

Use a function for other languages too. "Of" is English.

## HTML

Needs `tokens.css` and `progress.css`. No script. Change `--at` (0 to 1), `aria-valuenow` and the words as it goes.

```html
<div class="crumb-progress" style="--at:.375">
  <div class="crumb-progress-head">
    <span class="crumb-progress-label" id="upload">Uploading</span>
    <span class="crumb-progress-value" aria-hidden="true">3 of 8 files</span>
  </div>
  <div class="crumb-progress-track" role="progressbar" aria-labelledby="upload" aria-valuemin="0" aria-valuemax="8" aria-valuenow="3" aria-valuetext="3 of 8 files"></div>
</div>
```

- `data-unknown` when the amount isn't known. Leave out `aria-valuenow`.
- `data-failed` when it failed, with a `.crumb-progress-note` under the track.

## States

| State | When it happens | Set by |
|---|---|---|
| Determinate | The bar fills to the value | `value` |
| Indeterminate | A short segment moves along the bar. Shows when there's no `value` | nothing |
| Finished | The bar is full | `value` |
| Error | The bar stops and turns red | `error` |

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `value` | `number` | none | Current amount. Without it, the bar is indeterminate |
| `max` | `number` | `100` | Total amount |
| `hideValue` | `boolean` | `false` | Visually hides the value. Screen readers still read it |
| `size` | `"small" \| "default"` | `"default"` | Bar height: 4 or 8 |
| `error` | `ReactNode` | none | Error message. Stops the bar and turns it red |
| `format` | `"percent" \| "value" \| "fraction" \| (value, max) => string` | `"percent"` | How the amount is written: 40%, 3 or 3 of 8. A function returns its own words |
| `suffix` | `string` | none | Text after the amount, such as files. For value and fraction |
