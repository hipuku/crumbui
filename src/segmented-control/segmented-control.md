# Segmented control

Choosing one of a few short options, where the change shows at once.

## Usage

- **Same content:** The same content, shown another way. It changes at once. Don't use it to open different content. Use Tabs.
- **Number:** Two to five options. Seven is the most, for short sets such as days. Don't go past seven. The raised piece stops moving, and React logs an error.
- **Words:** One or two short words for each. Don't use phrases. Every option is as wide as the longest, and long ones are cut short.
- **Icons:** Pass `icon` to every Segment, or to none. Don't use `hideLabel` without an icon. Nothing shows.
- **Full width:** Pass `fullWidth` in a narrow card or on a phone. Don't use it on a wide page. Leave it off, and the options stay close together.
- **Named options:** Each option has a name of its own. Don't use On and Off as two options. Use Switch.

Rules:

- For more than five options, or for long names, use Select.
- On phones, words longer than about five letters fit three across. For more than three, use icons or Select.
- Use icons without words only when they're well known. Each one still needs a label for screen readers.
- Hide the label when the place on the page explains it.
- Put it on a card, not on the page background.

## Similar components

| Component | When to use it |
|---|---|
| Segmented control | The same content shown another way, or a setting with a few short options |
| Tabs | Different content behind each one |
| Radio | A question in a form, or options that need explaining |
| Select | More than five options, or long names |

## Behaviour

| When | What happens |
|---|---|
| Changing the choice | It changes at once. The front edge of the raised piece moves first, and the back catches up |
| Holding it down | The raised piece gets slightly smaller |
| Pressing it again | It stays chosen. One is always chosen: the first, unless you set `defaultValue` |
| Skipping a disabled one | It can't be chosen, and the arrow keys go past it |
| With long words | They're cut short with three dots when there's no room |
| Changing the view | The same files, as a list and as a board. The files are part of this example, not the component |

- All options are as wide as the longest one.
- With eight or more, the raised piece no longer moves, and React shows an error in the console.

## Keyboard

| Key | Does |
|---|---|
| Left, Right | Moves to another option and chooses it. Up and Down do the same |
| Tab | Moves to the chosen option, then out of the control |

## React (written and tested, not published)

```jsx
import { Segment, SegmentedControl } from "crumbui"

<SegmentedControl label="View" hideLabel onValueChange={changeView}>
  <Segment label="List" value="list" icon={<ListIcon />} />
  <Segment label="Board" value="board" icon={<BoardIcon />} />
  <Segment label="Calendar" value="calendar" icon={<CalendarIcon />} />
</SegmentedControl>
```

`onValueChange` runs with the value that was chosen. Use it with `value` to keep the choice yourself. A Segment has to be inside a SegmentedControl.

## HTML

Needs `tokens.css`, `text-field.css` and `segmented-control.css`, and no script. Give every option in one control the same `name`. Keep `crumb-segmented-piece` last.

```html
<fieldset class="crumb-field crumb-segmented">
  <legend class="crumb-field-label" data-hidden>View</legend>
  <div class="crumb-segmented-track">
    <label class="crumb-segment">
      <input type="radio" class="crumb-segment-input" name="view" value="list" checked>
      <span class="crumb-segment-label">List</span>
    </label>
    <label class="crumb-segment">
      <input type="radio" class="crumb-segment-input" name="view" value="board">
      <span class="crumb-segment-label">Board</span>
    </label>
    <span class="crumb-segmented-piece" aria-hidden="true"></span>
  </div>
</fieldset>
```

- Small: `data-size="small"` on the fieldset.
- Full width: `data-full-width` on the fieldset.
- With an icon: an `<svg aria-hidden="true">` before the label.
- Icon only: the same, with `data-hidden` on `crumb-segment-label`.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No interaction. The chosen option is raised | nothing |
| Hover | The pointer is over Board | the user |
| Pressed | One is held down | the user |
| Focus | Keyboard focus | the user |
| One disabled | Map can't be chosen | `disabled` |
| Disabled | No option is interactive | `disabled` |

It has no error, because one is always chosen.

## Props for SegmentedControl

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, above the control |
| `hideLabel` | `boolean` | `false` | Visually hides the label. Screen readers still read it |
| `description` | `ReactNode` | none | Text under the control |
| `children` | `Segment` | required | The options. Two to five, seven at most |
| `size` | `"small" \| "default"` | `"default"` | Height: 32 or 36 |
| `fullWidth` | `boolean` | `false` | Fills the container's width. Without it, the longest option sets the width |
| `disabled` | `boolean` | `false` | Disables every option |
| `name` | `string` | auto-generated | Form field name |
| `onValueChange` | `(value) => void` | none | Called when an option is chosen |
| `defaultValue` | `string` | first option | Initial value (uncontrolled) |
| `value` | `string` | none | Controlled value. Use with `onValueChange` |

## Props for Segment

| Name | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | required | Visible label, in one or two words |
| `value` | `string` | required | Value submitted with the form |
| `icon` | `ReactNode` | none | An icon before the label, 16 by 16 |
| `hideLabel` | `boolean` | `false` | Shows only the icon. Screen readers still read the label |
| `disabled` | `boolean` | `false` | Disables this option |
