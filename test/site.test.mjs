import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, readdir, stat } from 'node:fs/promises';
import { request } from 'node:http';
import { after, before, test } from 'node:test';
import { createPreviewServer } from '../scripts/preview.mjs';
import { pages } from '../src/pages.mjs';

const dist = new URL('../dist/', import.meta.url);
const routes = pages.map(({ file }) => file);
const tocLinks = markup => [...markup.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([, href, label]) => [href, label]);
const flattenToc = entries => entries.flatMap(([href, label, children = []]) => [[href, label], ...flattenToc(children)]);
const countNestedLists = entries => entries.reduce((count, [, , children = []]) => count + (children.length ? 1 + countNestedLists(children) : 0), 0);

for (const { file: route, home, toc, tocHeadingHref } of pages) {
  test(`${route} has external assets and valid local links`, async () => {
    const page = new URL(route, dist);
    const html = await readFile(page, 'utf8');
    assert.match(html, /^<!doctype html>/);
    assert.doesNotMatch(html, /<style\b|\sstyle\s*=|<script\b(?![^>]*\bsrc=)|\son\w+\s*=/i);
    assert.match(html, /href="site\.css"/);

    for (const [, reference] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = new URL(reference, page);
      if (url.protocol === 'https:') continue; // External documentation is not part of the local build.
      assert.ok(url.href.startsWith(dist.href), `${route}: ${reference} leaves dist/`);
      assert.ok((await stat(url)).isFile(), `${route}: ${reference} is not a file`);
      if (url.hash) {
        const target = url.pathname === page.pathname ? html : await readFile(url, 'utf8');
        assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route}: missing ${reference}`);
      }
    }
  });

  test(`${route} ${home ? 'keeps chapter cards without a TOC' : 'has one shared TOC before the content'}`, async () => {
    const html = await readFile(new URL(route, dist), 'utf8');
    if (home) {
      assert.doesNotMatch(html, /<nav\b|page-toc|page-layout/);
      const cards = [...html.matchAll(/<a class="card" href="([^"]+)"/g)].map(([, href]) => href);
      assert.deepEqual(cards, pages.filter(page => !page.home).map(({ file }) => file));
      return;
    }
    assert.equal([...html.matchAll(/<nav\b/g)].length, 1);
    const sidebar = html.match(/<div class="page-layout">\s*<nav class="page-toc" aria-label="手册目录">([\s\S]*?)<\/nav>\s*<div class="page-content">/);
    assert.ok(sidebar, `${route}: missing shared TOC before content`);
    const markup = sidebar[1];
    assert.match(markup, /^\s*<p>.+<\/p>\s*<ol>\s*<li>[\s\S]+<\/li>\s*<\/ol>\s*$/);
    assert.equal([...markup.matchAll(/<ul>/g)].length, countNestedLists(toc));
    const links = tocLinks(markup);
    assert.deepEqual(links.map(([href]) => href), [
      ...(tocHeadingHref ? [tocHeadingHref] : []),
      ...flattenToc(toc).map(([href]) => href),
    ]);
    assert.ok(links.every(([href]) => href.startsWith('#')), `${route}: TOC must use same-page anchors`);
    assert.doesNotMatch(html, /floating-toc|ams-toc/);
  });
}

test('slicing TOC follows the expected link labels and order', async () => {
  const html = await readFile(new URL('manual.html', dist), 'utf8');
  assert.deepEqual(tocLinks(html.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1]), [
    ['#slicing', '切片设置'],
    ['#layer', '层高'],
    ['#first-layer', '首层层高'],
    ['#repair', '非流形与模型修复'],
    ['#seam', '接缝位置'],
    ['#single-wall', '顶面单层墙'],
    ['#fuzzy', '绒毛表面'],
    ['#support', '支撑间距'],
    ['#brim-ears', '耳状 Brim'],
    ['#multi-material-printing', '多材料打印'],
    ['#mixed-material-support', '异料支撑'],
    ['#pla-petg-mutual-support', 'PLA 与 PETG 互相支撑'],
    ['#temperature-gap-risk', '温差风险'],
    ['#interlocking-beams', '互锁梁'],
  ]);
});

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
    '/site.css': ['site.css', 'text/css'],
    '/slicing.css': ['slicing.css', 'text/css'],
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

test('the old AMS TOC assets and styles are not published', async () => {
  for (const path of ['/ams-toc.js', '/ams-toc.html']) {
    assert.equal((await get(path)).status, 404, path);
  }
  const css = await readFile(new URL('chapter-pages.css', dist), 'utf8');
  assert.doesNotMatch(css, /floating-toc/);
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
