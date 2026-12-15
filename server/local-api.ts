import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const ALLOWED_DATASETS: Record<string, string> = {
  items: 'MLW-Unity/Assets/MLW/Resources/VillageItems.json',
  recipes: 'MLW-Unity/Assets/MLW/Resources/VillageRecipes.json',
  outfits: 'MLW-Unity/Assets/MLW/Resources/VillageOutfits.json',
  npcs: 'MLW-Unity/Assets/MLW/Resources/VillageNpcs.json',
  animals: 'MLW-Unity/Assets/MLW/Resources/VillageAnimals.json',
  stories: 'MLW-Unity/Assets/MLW/Resources/VillageStories.json',
  bosses: 'MLW-Unity/Assets/MLW/Resources/VillageBosses.json',
  reactions: 'MLW-Unity/Assets/MLW/Resources/VillageReactions.json',
  regions: 'MLW-Unity/Assets/MLW/Resources/VillageRegions.json',
  meta: 'MLW-managerAsset/data/studio-meta.json',
  manifest: 'MLW-Unity/Assets/MLW/Data/AssetManifest.json',
};

const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf-8');
}

export function resolveSafeConceptPath(conceptRoot: string, relativePath: string): string | null {
  const cleaned = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..')) return null;
  const full = path.resolve(conceptRoot, cleaned);
  const rootResolved = path.resolve(conceptRoot);
  if (!full.startsWith(rootResolved + path.sep) && full !== rootResolved) return null;
  return full;
}

export function localStudioApiPlugin(): Plugin {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const managerRoot = path.resolve(currentDir, '..');
  const repoRoot = path.resolve(managerRoot, '..');
  const conceptRoot = path.join(managerRoot, 'concept-art');

  return {
    name: 'mlw-local-studio-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const pathname = url.pathname;

        if (!pathname.startsWith('/api/')) {
          return next();
        }

        try {
          if (pathname === '/api/health' && req.method === 'GET') {
            return sendJson(res, 200, { ok: true, mode: 'local', repoRoot });
          }

          if (pathname === '/api/bundle' && req.method === 'GET') {
            const bundle: Record<string, unknown> = {};
            for (const [key, rel] of Object.entries(ALLOWED_DATASETS)) {
              const target = path.join(repoRoot, rel);
              try {
                const raw = await fs.readFile(target, 'utf-8');
                bundle[key] = JSON.parse(raw);
              } catch {
                bundle[key] = key === 'manifest' ? [] : key === 'meta' ? { entries: {} } : { [key]: [] };
              }
            }
            return sendJson(res, 200, bundle);
          }

          const dataMatch = pathname.match(/^\/api\/data\/([a-z]+)$/);
          if (dataMatch && req.method === 'PUT') {
            const key = dataMatch[1];
            const rel = ALLOWED_DATASETS[key];
            if (!rel || key === 'manifest') {
              return sendJson(res, 400, { error: `Unknown or read-only dataset: ${key}` });
            }
            const rawBody = await readBody(req);
            const parsed = JSON.parse(rawBody);
            const target = path.join(repoRoot, rel);
            await fs.mkdir(path.dirname(target), { recursive: true });
            await fs.writeFile(target, JSON.stringify(parsed, null, 2) + '\n', 'utf-8');
            return sendJson(res, 200, { ok: true, path: rel });
          }

          if (pathname === '/api/concept-art' && req.method === 'POST') {
            const body = JSON.parse(await readBody(req)) as {
              relativePath?: string;
              dataBase64?: string;
            };
            if (!body.relativePath || !body.dataBase64) {
              return sendJson(res, 400, { error: 'Missing relativePath or dataBase64' });
            }
            const ext = path.extname(body.relativePath).toLowerCase();
            if (!MIME_BY_EXT[ext]) {
              return sendJson(res, 400, { error: `Unsupported image extension: ${ext}` });
            }
            const safePath = resolveSafeConceptPath(conceptRoot, body.relativePath);
            if (!safePath) {
              return sendJson(res, 400, { error: 'Invalid concept art path' });
            }
            await fs.mkdir(path.dirname(safePath), { recursive: true });
            const bytes = Buffer.from(body.dataBase64, 'base64');
            await fs.writeFile(safePath, bytes);
            return sendJson(res, 200, { ok: true, relativePath: body.relativePath.replace(/\\/g, '/') });
          }

          if (pathname.startsWith('/api/concept-art/')) {
            const rel = decodeURIComponent(pathname.slice('/api/concept-art/'.length));
            const safePath = resolveSafeConceptPath(conceptRoot, rel);
            if (!safePath) {
              return sendJson(res, 400, { error: 'Invalid path' });
            }
            if (req.method === 'GET') {
              const ext = path.extname(safePath).toLowerCase();
              const data = await fs.readFile(safePath);
              res.statusCode = 200;
              res.setHeader('Content-Type', MIME_BY_EXT[ext] ?? 'application/octet-stream');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(data);
              return;
            }
            if (req.method === 'DELETE') {
              await fs.rm(safePath, { force: true });
              return sendJson(res, 200, { ok: true });
            }
          }

          return sendJson(res, 404, { error: 'Not found' });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Internal error';
          return sendJson(res, 500, { error: message });
        }
      });
    },
  };
}
