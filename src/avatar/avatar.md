# Avatar

A person or a client, as a picture or initials.

## Usage

- **Beside a name:** Set `decorative` when the name is written beside it. Don't leave it out there. Screen readers read the name twice.
- **Size:** Match what's beside it. Each `size` is as high as a label or a Button. Don't mix sizes in one row.
- **Name:** Pass the full name to `name`. The initials come from it. Don't pass the initials. Screen readers read them instead of the name.
- **Picture:** Pass `src` as well as the name. The initials show until it has loaded. Don't add a stand-in picture of your own. It covers the initials.
- **Several:** Put them in an AvatarGroup, and set `size` there. Don't set `size` on each Avatar. The group's size is used instead.
- **Colour:** Leave everyone's initials on the same grey. Don't give each person a colour. It looks like it means something.

Rules:

- Use it next to a name, or on its own when it's clear who it is.
- Match the height of what's beside it: 24 with a line of text, 32 with a small Button, 36 with a default one.
- Write the name when people have to know who it is. Initials aren't enough for approvals.
- It's always round.
- To make it open something, put it inside a Button.

## Similar components

| Component | When to use it |
|---|---|
| Avatar | Who it is: a person or a client |
| Badge | What state something is in, or a number |
| Skeleton `circle` | The names are still loading |

## Behaviour

| When | What happens |
|---|---|
| Loading a picture | The initials show until the image loads. It then fades in over them |
| Adding more people | Avatars overlap. Above `max`, a number replaces the rest |

- The initials stay if the picture fails to load.
- Initials are the first letters of the first and last words of the name. With no name, a person icon shows.
- In a group, `size` is set on AvatarGroup, and is used for all of them.

## Screen readers

- Screen readers read the full name, not the initials.
- AvatarGroup is read as a list, with its `aria-label`.

## React (written and tested, not published)

```jsx
import { Avatar, AvatarGroup } from "crumbui"

<Avatar name="Mia Torres" src={photo} />

<AvatarGroup aria-label="People on this project" size="small">
  {people.map(p => <Avatar key={p.id} name={p.name} src={p.photo} />)}
</AvatarGroup>
```

## HTML

Needs `tokens.css` and `avatar.css`. With pictures, it also needs `initials.js`, which shows each one once it has loaded.

```html
<span class="crumb-avatar" role="img" aria-label="Mia Torres">
  <span class="crumb-avatar-letters" aria-hidden="true">MT</span>
  <img class="crumb-avatar-picture" src="/mia.jpg" alt="">
</span>

<script type="module">
  import { avatars } from "./initials.js"
  avatars()
</script>
```

- On a surface that isn't white, set `--ring` on `.crumb-avatars` to that colour.

## States

| State | When it happens | Set by |
|---|---|---|
| Default | No `src`, so the initials show | nothing |
| Loaded | The image has loaded | `src` |
| Error | The image failed to load, so the initials show | `src` |
| No name | The name is empty, so a person icon shows | `name` |

## Props for Avatar

| Name | Type | Default | Description |
|---|---|---|---|
| `name` | `string` | required | Full name. The initials come from it. Empty shows a person icon |
| `src` | `string` | none | Image URL |
| `size` | `"xsmall" \| "small" \| "default" \| "large"` | `"default"` | Diameter: 24, 32, 36 or 44 |
| `decorative` | `boolean` | `false` | Hides it from screen readers. Use when the name is beside it |

## Props for AvatarGroup

| Name | Type | Default | Description |
|---|---|---|---|
| `aria-label` | `string` | required | Label for screen readers. Not visible |
| `max` | `number` | `4` | Avatars shown before the rest become a number |
| `children` | `Avatar` | required | Avatar elements |
| `size` | `"xsmall" \| "small" \| "default" \| "large"` | `"default"` | Size of every Avatar in the group |
| `labels` | `{ more }` | English | Overrides the number's screen reader label, for translation |
