import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function studioRenderSavePlugin(): Plugin {
  return {
    name: 'jatayu-studio-render-saver',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__save-render', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const { filename, subdir, dataUrl } = JSON.parse(body) as {
              filename: string;
              subdir?: string;
              dataUrl: string;
            };
            const safeName = path.basename(filename);
            const safeSubdir = subdir === 'parts' ? 'parts' : '';
            const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
            const outDir = path.resolve(process.cwd(), 'public/renders', safeSubdir);
            fs.mkdirSync(outDir, { recursive: true });
            fs.writeFileSync(path.join(outDir, safeName), Buffer.from(base64, 'base64'));
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: true,
                saved: `/renders/${safeSubdir ? `${safeSubdir}/` : ''}${safeName}`,
              })
            );
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
      });
    },
  };
}

/**
 * Local and manual builds stay relative (`./`), which works at any subpath.
 * The Pages workflow sets PAGES_BASE_PATH to `/jatayu-furn`.
 */
function pagesBase(): string {
  const raw = process.env.PAGES_BASE_PATH?.trim() ?? '';
  if (raw === '' || raw === '/' || raw === './') return './';
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  return path.endsWith('/') ? path : `${path}/`;
}

export default defineConfig({
  base: pagesBase(),
  plugins: [react(), tailwindcss(), studioRenderSavePlugin()],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
        },
      },
    },
  },
});
