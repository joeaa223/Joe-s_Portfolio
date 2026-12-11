import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const MAX_BODY_BYTES = 20 * 1024 * 1024; // 20MB

function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('Payload too large (max 20MB)'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(JSON.parse(raw) as T);
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function sanitizeFilename(name: string): string {
  const ext = path.extname(name).toLowerCase();
  const base = path
    .basename(name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext) ? ext : '.png';
  return `${Date.now()}-${base || 'image'}${safeExt}`;
}

export function portfolioStudioPlugin(): Plugin {
  return {
    name: 'vite-plugin-portfolio-studio',
    apply: 'serve',
    configureServer(server) {
      const rootDir = server.config.root;
      const dataDir = path.resolve(rootDir, 'src/data');
      const projectsPath = path.join(dataDir, 'projects.json');
      const profilePath = path.join(dataDir, 'profile.json');
      const uploadsDir = path.resolve(rootDir, 'public/uploads');

      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0];
        if (!url || !url.startsWith('/api/local/')) {
          return next();
        }

        try {
          if (url === '/api/local/projects' && req.method === 'GET') {
            const raw = fs.existsSync(projectsPath) ? fs.readFileSync(projectsPath, 'utf-8') : '[]';
            sendJson(res, 200, JSON.parse(raw));
            return;
          }

          if (url === '/api/local/projects' && req.method === 'POST') {
            const body = await readJsonBody<unknown>(req);
            if (!Array.isArray(body)) {
              sendJson(res, 400, { error: 'Expected an array of projects' });
              return;
            }
            fs.mkdirSync(dataDir, { recursive: true });
            fs.writeFileSync(projectsPath, JSON.stringify(body, null, 2) + '\n', 'utf-8');
            sendJson(res, 200, { ok: true, count: body.length });
            return;
          }

          if (url === '/api/local/profile' && req.method === 'GET') {
            const raw = fs.existsSync(profilePath) ? fs.readFileSync(profilePath, 'utf-8') : '{}';
            sendJson(res, 200, JSON.parse(raw));
            return;
          }

          if (url === '/api/local/profile' && req.method === 'POST') {
            const body = await readJsonBody<Record<string, unknown>>(req);
            fs.mkdirSync(dataDir, { recursive: true });
            fs.writeFileSync(profilePath, JSON.stringify(body, null, 2) + '\n', 'utf-8');
            sendJson(res, 200, { ok: true });
            return;
          }

          if (url === '/api/local/upload' && req.method === 'POST') {
            const body = await readJsonBody<{ filename?: string; dataUrl?: string }>(req);
            if (!body.dataUrl || typeof body.dataUrl !== 'string') {
              sendJson(res, 400, { error: 'Missing dataUrl' });
              return;
            }
            const match = body.dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
            if (!match) {
              sendJson(res, 400, { error: 'Invalid image dataUrl format' });
              return;
            }
            const buffer = Buffer.from(match[2], 'base64');
            fs.mkdirSync(uploadsDir, { recursive: true });
            const filename = sanitizeFilename(body.filename || 'screenshot.png');
            const targetPath = path.join(uploadsDir, filename);
            fs.writeFileSync(targetPath, buffer);
            sendJson(res, 200, { ok: true, url: `/uploads/${filename}`, filename });
            return;
          }

          if (url === '/api/local/delete-upload' && req.method === 'POST') {
            const body = await readJsonBody<{ url?: string }>(req);
            if (!body.url || !body.url.startsWith('/uploads/')) {
              sendJson(res, 400, { error: 'Invalid upload url' });
              return;
            }
            const filename = path.basename(body.url);
            const targetPath = path.resolve(uploadsDir, filename);
            if (targetPath.startsWith(uploadsDir) && fs.existsSync(targetPath)) {
              fs.unlinkSync(targetPath);
            }
            sendJson(res, 200, { ok: true });
            return;
          }

          sendJson(res, 404, { error: 'Not found' });
        } catch (err) {
          sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Internal server error',
          });
        }
      });
    },
  };
}
