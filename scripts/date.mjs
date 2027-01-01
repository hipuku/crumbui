// Puts today's date under the newest version in CHANGELOG.md, if it has none. Runs after `changeset version`
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT } from './kit.mjs';

const file = join(ROOT, 'CHANGELOG.md'), text = await readFile(file, 'utf8');
const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
await writeFile(file, text.replace(/^(## .+\n)\n(?!\d{1,2} [A-Z][a-z]+ \d{4}\n)/m, `$1\n${today}\n\n`));
