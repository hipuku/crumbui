// What each guide says. The page and its text version are both made from this. `code` in backticks becomes a chip
const FONTS = 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400..500&family=Mona+Sans:wght@400..600&display=swap';
const SEND = 'import { Button } from "crumbui"\n\nconst sendFeedback = () => fetch("/api/feedback", { method: "POST" })\n\nexport function Send() {\n  return <Button variant="primary" action={sendFeedback}>Send feedback</Button>\n}';
// The theme, before the page is drawn. `saved` also reads what someone chose
const theme = saved => `const dark = matchMedia("(prefers-color-scheme: dark)")\nconst set = () => { document.documentElement.dataset.theme = ${saved ? 'localStorage.theme ?? (dark.matches ? "dark" : "light")' : 'dark.matches ? "dark" : "light"'} }\nset()\ndark.addEventListener("change", set)`;
const indent = (text, by) => text.replace(/^(?=.)/gm, ' '.repeat(by));

export default {
  slug: 'installation', title: 'Installation', lead: 'How to add the kit to a project, and what it needs.', also: 'install, get started, setup, quick start, npm, dark mode, fonts, vite, next.js, theme, server rendering, ssr',
  sections: [
    { id: 'install', title: 'Install the package', sub: 'It isn’t published yet, so these commands don’t work until it is.', parts: [{ name: 'Ways to install', ways: {
      React: ['shell', 'npm install crumbui', 'Every component, with its types. It needs React 19 or newer.'],
      'Copy code': ['shell', 'npx shadcn@latest add https://crumbui.dev/r/button.json', 'Copies one component and what it needs into `components/crumb`, where you can edit it. Then import it from there: `@/components/crumb/button/Button`. If your project has no `components.json`, it asks to make one.'],
      HTML: ['html', '<link rel="stylesheet" href="node_modules/crumbui/dist/styles.css">\n\n<button type="button" class="crumb-button" data-variant="primary">\n  <span class="crumb-button-label">Send feedback</span>\n</button>', 'For pages without React. Install the package first. If your server doesn’t serve `node_modules`, copy the file to where your styles are. Every component’s page has its HTML, and says if it needs a script.'],
    } }] },
    { id: 'tokens', title: 'Import the tokens', sub: 'Once, before your own styles. Then your styles can use the tokens, and change them.', parts: [{ name: 'Where to import the tokens', ways: {
      Vite: ['jsx', 'import "crumbui/tokens.css"\nimport "./index.css"', 'In `src/main.tsx`.'],
      'Next.js': ['jsx', 'import "crumbui/tokens.css"\nimport "./globals.css"', 'In `app/layout.tsx`.'],
    } }] },
    { id: 'component', title: 'Add a component', sub: 'Each component brings its own styles.', parts: [{ live: 'button', name: 'Ways to add a component', ways: {
      Vite: ['jsx', SEND, 'The button shows that it’s loading until `sendFeedback` finishes. Use your own address instead of `/api/feedback`.'],
      'Next.js': ['jsx', `"use client"\n\n${SEND}`, 'It needs `use client` because it passes a function. A Button without one, such as a link with `href`, works in a server component.'],
    } }] },
    { id: 'page', title: 'Set the page’s colours and text', sub: 'The kit only styles its own components. This gives the rest of the page the same background, colour and text.', parts: [
      { code: 'body {\n  margin: 0;\n  background: var(--crumb-color-bg);\n  color: var(--crumb-color-ink);\n  font: var(--crumb-text-body);\n}', lang: 'css', name: 'Page styles', note: 'In your own styles: `src/index.css` with Vite, `app/globals.css` with Next.js.' },
    ] },
    { id: 'fonts', title: 'Add the fonts', sub: 'The kit uses Mona Sans, and Geist Mono for code. It doesn’t load them. Without them, it uses the system’s fonts.', parts: [
      { code: `<link rel="stylesheet" href="${FONTS}" />`, lang: 'html', name: 'Fonts', note: 'In the head: `index.html` with Vite, `app/layout.tsx` with Next.js.' },
    ] },
    { id: 'theme', title: 'Dark mode', sub: 'It’s light until `data-theme` says dark. The attribute also works on one part of a page.', parts: [{ name: 'Ways to set the theme', ways: {
      'Always dark': ['html', '<html data-theme="dark">', 'For an app with one theme.'],
      'Automatic': ['html', `<script>\n${indent(theme(false), 2)}\n</script>`, 'The same as the computer. Put it in the head, before the styles, so the page doesn’t flash. It changes when the computer’s setting does.'],
      'With a setting': ['html', `<script>\n${indent(theme(true), 2)}\n</script>`, 'The same as the computer, until someone chooses. Your setting saves `dark` or `light` as `localStorage.theme`, and sets `document.documentElement.dataset.theme` to the same.'],
    } }] },
    { id: 'together', title: 'All of it together', sub: 'The tokens, the fonts and automatic dark mode, in the files they go in.', parts: [{ name: 'The files', ways: {
      Vite: ['html', `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Your app</title>\n    <script>\n${indent(theme(false), 6)}\n    </script>\n    <link rel="stylesheet" href="${FONTS}" />\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>`, 'This is `index.html`. The tokens are imported in `src/main.tsx`.'],
      'Next.js': ['jsx', `import type { ReactNode } from "react"\nimport "crumbui/tokens.css"\nimport "./globals.css"\n\nconst theme = \`\n${indent(theme(false), 2)}\n\`\n\nexport default function Layout({ children }: { children: ReactNode }) {\n  return (\n    <html lang="en" suppressHydrationWarning>\n      <head>\n        <script dangerouslySetInnerHTML={{ __html: theme }} />\n        <link rel="stylesheet" href="${FONTS}" />\n      </head>\n      <body>{children}</body>\n    </html>\n  )\n}`, 'This is `app/layout.tsx`. The script sets `data-theme` before React starts, so `suppressHydrationWarning` tells React to expect it.'],
    } }] },
    { id: 'needs', title: 'What it needs', parts: [{ name: 'Requirements', heads: [['Name', 'name'], ['Description', 'words']], rows: [
      ['React', 'Version 19 or newer. The HTML version doesn’t need React'],
      ['Bundler', 'One that can import CSS from a package. Tested with Vite and Next.js'],
      ['Next.js', 'Components that need the browser already have `use client`. Your own file needs it too if it passes a function, such as `action`'],
      ['Server rendering', 'Next.js needs nothing more. With Vite, add `ssr: { noExternal: ["crumbui"] }` to its config, because Node can’t import CSS'],
      ['TypeScript', 'Optional. The types are in the package'],
      ['Browsers', 'Tested in the current engines of Chrome, Firefox and Safari. Older versions aren’t tested'],
    ] }] },
    { id: 'next', title: 'Next', parts: [{ cards: ['tokens', 'accessibility', 'ai-agents'] }] },
  ],
};
