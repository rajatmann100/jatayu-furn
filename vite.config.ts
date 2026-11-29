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

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), studioRenderSavePlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
    chunkSizeWarningLimit: 650,
  },
});
