import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { pages, siteTitle } from '../src/pages.mjs';

const src = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const shell = await readFile(new URL('shell.html', src), 'utf8');
const readFragment = async file => (await readFile(new URL(`content/${file}`, src), 'utf8')).trimEnd();

const escapeHtml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const link = (href, label) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;

function renderTocList(entries, indent, ordered = true) {
  const tag = ordered ? 'ol' : 'ul';
  const items = entries.map(([href, label, children]) => {
    const nested = children?.length ? `\n${renderTocList(children, `${indent}    `, false)}\n${indent}  ` : '';
    return `${indent}  <li>${link(href, label)}${nested}</li>`;
  });
  return [`${indent}<${tag}>`, ...items, `${indent}</${tag}>`].join('\n');
}

function renderChapter(page, content) {
  const tocTitle = page.tocHeadingHref ? link(page.tocHeadingHref, page.heading) : escapeHtml(page.heading);
  return `    <div class="page-layout">
      <nav class="page-toc" aria-label="手册目录">
        <p>${tocTitle}</p>
${renderTocList(page.toc, '        ')}
      </nav>
      <div class="page-content">
${content}
      </div>
      <button type="button" class="toc-toggle" aria-expanded="false" aria-label="打开目录">目录</button>
    </div>
    <script src="toc-drawer.js"></script>`;
}

const rendered = await Promise.all(pages.map(async page => {
  const content = await readFragment(page.file);
  const fields = {
    TITLE: page.home ? siteTitle : `${page.heading} · ${siteTitle}`,
    STYLESHEET: page.stylesheet ?? 'chapter-pages.css',
    MAIN_CLASS: page.mainClass ? ` class="${page.mainClass}"` : '',
    HEADER_LABEL: page.home ? '<p class="label">BAMBU LAB · 使用手册</p>' : '<p><a href="index.html">← 手册首页</a></p>',
    HEADING: page.heading,
    CONTENT: page.home ? content : renderChapter(page, content),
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
