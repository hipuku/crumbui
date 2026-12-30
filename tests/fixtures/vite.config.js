// The examples, using the built package the way a project would
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../..');
export default defineConfig({
  root: HERE,
  resolve: { alias: { crumbui: join(ROOT, 'dist/index.js') } },
  server: { port: 4402, strictPort: true, fs: { allow: [ROOT] } },
  // A picture in Card's example that isn't there
  plugins: [{ name: 'picture', configureServer: s => { s.middlewares.use('/logo.png', (_, r) => { r.setHeader('content-type', 'image/svg+xml'); r.end('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"/>'); }); } }],
});
