/**
 * 江岸纹样工坊 · 产品规格与画板几何
 *
 * 规格来源（行业通用做法，可在界面「说明」页查看）：
 *  - 出血：四边各 3 mm（印刷裁切公差）
 *  - 安全区：距成品线内缩（明信片 5 mm；帆布袋印刷区四周 10 mm 车缝位；冰箱贴 4 mm）
 *  - 300 DPI 像素 = 毫米 ÷ 25.4 × 300，四舍五入
 *  - 冰箱贴圆角 R5，需单独刀版线
 */

export const DPI = 300;

export const mmToPx = (mm, dpi = DPI) => Math.round((mm / 25.4) * dpi);

export const PRODUCTS = {
  postcard: {
    key: 'postcard',
    code: 'POSTCARD',
    name: '明信片',
    trim: [148, 100],
    trimNote: '成品 148 × 100 mm（横版）',
    bleed: 3,
    safe: 5,
    material: '300g 哑粉纸 / 艺术纸',
    craft: '四色胶印或数码直印；正面图案，背面留白可印地址栏',
    note: '安全区距成品线 5 mm；四边出血 3 mm',
  },
  tote: {
    key: 'tote',
    code: 'TOTE',
    name: '帆布袋',
    trim: [280, 280],
    trimNote: '印刷区 280 × 280 mm（袋身 350 × 400 mm）',
    bleed: 3,
    safe: 10,
    material: '12 安帆布',
    craft: '丝网印 / 数码直喷 / 热转印',
    note: '印刷区四周 10 mm 为车缝、包边安全位，不放关键图形',
  },
  magnet: {
    key: 'magnet',
    code: 'MAGNET',
    name: '冰箱贴',
    trim: [60, 80],
    trimNote: '成品 60 × 80 mm，圆角 R5（竖版）',
    bleed: 3,
    safe: 4,
    radius: 5,
    material: '0.76 mm PVC 面 + 软磁底',
    craft: 'UV 直印 + 模切',
    note: '圆角 R5；出血 3 mm（66 × 86 mm，外圆角 R8）；另附刀版线 SVG/PDF',
  },
};

export const PRODUCT_ORDER = ['postcard', 'tote', 'magnet'];

/** 含出血画板尺寸（mm） */
export function bleedSize(p) {
  const prod = typeof p === 'string' ? PRODUCTS[p] : p;
  return [prod.trim[0] + 2 * prod.bleed, prod.trim[1] + 2 * prod.bleed];
}

/** 含出血 300 DPI 像素 */
export function pxSize(p) {
  const [w, h] = bleedSize(p);
  return [mmToPx(w), mmToPx(h)];
}

/** 安全区（相对含出血画板左上角的 mm 坐标） */
export function safeBox(p) {
  const prod = typeof p === 'string' ? PRODUCTS[p] : p;
  const [w, h] = bleedSize(prod);
  const inset = prod.bleed + prod.safe;
  return { x: inset, y: inset, w: w - 2 * inset, h: h - 2 * inset };
}

/** 成品线（相对含出血画板左上角） */
export function trimBox(p) {
  const prod = typeof p === 'string' ? PRODUCTS[p] : p;
  const [w, h] = bleedSize(prod);
  const b = prod.bleed;
  return { x: b, y: b, w: w - 2 * b, h: h - 2 * b };
}

/** 单件规格行（用于界面与来源表） */
export function specRows(p) {
  const prod = typeof p === 'string' ? PRODUCTS[p] : p;
  const [bw, bh] = bleedSize(prod);
  const [pw, ph] = pxSize(prod);
  return [
    ['成品尺寸', prod.trimNote],
    ['含出血文件', `${bw} × ${bh} mm（四边各 ${prod.bleed} mm 出血）`],
    ['300 DPI 像素', `${pw} × ${ph} px`],
    ['安全区', prod.note],
    ['材质建议', prod.material],
    ['工艺建议', prod.craft],
  ];
}

export const PREFLIGHT_RULES = [
  { key: 'size', label: '页面尺寸 = 成品 + 2 × 出血' },
  { key: 'bleed', label: '四边 3 mm 出血，底色/纹样延伸到出血边' },
  { key: 'dpi', label: '300 DPI（PNG 写入 pHYs）或纯矢量 PDF' },
  { key: 'safe', label: '关键图形位于安全区内' },
  { key: 'font', label: '无文字、无字体依赖（全矢量路径）' },
  { key: 'dieline', label: '冰箱贴附独立刀版线（圆角 R5）' },
];