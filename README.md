# Crumb UI

A React UI kit for web apps. The styling is plain CSS, in light and dark.

> Crumb UI isn't published yet. `npm install crumbui` and crumbui.dev will work from the first release. Until then, [run it from this repository](#work-on-the-kit).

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

## With AI agents

Every page of the website is also a Markdown file, and `llms.txt` lists them all. An agent can read a component's rules, props and code from there:

- `https://crumbui.dev/llms.txt`
- `https://crumbui.dev/button.md`

[AGENTS.md](AGENTS.md) is for agents that work on the kit itself.

## Tests

Every change is tested in Chromium, Firefox and WebKit. The tests cover the package, the first React example on every page, and how the overlays behave. Axe checks the accessibility of every component's page, in light and dark. It can't find everything, and the kit hasn't been tested with a screen reader yet.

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
| `npm run change` | Adds a note about a change, for the next release |
| `npm test` | Checks the types, builds both, and tests them in Chromium, Firefox and WebKit. The first time, run `npx playwright install` |

| Folder | What's in it |
|---|---|
| `src` | The kit. One folder for each component: React, styles, scripts and its page as text |
| `site` | The website. `site/pages` has one file for each component |
| `scripts` | The builds |
| `tests` | The tests |
| `.changeset` | Notes about changes that aren't released yet |

Scripts that end in `-html.js` are for pages without React.

## Contribute

Pull requests aren't open yet. They will be soon. Until then, [open an issue](https://github.com/hipuku/crumbui/issues/new/choose) for a bug or an idea. [CONTRIBUTING.md](CONTRIBUTING.md) says what to put in it.

## Releases

[CHANGELOG.md](CHANGELOG.md) lists what changed in each version. [RELEASING.md](RELEASING.md) says how a version is made.

## Licence

[MIT](LICENSE)
