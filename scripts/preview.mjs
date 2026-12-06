import { createServer } from 'node:http';
import { lstat, readFile, realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const types = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
}));

function isInside(root, file) {
  const path = relative(root, file);
  return path !== '' && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

export async function createPreviewServer() {
  if (!(await lstat(dist)).isDirectory()) throw new Error('Expected a dist/ directory. Run npm run build.');
  const root = await realpath(dist);
  return createServer(async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    let pathname;
    try {
      // Preserve dot segments until validation; URL parsing would normalize them.
      pathname = decodeURIComponent(req.url.split('?')[0]);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const segments = (pathname === '/' ? '/index.html' : pathname).slice(1).split('/');
    if (!pathname.startsWith('/') || segments.some(part =>
      !part || /[. ]$|[<>:"|?*\\\x00-\x1f]/.test(part))) {
      res.writeHead(404).end();
      return;
    }

    const candidate = resolve(root, ...segments);
    if (!isInside(root, candidate)) {
      res.writeHead(404).end();
      return;
    }
    try {
      // Check the resolved target as well, so links cannot serve files outside dist/.
      const file = await realpath(candidate);
      const info = isInside(root, file) && await stat(file);
      if (!info || !info.isFile()) {
        res.writeHead(404).end();
        return;
      }
      const body = req.method === 'GET' ? await readFile(file) : undefined;
      res.writeHead(200, {
        'Content-Type': types.get(extname(file).toLowerCase()) ?? 'application/octet-stream',
        'Content-Length': body?.length ?? info.size,
        'Cache-Control': 'no-store',
      }).end(body);
    } catch (error) {
      res.writeHead(['ENOENT', 'ENOTDIR'].includes(error.code) ? 404 : 500).end();
    }
  });
}
