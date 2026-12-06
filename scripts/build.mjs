import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pages, siteTitle } from '../src/pages.mjs';

const src = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const shell = await readFile(new URL('shell.html', src), 'utf8');
const readFragment = async file => (await readFile(new URL(`content/${file}`, src), 'utf8')).trimEnd();

const rendered = await Promise.all(pages.map(async page => {
  const afterMain = [
    page.afterMain && await readFragment(page.afterMain),
    page.script && `  <script src="${page.script}"></script>`,
  ].filter(Boolean).join('\n');
  const fields = {
    TITLE: page.home ? siteTitle : `${page.heading} · ${siteTitle}`,
    STYLESHEET: page.stylesheet ?? 'chapter-pages.css',
    MAIN_CLASS: page.mainClass ? ` class="${page.mainClass}"` : '',
    HEADER_LABEL: page.home ? '<p class="label">BAMBU LAB · 使用手册</p>' : '<p><a href="index.html">← 手册首页</a></p>',
    HEADING: page.heading,
    CONTENT: await readFragment(page.file),
    AFTER_MAIN: afterMain ? `${afterMain}\n` : '',
  };
  const html = shell.replace(/{{([A-Z_]+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error(`Unknown shell field: ${key}`);
    return fields[key];
  });
  return [page.file, html];
}));

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await cp(new URL('assets/', src), dist, { recursive: true });
await Promise.all(rendered.map(([file, html]) => writeFile(new URL(file, dist), html)));
console.log(`Built ${rendered.length} pages and assets in dist/`);
