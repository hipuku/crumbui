// What's in src, for the other scripts
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = join(ROOT, 'src');
export const read = (...path) => readFile(join(SRC, ...path), 'utf8');
/** Every component's folder, in alphabetical order */
export const slugs = async () => (await readdir(SRC, { withFileTypes: true })).filter(f => f.isDirectory()).map(f => f.name).sort();
/** All the kit's styles in one text, in the order styles.css imports them */
export const styles = async () => (await Promise.all([...(await read('styles.css')).matchAll(/@import "\.\/([^"]+)"/g)].map(([, file]) => read(file)))).join('\n');
