# Slider

Choosing an approximate number from a range.

## Usage

- **Amount:** An amount that can be roughly right. Don't use it for an exact number, such as a price. Use Text field.
- **Unit:** Pass `prefix` or `suffix`, such as $, % or px. Letters get a space beside the number. Don't write the value or the unit in the label. The value already shows beside it.
- **Format:** Pass `format` to change the number itself, such as 90 to 1 h 30 min. Don't change it in `value`. That's always a plain number.
- **Marks:** Pass `marks` when there are 12 values or fewer. Don't use it with more. The dots get too close to tell apart.
- **Saving:** Save in `onChangeEnd`. It runs once the handle is let go. Don't save in `onChange`. It runs at every value on the way.
- **Hidden value:** Pass `hideValue` where the number means little, such as volume. Don't use `hideLabel` for that. It hides the label and the value.

Rules:

- Use it when people can see the result as it changes, such as image quality or corner size.
- Keep the range to values people would use: 12 to 32 for text size, not 0 to 400.
- It has one handle. Choosing a range, such as a lowest and a highest price, needs two Text fields.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Slider | An amount that can be roughly right |
| Text field | An exact number, such as a price |
| Segmented control | A few sizes or levels that have names |

## Behaviour

| When | What happens |
|---|---|
| Dragging the handle | The dot grows, and the handle follows the pointer exactly. The value updates on the way |
| Pressing the track | The handle glides to that place, and can be dragged from there. The full height of the row can be pressed |
| With few values | With 20 steps or fewer, the handle glides from one to the next |
| Letting go | `onChangeEnd` runs once, after dragging or after each key. Here it saves the value |

- `onChange` runs at every value on the way.

## Keyboard

| Key | Does |
|---|---|
| Left, Right | Moves by one step. Down and Up do the same |
| Page Down, Page Up | Moves by a larger step |
| Home, End | Moves to the lowest or highest value |
| Tab | Moves to the next control |

## React (written and tested, not published)

```jsx
import { Slider } from "crumbui"

<Slider
  label="Image quality"
  defaultValue={80}
  suffix="%"
  description="Higher quality makes larger files"
  onChangeEnd={saveQuality}
/>
```

To keep the value yourself, use `value` with `onChange`. Read the number from `event.target.valueAsNumber`.

## The value

Shown beside the label. In your code it's always a plain number.

| You write | It shows |
|---|---|
| nothing | `4` |
| `prefix="$"` | `$200` |
| `suffix="%"` | `80%` |
| `suffix="px"` | `12 px`. Letters get a space before them |
| `format={duration}` | `1 h 30 min`. Your function gets the number and returns the words. `prefix` and `suffix` still go around it |
| `hideValue` | no number. Screen readers still read it |

Without `format`, the number has as many decimals as the step. For commas in large numbers, use `format={value => value.toLocaleString("en-AU")}`.

## HTML

Needs `tokens.css`, `text-field.css` and `slider.css`. It also needs a script, which moves the handle and updates the value.

```html
<div class="crumb-field crumb-slider" data-suffix="%">
  <div class="crumb-field-label">
    <label for="quality">Image quality</label>
    <span class="crumb-slider-value" aria-hidden="true">80%</span>
  </div>
  <div class="crumb-slider-box">
    <input type="range" class="crumb-slider-input" id="quality" min="0" max="100" value="80" aria-describedby="quality-description">
    <span class="crumb-slider-track" aria-hidden="true">
      <span class="crumb-slider-handle"></span>
    </span>
  </div>
  <div class="crumb-field-note" data-kind="description" id="quality-description" data-show><span><span>Higher quality makes larger files</span></span></div>
</div>
```

```js
import { slider } from "./slider-html.js"
slider(document.querySelector(".crumb-slider"))
```

`data-prefix` and `data-suffix` go around the number. To change the number itself, use `slider(field, { format })`. To hide the value, leave out `crumb-slider-value`.

`slider-html.js` also needs `follow.js` and `words.js`. For marks, add `<span class="crumb-slider-marks">` before the handle, with one empty `<i>` for each value.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction | nothing |
| Hover | The pointer is over the row | the user |
| Pressed | The handle is held | the user |
| Focus | Keyboard focus | the user |
| Disabled | Not interactive | `disabled` |

It has no error, because only allowed values can be chosen.

## Props

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the track |
| `hideLabel` | `boolean` | `false` | Visually hides the label and the value. Screen readers still read them |
| `description` | `ReactNode` | none | Text under the control |
| `min` | `number` | `0` | Minimum value |
| `max` | `number` | `100` | Maximum value |
| `step` | `number` | `1` | Increment. A step of 0.1 shows one decimal |
| `defaultValue` | `number` | midpoint | Initial value (uncontrolled) |
| `value` | `number` | none | Controlled value. Use with `onChange` |
| `hideValue` | `boolean` | `false` | Visually hides the value. Screen readers still read it |
| `format` | `(value) => string` | none | Formats the value, such as 90 as 1 h 30 min. The prefix and suffix are still added |
| `prefix` | `string` | none | Text before the value, such as "$" |
| `suffix` | `string` | none | Text after the value, such as "%" or "px". Letters get a space before them |
| `size` | `"small" \| "default"` | `"default"` | Height of the row: 32 or 36 |
| `disabled` | `boolean` | `false` | Disables the control |
| `onChange` | `(event) => void` | none | Called at every value while dragging. Other range attributes are passed through, such as `name` |
| `onChangeEnd` | `(value) => void` | none | Called once on release, or after each key press. Use it for saving |
| `marks` | `boolean` | `false` | Shows a dot at each step. Use it for 12 values or fewer |

Every `<input type="range">` attribute works too, such as `name` and `value`.
