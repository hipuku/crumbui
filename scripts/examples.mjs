// Makes one page from the first React example on every component's page. It's type checked and rendered, so the examples can't go out of date
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, read, slugs } from './kit.mjs';

const names = new Set(), parts = [];
for (const slug of await slugs()) {
  let code = (await read(slug, `${slug}.md`)).match(/^```(?:tsx|jsx)\n([\s\S]*?)^```/m)[1];
  for (const [, list] of code.matchAll(/import \{([^}]*)\} from "crumbui"\n/g)) for (const name of list.split(',')) names.add(name.trim());
  code = code.replace(/^import .*\n/gm, '').trim();
  // Toast's example is only calls. They run from a Button
  const at = slug === 'toast' ? -1 : code.startsWith('<') ? 0 : code.indexOf('\n<');
  const before = at < 0 ? '' : code.slice(0, at), body = at < 0 ? `<Button onClick={() => {\n${code}\n}}>Toast</Button>` : code.slice(at);
  parts.push(`function Example${parts.length}() {\n  const [page, setPage] = useState(3);\n  ${before}\n  return <section data-example="${slug}">${body}</section>;\n}`);
}
await writeFile(join(ROOT, 'tests/fixtures/examples.tsx'), `// Made by scripts/examples.mjs. Don't edit it
import { useState } from "react";
import { ${[...names].sort().join(', ')} } from "crumbui";
import { BinIcon, BoardIcon, CalendarIcon, ClientsIcon, Comments, CopyIcon, Feedback, FeedbackIcon, FileList, Files, ListIcon, ProjectsIcon, RenameIcon, changeView, clients, duplicate, file, files, people, photo, remove, rename, restore, save, saveComments, saveDownloads, saveQuality, sendFeedback, upload } from "./things";

${parts.join('\n\n')}

export const Examples = () => <main>${parts.map((_, i) => `<Example${i} />`).join('')}</main>;
`);
