export const siteTitle = '拓竹打印机手册';

// TOC entries are [href, label, optional children] in reading order.
const chapters = [
  {
    file: 'manual.html',
    heading: '切片设置',
    stylesheet: 'slicing.css',
    mainClass: 'slicing-page',
    tocHeadingHref: '#slicing',
    toc: [
      ['#layer', '层高', [['#first-layer', '首层层高']]],
      ['#repair', '非流形与模型修复'],
      ['#seam', '接缝位置'],
      ['#single-wall', '顶面单层墙'],
      ['#fuzzy', '绒毛表面'],
      ['#support', '支撑间距'],
      ['#brim-ears', '耳状 Brim'],
      ['#multi-material-printing', '多材料打印', [
        ['#mixed-material-support', '异料支撑', [
          ['#pla-petg-mutual-support', 'PLA 与 PETG 互相支撑'],
        ]],
        ['#temperature-gap-risk', '温差风险'],
        ['#interlocking-beams', '互锁梁'],
      ]],
    ],
  },
  {
    file: 'h2c.html',
    heading: '拓竹 H2C',
    toc: [
      ['#cameras', '喷嘴摄像头与工具头摄像头', [
        ['#nozzle-camera', '喷嘴摄像头'],
        ['#toolhead-camera', '工具头摄像头'],
      ]],
      ['#chamber-heater', '腔温加热组件'],
      ['#air-filter', '空气滤芯'],
      ['#tpu-right-nozzle', 'TPU 耗材的喷嘴选择'],
      ['#bed-accessories', '热床附件'],
      ['#maintenance', '清洁维护'],
    ],
  },
  {
    file: 'ams.html',
    heading: 'AMS',
    toc: [
      ['#ams-1', 'AMS（1 代）'],
      ['#ams-2-pro', 'AMS 2 Pro', [
        ['#rotating-drying', '旋转烘干'],
        ['#adaptive-vent', '自适应风门'],
      ]],
      ['#ams-ht', 'AMS HT（Automatic Material System High Temperature）', [
        ['#ams-ht-drying', '高温旋转烘干'],
        ['#ams-ht-tpu-outlet', 'TPU 出料口'],
      ]],
    ],
  },
  {
    file: 'troubleshooting.html',
    heading: '故障排除',
    toc: [
      ['#stringing', '拉丝'],
      ['#warping', '翘曲'],
      ['#extrusion-issues', '挤出不足与过度挤出', [
        ['#under-extrusion', '挤出不足'],
        ['#over-extrusion', '过度挤出'],
        ['#flow-ratio', '流量比例'],
        ['#flow-dynamics', '动态流量校准'],
      ]],
      ['#surface-holes', '模型表面有孔洞'],
    ],
  },
  {
    file: 'materials.html',
    heading: '打印材料',
    mainClass: 'materials-page',
    toc: [
      ['#pla', 'PLA（聚乳酸）'],
      ['#petg', 'PETG（聚对苯二甲酸乙二醇酯）'],
      ['#tpu', 'TPU（热塑性聚氨酯）', [
        ['#tpu-compatibility', 'TPU 与打印机的兼容性'],
        ['#tpu-support', '支撑耗材与拆除'],
      ]],
      ['#abs', 'ABS（丙烯腈-丁二烯-苯乙烯共聚物）'],
      ['#asa', 'ASA（丙烯腈-苯乙烯-丙烯酸酯共聚物）'],
      ['#pc', 'PC （聚碳酸酯）'],
      ['#pa', 'PA （聚酰胺 / 尼龙）'],
    ],
  },
  {
    file: 'plates.html',
    heading: '打印板',
    toc: [
      ['#textured-pei', '纹理 PEI 打印板', [
        ['#textured-pei-features', '主要特点'],
        ['#textured-pei-use-cases', '使用场景'],
        ['#textured-pei-cleaning', '清洁方法'],
      ]],
      ['#engineering-plate', '工程材料打印板', [['#engineering-plate-features', '主要特点']]],
      ['#glue', '胶水', [
        ['#solid-glue', '固体胶'],
        ['#liquid-glue', '液体胶'],
      ]],
    ],
  },
  {
    file: 'nozzles.html',
    heading: '喷嘴/热端组件',
    toc: [
      ['#nozzle-sizes', '喷嘴尺寸', [
        ['#nozzle-0-2mm', '0.2 mm 喷嘴'],
        ['#nozzle-0-4mm', '0.4mm喷嘴'],
        ['#nozzle-0-6mm', '0.6mm喷嘴'],
      ]],
      ['#nozzle-types', '喷嘴类型'],
    ],
  },
];

export const pages = [
  {
    file: 'index.html',
    heading: siteTitle,
    home: true,
    mainClass: 'home-page',
  },
  ...chapters,
];
