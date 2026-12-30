import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import { addresses } from './scripts/addresses.mjs';
import { handouts } from './scripts/handouts.mjs';
import { ROOT } from './scripts/kit.mjs';

const TYPES = { md: 'text/markdown', json: 'application/json', txt: 'text/plain' };
/** Makes the text pages and the copy files from src, while working and in the build */
const files = {
  name: 'handouts',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const path = request.url.split('?')[0].slice(1);
      if (!/^(r\/)?[\w-]+\.(md|json|txt)$/.test(path)) return next();
      const text = (await handouts()).get(path);
      if (!text) return next();
      response.setHeader('content-type', `${TYPES[path.split('.').pop()]}; charset=utf-8`); response.end(text);
    });
  },
  async generateBundle() { for (const [fileName, source] of await handouts()) this.emitFile({ type: 'asset', fileName, source }); },
};

// In the build, each page gets its own HTML file
const pages = { name: 'pages', generateBundle: { order: 'post', async handler(_, bundle) {
  const index = bundle['index.html']; for (const [fileName, source] of await addresses(String(index.source))) if (fileName === 'index.html') index.source = source; else this.emitFile({ type: 'asset', fileName, source });
} } };

// GSAP isn't MIT like the rest. Its notice has to stay with its code, and the build takes comments out
const GSAP = `/*! GSAP ${JSON.parse(readFileSync(join(ROOT, 'node_modules/gsap/package.json'), 'utf8')).version}. https://gsap.com. Copyright 2008-2026, GreenSock. All rights reserved. Subject to the terms at https://gsap.com/standard-license */`;
const notice = { name: 'gsap-notice', generateBundle: { order: 'post', handler(_, files) { for (const f of Object.values(files)) if (f.type === 'chunk' && Object.keys(f.modules).some(m => m.includes('node_modules/gsap'))) f.code = `${GSAP}\n${f.code}`; } } };

export default defineConfig({
  root: join(ROOT, 'site'),
  plugins: [files, pages, notice],
  server: { port: 4400, fs: { allow: [ROOT] } },
  preview: { port: 4401 },
  build: { outDir: join(ROOT, 'dist-site'), emptyOutDir: true, target: 'es2022', rolldownOptions: { input: [join(ROOT, 'site/index.html'), join(ROOT, 'site/screen.html')] } },
});
