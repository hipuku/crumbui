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

## Where things are

- `src/<component>`: React (`.tsx`), styles (`.css`), scripts, and the component's page as text (`.md`). Scripts that end in `-html.js` are for pages without React.
- `src/tokens.css`: every colour, space, corner, height and time, in light and dark.
- `site/pages/<component>.js`: the component's page on the website.
- `site/guides`: the pages under Getting started. Each one also becomes a text page.

## Rules

- Use a token for every colour, space, corner and time. Don't add one without asking.
- React and plain HTML share the same CSS and scripts. A change to one has to work in both.
- Follow the names that are there: `variant`, `size`, `label`, `description`, `error`.
- Everything works with a keyboard, in dark mode, and with reduced motion.
- When a prop changes, change its type, its page and its `.md` file too.
- After a change to colours or sizes, run `node scripts/measure.mjs`. It updates the test results on the website.
- Text on the website is documentation: short, plain, and British spelling.
