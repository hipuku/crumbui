# Working on Crumb UI

A React UI kit in plain CSS, with a website that documents it. You need Node 22.12 or newer.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the website at localhost:4400 |
| `npm run typecheck` | Checks the types, and the React example on every page |
| `npm run build` | Builds the package and the website. The browser tests use the built website, so run it before them |
| `npm run test:browsers` | Tests in Chromium, Firefox and WebKit |
| `npm test` | All of the above |
| `npx changeset add --patch crumbui -m "Button: …"` | Adds a change note without asking questions. Use `--minor` or `--major` when it fits |

## Where things are

- `src/<component>`: React (`.tsx`), styles (`.css`), scripts, and the component's page as text (`.md`). Scripts that end in `-html.js` are for pages without React.
- `src/tokens.css`: every colour, space, corner, height and time, in light and dark.
- `site/pages/<component>.js`: the component's page on the website.
- `.changeset`: notes about changes that aren't released yet.
- `site/guides`: the pages under Getting started. Each one also becomes a text page.

## Rules

- Use a token for every colour, space, corner and time. Don't add one without asking.
- React and plain HTML share the same CSS and scripts. A change to one has to work in both.
- Follow the names that are there: `variant`, `size`, `label`, `description`, `error`.
- Everything works with a keyboard, in dark mode, and with reduced motion.
- When a prop changes, change its type, its page and its `.md` file too.
- After a change to colours or sizes, run `node scripts/measure.mjs`. It updates the test results on the website.
- Text on the website is documentation: short, plain, and British spelling.

## Changes

- Make each change on its own branch, with one pull request. `main` takes nothing else.
- A change in `src` needs a change note. If people who use the kit won't notice it, run `npx changeset add --empty`. [RELEASING.md](RELEASING.md) says which version number to pick.
- Write the note for someone who uses the kit: the component, then what's different. "Menu: the last item no longer closes the menu twice."
- Don't edit the version in `package.json` or anything in `CHANGELOG.md`. The release does both.
- Don't publish, merge or start a workflow. A person does that.
- Run `npm test` before you say a change is done, and say what you didn't test.
