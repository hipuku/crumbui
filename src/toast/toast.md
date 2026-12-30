# Toast

A short message that closes automatically.

## Usage

- **Undo:** If it can be undone, do it, then offer Undo with `action`. Don't make it the only way to do something. It goes away after 10 seconds.
- **Error:** Set `variant` to error. It's red with an icon, and stays until it's closed. Don't set a short `duration`. Errors take longer to read.
- **Promise:** Pass the promise to `toast.promise`. One toast follows it to the end. Don't show one toast at the start and another at the end.
- **Words:** Use a few words that say what happened. Don't put anything in it that people need later. Use Callout.
- **Several:** At most three show. When a fourth comes, the oldest goes. Don't show one for each file. Say “8 files uploaded” once.
- **Position:** Call `toast.settings` once, when your app starts. Don't change it between toasts. The ones that are showing jump too.

Rules:

- A few words: "File deleted", not "Your file has been deleted successfully".
- One button at most, for something that's also possible somewhere else on the page.
- For a wrong field, use the field's own error.

## Similar components

| Component | When to use it |
|---|---|
| Toast | Something just happened, and people can carry on |
| Callout | Something people need to know while they're here |
| Dialog | It has to be answered before anything else |

## Behaviour

| When | What happens |
|---|---|
| Appearing | It rises from the edge of the window. The focus stays where it was |
| Closing automatically | After 5 seconds, or 10 with a button. Pointing at it, or moving the focus to it, stops the time |
| Stacking | Earlier toasts move to make room |
| Finishing | With `toast.promise`, the ring closes, a tick shows and the message changes. It's the same toast |
| Failing | It turns red and an icon takes the ring's place. A close button shows, because it stays open |
| Swiping it away | Sideways, in either direction. If it's let go too early, it slides back |

- When a fourth comes, the oldest that closes by itself goes first. Then errors, and tasks that are still running last.
- If a task's toast has gone and the task then fails, the error still shows.
- The same words twice don't make two toasts. The time starts again.
- The time also stops while someone is on another page.
- With a dialog open, it shows inside the dialog, so it can still be pressed and read out.

## Keyboard

| Key | Description |
|---|---|
| F6 | Goes to the newest toast, and back |
| Escape | Closes the toast that has the focus |

## React (written and tested, not published)

```jsx
import { toast } from "crumbui"

toast("File deleted", { action: { label: "Undo", onClick: restore } })
toast("Couldn't save it. Check your connection.", { variant: "error" })
toast.promise(upload(file), { loading: "Uploading", success: "Uploaded", error: "Couldn't upload it" })
```

There's nothing to add to the page first. Call it from anywhere in the browser.

## HTML

Needs `tokens.css`, `button.css`, `spinner.css` and `toast.css`, and the script, `toast.js`.

```html
<script type="module">
  import { toast } from "./toast.js"
  toast("File deleted", { action: { label: "Undo", onClick: restore } })
</script>
```

## States

| State | When it happens | Set by |
|---|---|---|
| Default | Closes after 5 seconds, or 10 with an action | nothing |
| Loading | The task is running | `toast.promise` |
| Success | The task worked | `toast.promise` |
| Error | Stays until closed | `variant` |

## Props for toast

| Name | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | required | Message. The first argument |
| `description` | `string` | none | Second line of text |
| `variant` | `"neutral" \| "error"` | `"neutral"` | Error makes it red with an icon, and announces it at once |
| `action` | `{ label, onClick }` | none | One Button. Pressing it also closes the toast |
| `duration` | `number` | `5000` | Time before it closes, in milliseconds. 0 keeps it open. Default with an action: 10000. Default for errors: 0 |

## Props for toast.promise

| Name | Type | Default | Description |
|---|---|---|---|
| `loading` | `string` | required | Message while the task is running |
| `success` | `string \| (value) => string` | required | Message if the task works. The promise resolves |
| `error` | `string \| (error) => string` | required | Message if the task fails. The promise rejects |

## Props for toast.settings

| Name | Type | Default | Description |
|---|---|---|---|
| `position` | `"bottom" \| "bottom-end" \| "top" \| "top-end"` | `"bottom"` | Position in the window |
| `labels` | `{ region, close }` | English | Overrides the screen reader labels, for translation |

`toast.closeAll()` closes all of them. `toast()` returns `close()`, and `change(title, options)` to put new words in the same toast.
