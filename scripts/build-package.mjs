// Builds dist, the npm package: JavaScript, types and styles
import { execFileSync } from 'node:child_process';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ROOT, SRC, slugs, styles } from './kit.mjs';

const OUT = join(ROOT, 'dist');
await rm(OUT, { recursive: true, force: true });
execFileSync(process.execPath, [join(ROOT, 'node_modules/typescript/bin/tsc'), '--noEmit', 'false', '--declaration', '--rootDir', 'src', '--outDir', 'dist', '-p', 'tsconfig.build.json'], { cwd: ROOT, stdio: 'inherit' });

// Node and strict bundlers need the ending on every import. The source leaves it out, so that copied files work anywhere
for (const file of await readdir(OUT, { recursive: true })) {
  if (!/\.(js|d\.ts)$/.test(file)) continue;
  let text = await readFile(join(OUT, file), 'utf8');
  // Types don't need the styles, and a project with no types for CSS files would show an error for each one
  if (file.endsWith('.d.ts')) text = text.replace(/^import ["'][^"']+\.css["'];\n/gm, '');
  await writeFile(join(OUT, file), text.replace(/(from |import\()(["'])(\.\.?\/[^"']+)\2/g, (all, start, quote, path) => /\.(js|css)$/.test(path) ? all : `${start}${quote}${path}.js${quote}`));
}
await cp(join(SRC, 'tokens.css'), join(OUT, 'tokens.css'));
for (const slug of await slugs()) for (const file of await readdir(join(SRC, slug))) if (file.endsWith('.css')) await cp(join(SRC, slug, file), join(OUT, slug, file));
await writeFile(join(OUT, 'styles.css'), await styles());
for (const name of ['styles', 'tokens']) await writeFile(join(OUT, `${name}.css.d.ts`), 'export {};\n');
