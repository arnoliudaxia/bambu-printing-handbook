export const siteTitle = '拓竹打印机手册';

export const pages = [
  { file: 'index.html', heading: siteTitle, home: true },
  { file: 'manual.html', heading: '切片设置', stylesheet: 'slicing.css' },
  { file: 'h2c.html', heading: '拓竹 H2C' },
  {
    file: 'ams.html',
    heading: 'AMS',
    mainClass: 'with-floating-toc',
    afterMain: 'ams-toc.html',
    script: 'ams-toc.js',
  },
  { file: 'troubleshooting.html', heading: '故障排除' },
  { file: 'materials.html', heading: '打印材料', mainClass: 'materials-page' },
];
