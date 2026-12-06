import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, readdir, stat } from 'node:fs/promises';
import { request } from 'node:http';
import { after, before, test } from 'node:test';
import { createPreviewServer } from '../scripts/preview.mjs';

const dist = new URL('../dist/', import.meta.url);
const routes = ['index.html', 'manual.html', 'h2c.html', 'ams.html'];

for (const route of routes) {
  test(`${route} has external assets and valid local links`, async () => {
    const page = new URL(route, dist);
    const html = await readFile(page, 'utf8');
    assert.match(html, /^<!doctype html>/);
    assert.doesNotMatch(html, /<style\b|\sstyle\s*=|<script\b(?![^>]*\bsrc=)|\son\w+\s*=/i);
    assert.match(html, /href="site\.css"/);

    for (const [, reference] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(reference, page);
      assert.ok(url.href.startsWith(dist.href), `${route}: ${reference} leaves dist/`);
      assert.ok((await stat(url)).isFile(), `${route}: ${reference} is not a file`);
      if (url.hash) {
        const target = url.pathname === page.pathname ? html : await readFile(url, 'utf8');
        assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route}: missing ${reference}`);
      }
    }
    if (route === 'ams.html') {
      assert.match(html, /<main class="with-floating-toc">/);
      assert.match(html, /<\/main>\s*<nav class="floating-toc" id="ams-toc"/);
      assert.match(html, /<script src="ams-toc\.js"><\/script>/);
    }
  });
}

test('all original images are published unchanged', async () => {
  const source = new URL('../src/assets/', import.meta.url);
  const images = await readdir(new URL('images/', source));
  assert.deepEqual(await readdir(new URL('images/', dist)), images);
  for (const image of ['favicon.png', ...images.map(name => `images/${name}`)]) {
    assert.deepEqual(await readFile(new URL(image, dist)), await readFile(new URL(image, source)), image);
  }
});

let server;
before(async () => {
  server = await createPreviewServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
});
after(() => server && new Promise((resolve, reject) => {
  server.close(error => error ? reject(error) : resolve());
}));

// Use a raw request path so the client does not remove dot segments.
function get(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port: server.address().port, path, method }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
}

test('preview serves each page and assets with GET and HEAD', async () => {
  const paths = {
    '/': ['index.html', 'text/html'],
    ...Object.fromEntries(routes.map(file => [`/${file}`, [file, 'text/html']])),
    '/chapter-pages.css?v=3': ['chapter-pages.css', 'text/css'],
    '/ams-toc.js': ['ams-toc.js', 'text/javascript'],
    '/favicon.png': ['favicon.png', 'image/png'],
    '/images/ams-2-pro-rotating-drying.gif': ['images/ams-2-pro-rotating-drying.gif', 'image/gif'],
  };
  for (const [path, [file, type]] of Object.entries(paths)) {
    const expected = await readFile(new URL(file, dist));
    for (const method of ['GET', 'HEAD']) {
      const response = await get(path, method);
      assert.equal(response.status, 200, `${method} ${path}`);
      assert.equal(response.headers['content-type'].split(';')[0], type);
      assert.equal(Number(response.headers['content-length']), expected.length);
      assert.deepEqual(response.body, method === 'GET' ? expected : Buffer.alloc(0));
    }
  }
});

test('preview rejects invalid paths and unsupported methods', async () => {
  for (const path of ['/missing.html', '/images/', '/src/shell.html', '/../package.json', '/%2e%2e/package.json', '/%2e%2e%5cpackage.json']) {
    assert.equal((await get(path)).status, 404, path);
  }
  assert.equal((await get('/%')).status, 400);
  const response = await get('/', 'POST');
  assert.equal(response.status, 405);
  assert.equal(response.headers.allow, 'GET, HEAD');
});
