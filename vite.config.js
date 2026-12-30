import { join } from 'node:path';
import { defineConfig } from 'vite';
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

export default defineConfig({
  root: join(ROOT, 'site'),
  // Addresses inside the pages are relative, so the site works from any folder
  base: './',
  plugins: [files],
  server: { port: 4400, fs: { allow: [ROOT] } },
  preview: { port: 4401 },
  build: { outDir: join(ROOT, 'dist-site'), emptyOutDir: true, target: 'es2022', rolldownOptions: { input: [join(ROOT, 'site/index.html'), join(ROOT, 'site/screen.html')] } },
});
