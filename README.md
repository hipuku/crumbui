# Crumb UI

A React UI kit for web apps. The styling is plain CSS, in light and dark.

## Install

```bash
npm install crumbui
```

It needs React 19, and a bundler that can import CSS from a package, such as Vite or Next.js.

## Use

```tsx
import { Button } from "crumbui";

export function Send() {
  return <Button variant="primary">Send feedback</Button>;
}
```

Each component brings its own styles.

## Fonts

The kit uses Mona Sans, and Geist Mono for code. It doesn't load them. Add them to your page, or it uses the system font:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400..500&family=Mona+Sans:wght@400..600&display=swap">
```

## Dark mode

```html
<html data-theme="dark">
```

## Tokens

Every colour, space, corner, height and time is a CSS variable that starts with `--crumb-`. Import them once, before your own styles, and your styles can use and change them:

```tsx
import "crumbui/tokens.css";
import "./index.css";
```

## Without React

`crumbui/styles.css` holds every component's styles in one file. The HTML for each one is on its page at [crumbui.dev](https://crumbui.dev).

## Work on the kit

You need Node 22.12 or newer.

```bash
npm install
npm run dev
```

The website opens at [localhost:4400](http://localhost:4400), and changes show at once.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the website |
| `npm run build` | Builds the package into `dist`, and the website into `dist-site` |
| `npm run typecheck` | Checks the types, and the React example on every page |
| `npm test` | Checks the types, builds both, and tests them in Chromium, Firefox and WebKit. The first time, run `npx playwright install` |

| Folder | What's in it |
|---|---|
| `src` | The kit. One folder for each component: React, styles, scripts and its page as text |
| `site` | The website. `site/pages` has one file for each component |
| `scripts` | The builds |
| `tests` | The tests |

Scripts that end in `-html.js` are for pages without React.

## Licence

[MIT](LICENSE)
