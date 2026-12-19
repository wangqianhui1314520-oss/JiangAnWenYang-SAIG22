/**
 * 江岸纹样工坊 · 导出与登记
 *
 * 导出三种印刷稿：
 *  - SVG：mm 单位 1:1（width="154mm" height="106mm" viewBox="0 0 154 106"）
 *  - PDF：jsPDF + svg2pdf，页面尺寸 = 含出血尺寸（mm），保持矢量
 *  - PNG：按 300 DPI 像素栅格化，写入 pHYs（11811 像素/米）
 *
 * 每份稿的右下角出血区带「AI」矢量角标（裁切后不留在成品上），
 * 文件名带「AI生成」，并在素材来源表登记 SHA-256。
 */

import { NS, svgEl, rootSvg, svgToString, fmt, roundRectPath, sha256Hex } from './engine/core.js';
import { PRODUCTS, PRODUCT_ORDER, bleedSize, pxSize, safeBox, trimBox, DPI, specRows } from './engine/specs.js';
import { renderScheme, getScheme, schemeRecipe, SCHEMES } from './engine/patterns.js';
import { PALETTES } from './engine/themes.js';

// ---------------------------------------------------------------------------
// 辅助线（仅预览/参考线版，印刷稿默认不带）
// ---------------------------------------------------------------------------

function guideText(text, x, y, fill, anchor = 'start') {
  const t = svgEl('text', {
    x: fmt(x), y: fmt(y), fill, 'font-size': '2.05', 'font-family': 'system-ui, "Microsoft YaHei", sans-serif',
    'font-weight': '600', 'text-anchor': anchor, 'paint-order': 'stroke', stroke: '#ffffff', 'stroke-width': '0.55',
    'stroke-linejoin': 'round', 'data-guide': '1',
  });
  t.textContent = text;
  return t;
}

export function guidesGroup(prod, w, h, guides) {
  const g = svgEl('g', { class: 'guides', 'pointer-events': 'none' });
  const tb = trimBox(prod);
  const sb = safeBox(prod);
  const any = guides.bleed || guides.safe || guides.dieline;

  if (guides.bleed) {
    g.append(svgEl('rect', {
      x: 0.08, y: 0.08, width: w - 0.16, height: h - 0.16, fill: 'none',
      stroke: '#1B78D0', 'stroke-width': 0.34, 'stroke-dasharray': '2.2 1.4',
    }));
    g.append(guideText(`出血边 ${w} × ${h} mm（四边各 ${prod.bleed} mm 出血）`, 1.3, 3.0, '#1B78D0'));
  }

  if (any) {
    // 成品裁切线
    g.append(svgEl('rect', {
      x: tb.x, y: tb.y, width: tb.w, height: tb.h, fill: 'none',
      stroke: '#D2297A', 'stroke-width': 0.28, 'stroke-dasharray': '1.3 1.0',
    }));
    if (guides.bleed) g.append(guideText(`成品线 ${prod.trim[0]} × ${prod.trim[1]} mm`, tb.x + 1.0, tb.y + 3.2, '#D2297A'));
  }

  if (guides.safe) {
    g.append(svgEl('rect', {
      x: sb.x, y: sb.y, width: sb.w, height: sb.h, fill: 'none',
      stroke: '#16945F', 'stroke-width': 0.28, 'stroke-dasharray': '1.1 0.9',
    }));
    g.append(guideText(`安全区（距成品线 ${prod.safe} mm）`, sb.x + 1.0, sb.y + 3.1, '#16945F'));
  }

  if (guides.dieline && prod.radius) {
    g.append(svgEl('path', {
      d: roundRectPath(tb.x, tb.y, tb.w, tb.h, prod.radius), fill: 'none',
      stroke: '#E07A1F', 'stroke-width': 0.36, 'stroke-dasharray': '0.9 0.7',
    }));
    g.append(guideText(`刀版线 · 圆角 R${prod.radius}（成品 ${prod.trim[0]}×${prod.trim[1]} mm）`, tb.x + tb.w / 2, tb.y + tb.h - 1.0, '#E07A1F', 'middle'));
  }

  return g;
}

// ---------------------------------------------------------------------------
// AI 生成角标（矢量路径，不依赖字体）
// ---------------------------------------------------------------------------

export function aiMarkNode(w, h, size = 2.3) {
  const pad = 0.35;
  const x = w - pad - size;
  const y = h - pad - size;
  const g = svgEl('g', {
    class: 'ai-mark', 'data-ai-mark': 'AI生成·程序化矢量',
    transform: `translate(${fmt(x)} ${fmt(y)}) scale(${fmt(size / 100)})`,
    opacity: '0.94',
  });
  g.append(svgEl('rect', { x: 0, y: 0, width: 100, height: 100, rx: 16, fill: '#141414', stroke: '#D9A441', 'stroke-width': 8 }));
  g.append(svgEl('path', {
    d: 'M 14 82 L 37 20 L 48 20 L 71 82 M 24 60 L 61 60',
    fill: 'none', stroke: '#F5EBDD', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));
  g.append(svgEl('path', { d: 'M 84 20 L 84 82', fill: 'none', stroke: '#F5EBDD', 'stroke-width': 11, 'stroke-linecap': 'round' }));
  return g;
}

// ---------------------------------------------------------------------------
// 生成印刷稿 SVG
// ---------------------------------------------------------------------------

/**
 * @param {object} theme   resolveTheme() 的结果
 * @param {string} schemeKey 'tile' | 'badge' | 'band'
 * @param {string} productKey 'postcard' | 'tote' | 'magnet'
 * @param {object} opts { guides?: {bleed,safe,dieline}, aiMark?: boolean }
 */
export function buildPrintSvg(theme, schemeKey, productKey, opts = {}) {
  const prod = PRODUCTS[productKey] || PRODUCTS.postcard;
  const [w, h] = bleedSize(prod);
  const r = renderScheme(theme, schemeKey, w, h, { bleed: prod.bleed, safe: prod.safe });
  const children = [...r.nodes];
  if (opts.aiMark !== false) children.push(aiMarkNode(w, h));
  if (opts.guides) children.push(guidesGroup(prod, w, h, opts.guides));
  const svg = rootSvg(w, h, children, { 'data-recipe': r.recipe, 'data-product': prod.code });
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.display = 'block';
  svg.style.maxHeight = '100%';
  return svg;
}

export function buildSvgString(theme, schemeKey, productKey, opts = {}) {
  const prod = PRODUCTS[productKey] || PRODUCTS.postcard;
  const svg = buildPrintSvg(theme, schemeKey, productKey, opts);
  const clean = svg.cloneNode(true);
  clean.removeAttribute('style');
  return svgToString(clean);
}

// ---------------------------------------------------------------------------
// PNG（300 DPI + pHYs）
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/** 在 IHDR 之后插入 pHYs 块（单位：像素/米），让 PNG 带 300 DPI 元数据 */
export function withPngDpi(bytes, dpi = DPI) {
  const ppm = Math.round(dpi / 0.0254);
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // 'pHYs'
  dv.setUint32(8, ppm);
  dv.setUint32(12, ppm);
  chunk[16] = 1;
  dv.setUint32(17, crc32(chunk.subarray(4, 17)));
  const ihdrLen = new DataView(bytes.buffer, bytes.byteOffset + 8, 4).getUint32(0);
  const insertAt = 8 + 12 + ihdrLen;
  const out = new Uint8Array(bytes.length + 21);
  out.set(bytes.subarray(0, insertAt), 0);
  out.set(chunk, insertAt);
  out.set(bytes.subarray(insertAt), insertAt + 21);
  return out;
}

export async function svgToPngBytes(svgElement, pxW, pxH) {
  const clone = svgElement.cloneNode(true);
  clone.removeAttribute('style');
  clone.setAttribute('width', String(pxW));
  clone.setAttribute('height', String(pxH));
  clone.setAttribute('xmlns', NS);
  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${xml}`], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG 栅格化失败'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = pxW;
    canvas.height = pxH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pxW, pxH);
    ctx.drawImage(img, 0, 0, pxW, pxH);
    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) throw new Error('PNG 生成失败');
    const buf = new Uint8Array(await pngBlob.arrayBuffer());
    return withPngDpi(buf, DPI);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------------------------------------------------------------------------
// PDF（1:1 mm，矢量）
// ---------------------------------------------------------------------------

let exportHost = null;
function getExportHost() {
  if (exportHost) return exportHost;
  exportHost = document.createElement('div');
  exportHost.id = 'exportHost';
  exportHost.style.cssText = 'position:fixed;left:-20000px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;';
  document.body.append(exportHost);
  return exportHost;
}

export async function svgToPdfBytes(svgElement, w, h) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: w >= h ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [Math.min(w, h), Math.max(w, h)],
    compress: true,
  });
  const host = getExportHost();
  const clone = svgElement.cloneNode(true);
  clone.removeAttribute('style');
  clone.setAttribute('width', `${fmt(w)}mm`);
  clone.setAttribute('height', `${fmt(h)}mm`);
  host.append(clone);
  try {
    await window.svg2pdf.svg2pdf(clone, doc, { x: 0, y: 0, width: w, height: h });
  } finally {
    clone.remove();
  }
  return new Uint8Array(doc.output('arraybuffer'));
}

// ---------------------------------------------------------------------------
// 文件命名 / 哈希 / 下载
// ---------------------------------------------------------------------------

export function fileBaseName(theme, schemeKey, productKey) {
  const sc = getScheme(schemeKey);
  const prod = PRODUCTS[productKey] || PRODUCTS.postcard;
  const [w, h] = bleedSize(prod);
  return `${theme.code || 'CU'}-${sc.no}_${theme.name}_${sc.short}_${prod.code}_${w}x${h}mm_${DPI}DPI_印刷稿_AI生成`;
}

export async function sha256OfBytes(bytes) {
  const buf = bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes;
  return sha256Hex(buf);
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function bytesToBlob(bytes, mime) {
  return new Blob([bytes], { type: mime });
}

export function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

// ---------------------------------------------------------------------------
// 素材来源表（CSV + Markdown）
// ---------------------------------------------------------------------------

const CSV_HEADER = [
  '序号', '文件名', '主题', '套系', '产品', '成品尺寸(mm)', '含出血尺寸(mm)', '出血(mm)', '安全区(mm)',
  '圆角/刀版', '300DPI像素', '大小(KB)', 'SHA-256', '母题清单', '素材许可', 'AI标识', '导出时间',
];

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildSourceCsv(records) {
  const rows = [CSV_HEADER.join(',')];
  records.forEach((r, i) => {
    rows.push([
      i + 1, r.file, r.themeName, `${r.themeCode}-${r.schemeNo} ${r.schemeName}`, r.productName,
      r.trim, r.bleedSize, r.bleed, r.safe, r.corner, r.px, r.sizeKB, r.sha256,
      r.motifs, '原创自绘 / 程序化矢量（公有领域事实依据见来源表 md）', 'AI生成·程序化矢量（右下角出血区 AI 角标 + 文件名 + 本表）', r.time,
    ].map(csvCell).join(','));
  });
  return `\uFEFF${rows.join('\r\n')}\r\n`;
}

export function buildSourceMd(records, theme) {
  const now = new Date().toLocaleString('zh-CN', { hour12: false });
  const lines = [];
  lines.push('# 江岸纹样工坊 · 素材来源表');
  lines.push('');
  lines.push(`- 主题：**${theme.name}**（${theme.en || 'CUSTOM THEME'}）`);
  lines.push(`- 生成时间：${now}`);
  lines.push('- 生成方式：本地程序化矢量引擎（无云端模型、无外部图片、无字体依赖）');
  lines.push('- 素材许可：全部母题为本工具原创自绘的几何矢量（见下表「许可」列）；公开资料只用于核对建筑形制，不搬运任何图片/照片/地图。');
  lines.push('');
  lines.push('## 一、主题与母题出处');
  lines.push('');
  lines.push('| 母题 | 几何化方式 | 事实依据 / 出处 | 许可 |');
  lines.push('|---|---|---|---|');
  (theme.elements || []).forEach((e) => {
    const src = e.basis || '';
    const url = e.url ? ` ${e.url}` : '';
    lines.push(`| ${e.name}（${e.motif}） | ${e.cue || ''} | ${src}${url} | ${e.license || '原创自绘'} · ${e.kind || '程序化自绘矢量'} |`);
  });
  lines.push('');
  if (theme.facts && theme.facts.length) {
    lines.push('### 主题背景依据（公开资料）');
    lines.push('');
    theme.facts.forEach((f, i) => lines.push(`${i + 1}. ${f.text} —— ${f.source}${f.url ? `（${f.url}）` : ''}`));
    lines.push('');
  }
  lines.push('## 二、导出文件登记表');
  lines.push('');
  lines.push('| # | 文件名 | 套系 | 产品 | 含出血(mm) | 300DPI 像素 | 大小(KB) | SHA-256 |');
  lines.push('|---:|---|---|---|---|---|---:|---|');
  records.forEach((r, i) => {
    lines.push(`| ${i + 1} | ${r.file} | ${r.schemeNo} · ${r.schemeName} | ${r.productName} | ${r.bleedSize} | ${r.px} | ${r.sizeKB} | \`${r.sha256}\` |`);
  });
  lines.push('');
  lines.push('## 三、产品规格（印前参数）');
  lines.push('');
  lines.push('| 产品 | 成品 | 含出血 | 安全区 | 圆角/刀版 | 300DPI 像素 |');
  lines.push('|---|---|---|---|---|---|');
  PRODUCT_ORDER.forEach((k) => {
    const p = PRODUCTS[k];
    const [bw, bh] = bleedSize(p);
    const [pw, ph] = pxSize(p);
    lines.push(`| ${p.name} | ${p.trim[0]}×${p.trim[1]} mm | ${bw}×${bh} mm（四边 ${p.bleed} mm） | 距成品线 ${p.safe} mm | ${p.radius ? `R${p.radius} 圆角刀版线` : '—'} | ${pw}×${ph} px |`);
  });
  lines.push('');
  lines.push('规格依据：四边各 3 mm 出血为行业通用印前做法；300 DPI 像素 = 毫米 ÷ 25.4 × 300（四舍五入）；安全区为关键图形距成品线的最小内缩（明信片 5 mm、帆布袋印刷区 10 mm 车缝位、冰箱贴 4 mm）。');
  lines.push('');
  lines.push('## 四、第三方代码许可（MIT）');
  lines.push('');
  lines.push('- oyu-pattern — Copyright (c) 2026 oyu-pattern contributors — MIT — https://github.com/redocebiv/oyu-pattern');
  lines.push('- girih — Copyright (c) 2026 Gabriel Asu — MIT — https://github.com/Gabrielasu/girih');
  lines.push('- jsPDF — Copyright (c) 2010-2025 James Hall, yWorks GmbH — MIT — https://github.com/parallax/jsPDF');
  lines.push('- svg2pdf.js — Copyright (c) yWorks GmbH — MIT — https://github.com/yWorks/svg2pdf.js');
  lines.push('- JSZip — Copyright (c) 2009-2016 Stuart Knightley — MIT / GPLv3 — https://github.com/Stuk/jszip');
  lines.push('');
  lines.push('许可原文见 `app/vendor/licenses/`。');
  lines.push('');
  lines.push('## 五、AI 标识与红线声明');
  lines.push('');
  lines.push('- **AI 生成内容加标识**：每份导出稿的右下角出血区带「AI」矢量角标（裁切后不留在成品上）；文件名含「AI生成」；本表与 PDF/SVG 内均记录生成方式。');
  lines.push('- **只用自有或公有领域素材**：全部图形由本工具程序化自绘（纯矢量路径），不使用任何第三方摄影、插画、地图或字体；公开资料只作为事实依据并被引用。');
  lines.push('- **历史建筑表现尊重原貌**：母题是对建筑特征的几何化装饰提炼，不添加原建筑没有的构件；界面与出处卡标注「几何示意 · 非测绘」。');
  lines.push('');
  return lines.join('\n');
}