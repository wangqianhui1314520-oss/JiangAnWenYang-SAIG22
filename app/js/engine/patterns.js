/**
 * 江岸纹样工坊 · 三套版式合成器
 *
 * 方案 A「满铺 · 四方连续」：母题按网格交替平铺，满版铺到出血边
 * 方案 B「圆章 · 徽记」   ：中心对称徽章，主图形全部落在安全区内
 * 方案 C「边饰 · 条带」   ：上下二方连续边饰 + 中央主图形
 *
 * 所有节点均为 mm 坐标的纯矢量 SVG（无位图、无字体、无外部素材）。
 * 输入画板尺寸 w / h 为「含出血画板」尺寸（mm）。
 */

import { drawMotif } from './motifs.js';
import { placeMotif, placedGroup, fmt, NS, hashSeed } from './core.js';
import { PALETTES } from './themes.js';

export const SCHEMES = [
  {
    key: 'tile', no: 'A', name: '满铺 · 四方连续', short: '满铺砖花', paletteKey: 'paper',
    desc: '母题按网格交替平铺，满版铺到出血边；适合帆布袋与纸品满版。',
  },
  {
    key: 'badge', no: 'B', name: '圆章 · 徽记', short: '圆章徽记', paletteKey: 'night',
    desc: '中心对称徽章构图，主图形全部落在安全区内；适合冰箱贴与明信片主面。',
  },
  {
    key: 'band', no: 'C', name: '边饰 · 条带', short: '边饰条带', paletteKey: 'stone',
    desc: '上下二方连续边饰 + 中央主图形，留白克制；适合明信片与礼品纸袋。',
  },
];

export function getScheme(key) {
  return SCHEMES.find((s) => s.key === key) || SCHEMES[0];
}

/** 可复现配方串：主题码-版式码-配色-种子（同一配方永远生成同一图案） */
export function schemeRecipe(theme, schemeKey) {
  const sc = getScheme(schemeKey);
  const seed = (hashSeed(`${theme.key || 'custom'}|${theme.name || ''}|${sc.key}`) % 46656).toString(36).padStart(3, '0').toUpperCase();
  return `${theme.code || 'CU'}-${sc.no}-${sc.paletteKey.toUpperCase()}-${seed}`;
}

// ---------------------------------------------------------------------------
// SVG 基础工具（mm 坐标）
// ---------------------------------------------------------------------------

function el(tag, attrs = {}, children = []) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    n.setAttribute(k, String(v));
  }
  for (const c of children) if (c) n.append(c);
  return n;
}

function rect(x, y, w, h, o = {}) {
  const attrs = {
    x: fmt(x), y: fmt(y), width: fmt(w), height: fmt(h),
    fill: o.fill ?? 'none',
  };
  if (o.stroke) { attrs.stroke = o.stroke; attrs['stroke-width'] = fmt(o.sw ?? 0.5); }
  if (o.opacity !== undefined) attrs.opacity = fmt(o.opacity);
  if (o.rx) { attrs.rx = fmt(o.rx); attrs.ry = fmt(o.rx); }
  if (o.dash) attrs['stroke-dasharray'] = o.dash;
  return el('rect', attrs);
}

function circle(cx, cy, r, o = {}) {
  const attrs = { cx: fmt(cx), cy: fmt(cy), r: fmt(r), fill: o.fill ?? 'none' };
  if (o.stroke) { attrs.stroke = o.stroke; attrs['stroke-width'] = fmt(o.sw ?? 0.5); }
  if (o.opacity !== undefined) attrs.opacity = fmt(o.opacity);
  return el('circle', attrs);
}

function line(x1, y1, x2, y2, o = {}) {
  const attrs = {
    x1: fmt(x1), y1: fmt(y1), x2: fmt(x2), y2: fmt(y2),
    stroke: o.stroke ?? '#000000', 'stroke-width': fmt(o.sw ?? 0.4),
  };
  if (o.opacity !== undefined) attrs.opacity = fmt(o.opacity);
  if (o.dash) attrs['stroke-dasharray'] = o.dash;
  return el('line', attrs);
}

/** 取一个母题并缩放到 (cx, cy) 为中心、边长 size 的方框内 */
function motifNode(motif, pal, cx, cy, size, o = {}) {
  const shapes = drawMotif(motif, pal, {
    color: o.color,
    accent: o.accent,
    paper: o.paper ?? pal.ground,
    solid: o.solid,
    bg: o.bg,
    sw: o.sw,
  });
  const m = placeMotif(cx - size / 2, cy - size / 2, size, o.deg ?? 0, !!o.flipX);
  const g = placedGroup(shapes, m, o.attrs ?? {});
  if (o.opacity !== undefined) g.setAttribute('opacity', fmt(o.opacity));
  return g;
}

// ---------------------------------------------------------------------------
// 方案 A：满铺 · 四方连续
// ---------------------------------------------------------------------------

function renderTile(theme, w, h) {
  const pal = PALETTES.paper;
  const els = theme.elements;
  const nodes = [rect(0, 0, w, h, { fill: pal.ground })];
  const s = Math.min(w, h);
  const T = s / 2.4;
  const C = Math.ceil(w / T) + 1;
  const R = Math.ceil(h / T) + 1;

  // 淡色棋盘底 + 细网格（织物质感）
  for (let r = -1; r < R; r += 1) {
    for (let c = -1; c < C; c += 1) {
      if ((((r + c) % 2) + 2) % 2 === 0) nodes.push(rect(c * T, r * T, T, T, { fill: pal.tint, opacity: 0.5 }));
    }
  }
  for (let c = 0; c <= C; c += 1) nodes.push(line(c * T, 0, c * T, h, { stroke: pal.ochre, sw: 0.22, opacity: 0.35 }));
  for (let r = 0; r <= R; r += 1) nodes.push(line(0, r * T, w, r * T, { stroke: pal.ochre, sw: 0.22, opacity: 0.35 }));

  const main = els[0].motif;
  const sec = els[1].motif;

  // 主母题：每格中心，棋盘交替正/镜像与两色
  for (let r = -1; r < R; r += 1) {
    for (let c = -1; c < C; c += 1) {
      const cx = (c + 0.5) * T;
      const cy = (r + 0.5) * T;
      const even = (((r + c) % 2) + 2) % 2 === 0;
      nodes.push(motifNode(main, pal, cx, cy, T * 0.50, {
        color: even ? pal.ink : pal.brick,
        accent: even ? pal.brick : pal.ink,
        paper: even ? pal.ground : pal.tint,
        flipX: !even,
      }));
      nodes.push(circle(cx, cy, T * 0.032, { fill: pal.ochre, opacity: 0.85 }));
    }
  }

  // 副母题：格子四角
  for (let r = -1; r < R; r += 1) {
    for (let c = -1; c < C; c += 1) {
      const cx = c * T;
      const cy = r * T;
      const odd = (((r + c) % 2) + 2) % 2 === 1;
      nodes.push(motifNode(sec, pal, cx, cy, T * 0.19, {
        color: odd ? pal.river : pal.green,
        accent: pal.ochre,
        deg: odd ? 45 : 0,
        flipX: odd,
      }));
    }
  }
  return { nodes, palette: pal, paletteKey: 'paper' };
}

// ---------------------------------------------------------------------------
// 方案 B：圆章 · 徽记
// ---------------------------------------------------------------------------

function renderBadge(theme, w, h, opt) {
  const pal = PALETTES.night;
  const els = theme.elements;
  const nodes = [rect(0, 0, w, h, { fill: pal.ground })];

  const b = opt.bleed ?? 3;
  const inset = b + 1.6;
  nodes.push(rect(inset, inset, w - 2 * inset, h - 2 * inset, { stroke: pal.ochre, sw: 0.55 }));
  nodes.push(rect(inset + 1.3, inset + 1.3, w - 2 * inset - 2.6, h - 2 * inset - 2.6, { stroke: pal.river, sw: 0.28, opacity: 0.9 }));

  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) * 0.355;

  // 背景放射细线
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    nodes.push(line(
      cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12,
      cx + Math.cos(a) * R * 1.42, cy + Math.sin(a) * R * 1.42,
      { stroke: pal.ochre, sw: 0.28, opacity: 0.42 },
    ));
  }

  // 外圈 + 刻度环
  nodes.push(circle(cx, cy, R, { fill: pal.green }));
  nodes.push(circle(cx, cy, R * 0.845, { fill: pal.ground }));
  nodes.push(motifNode('ringTicks', pal, cx, cy, 2 * R * 0.845, { color: pal.ink, r: 47 }));

  // 八向副母题
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = R * 0.685;
    nodes.push(motifNode(els[1].motif, pal, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R * 0.20, {
      color: i % 2 === 0 ? pal.brick : pal.ochre,
      accent: pal.brick,
      deg: i * 45 + 90,
      flipX: i % 2 === 1,
      paper: pal.ground,
    }));
  }

  // 内盘 + 放射底 + 主母题
  nodes.push(circle(cx, cy, R * 0.545, { fill: pal.tint, stroke: pal.green, sw: 0.9 }));
  nodes.push(motifNode('sunburst', pal, cx, cy, 2 * R * 0.42, { color: pal.brick, paper: pal.tint, opacity: 0.30 }));
  nodes.push(motifNode(els[0].motif, pal, cx, cy, R * 0.80, { color: pal.ink, accent: pal.brick, paper: pal.tint }));

  // 四角角花（位于安全区内）
  const safe = opt.safe ?? 5;
  const cIn = b + safe + Math.min(w, h) * 0.025;
  const cs = Math.min(w, h) * 0.115;
  const corners = [
    [cIn + cs / 2, cIn + cs / 2], [w - cIn - cs / 2, cIn + cs / 2],
    [cIn + cs / 2, h - cIn - cs / 2], [w - cIn - cs / 2, h - cIn - cs / 2],
  ];
  corners.forEach(([x, y], i) => {
    nodes.push(motifNode(els[2].motif, pal, x, y, cs, { color: pal.ochre, accent: pal.brick, flipX: i % 2 === 1 }));
  });

  return { nodes, palette: pal, paletteKey: 'night' };
}

// ---------------------------------------------------------------------------
// 方案 C：边饰 · 条带
// ---------------------------------------------------------------------------

function renderBand(theme, w, h, opt) {
  const pal = PALETTES.stone;
  const els = theme.elements;
  const nodes = [rect(0, 0, w, h, { fill: pal.ground })];

  const b = opt.bleed ?? 3;
  const safe = opt.safe ?? 5;
  const s = Math.min(w, h);
  const bandH = Math.max(s * 0.125, 9.5);

  // 上下满版出血带
  nodes.push(rect(0, 0, w, bandH, { fill: pal.green }));
  nodes.push(rect(0, h - bandH, w, bandH, { fill: pal.green }));
  // 金色压边线
  nodes.push(rect(0, bandH - 0.75, w, 0.75, { fill: pal.ochre }));
  nodes.push(rect(0, h - bandH, w, 0.75, { fill: pal.ochre }));
  nodes.push(rect(0, bandH - 1.55, w, 0.22, { fill: pal.ochre, opacity: 0.7 }));
  nodes.push(rect(0, h - bandH + 1.33, w, 0.22, { fill: pal.ochre, opacity: 0.7 }));

  // 带内连续小母题 + 菱形点
  const step = bandH * 0.86;
  const n = Math.ceil(w / step) + 1;
  for (let i = 0; i <= n; i += 1) {
    const x = i * step + step * 0.2;
    nodes.push(motifNode(els[1].motif, pal, x, bandH / 2, bandH * 0.42, { color: pal.ground, accent: pal.ochre, paper: pal.green }));
    nodes.push(motifNode(els[1].motif, pal, x, h - bandH / 2, bandH * 0.42, { color: pal.ground, accent: pal.ochre, paper: pal.green }));
    const dx = x + step * 0.46;
    const dy1 = bandH / 2;
    const dy2 = h - bandH / 2;
    nodes.push(el('path', { d: `M ${fmt(dx)} ${fmt(dy1 - 0.9)} L ${fmt(dx + 0.9)} ${fmt(dy1)} L ${fmt(dx)} ${fmt(dy1 + 0.9)} L ${fmt(dx - 0.9)} ${fmt(dy1)} Z`, fill: pal.ochre }));
    nodes.push(el('path', { d: `M ${fmt(dx)} ${fmt(dy2 - 0.9)} L ${fmt(dx + 0.9)} ${fmt(dy2)} L ${fmt(dx)} ${fmt(dy2 + 0.9)} L ${fmt(dx - 0.9)} ${fmt(dy2)} Z`, fill: pal.ochre }));
  }

  // 内框
  const fx = b + Math.max(safe * 0.55, 3.2);
  const fy = bandH + 3.2;
  const fw = w - 2 * fx;
  const fh = h - 2 * fy;
  nodes.push(rect(fx, fy, fw, fh, { stroke: pal.ink, sw: 0.9 }));
  nodes.push(rect(fx + 1.5, fy + 1.5, fw - 3, fh - 3, { stroke: pal.ochre, sw: 0.35 }));

  // 内框四角回纹
  [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(([x, y, sx, sy]) => {
    nodes.push(el('path', { d: `M ${fmt(x + sx * 5)} ${fmt(y)} L ${fmt(x)} ${fmt(y)} L ${fmt(x)} ${fmt(y + sy * 5)}`, fill: 'none', stroke: pal.ink, sw: 0.6 }));
    nodes.push(el('path', { d: `M ${fmt(x + sx * 3.2)} ${fmt(y + sy * 1.8)} L ${fmt(x + sx * 1.8)} ${fmt(y + sy * 1.8)} L ${fmt(x + sx * 1.8)} ${fmt(y + sy * 3.2)}`, fill: 'none', stroke: pal.ochre, sw: 0.45 }));
  });

  // 中央徽章
  const cx = w / 2;
  const cy = h / 2;
  const size = Math.min(fw * 0.52, fh * 0.66);
  nodes.push(circle(cx, cy, size * 0.60, { fill: pal.tint, stroke: pal.green, sw: 0.9 }));
  nodes.push(circle(cx, cy, size * 0.54, { fill: 'none', stroke: pal.ochre, sw: 0.35 }));
  nodes.push(motifNode(els[0].motif, pal, cx, cy, size * 0.92, { color: pal.ink, accent: pal.brick, paper: pal.tint }));

  // 左右小母题（小画板留白优先，不放置）
  if (s >= 90) {
    const sideSize = Math.min(fw * 0.18, fh * 0.22, 22);
    const sideX = [fx + sideSize * 0.5 + 2.6, w - fx - sideSize * 0.5 - 2.6];
    sideX.forEach((x, i) => {
      nodes.push(motifNode(els[2].motif, pal, x, cy, sideSize, { color: pal.brick, accent: pal.ochre, flipX: i === 1 }));
    });
  }

  // 四角角花
  const cs = Math.min(fw, fh) * 0.10;
  const off = cs * 1.15;
  const cPos = [
    [fx + off, fy + off], [fx + fw - off, fy + off],
    [fx + off, fy + fh - off], [fx + fw - off, fy + fh - off],
  ];
  cPos.forEach(([x, y], i) => {
    nodes.push(motifNode(els[1].motif, pal, x, y, cs * 0.9, { color: pal.ochre, accent: pal.brick, flipX: i % 2 === 1 }));
  });

  return { nodes, palette: pal, paletteKey: 'stone' };
}

// ---------------------------------------------------------------------------
// 对外入口
// ---------------------------------------------------------------------------

/**
 * 渲染一套方案到含出血画板（mm）
 * @returns {{nodes: Element[], palette: object, paletteKey: string, scheme: object, recipe: string}}
 */
export function renderScheme(theme, schemeKey, w, h, opt = {}) {
  const sc = getScheme(schemeKey);
  const t = theme || {};
  const safeTheme = { ...t, elements: (t.elements && t.elements.length >= 3) ? t.elements : [] };
  let res;
  if (sc.key === 'badge') res = renderBadge(safeTheme, w, h, opt);
  else if (sc.key === 'band') res = renderBand(safeTheme, w, h, opt);
  else res = renderTile(safeTheme, w, h);
  return { ...res, scheme: sc, recipe: schemeRecipe(theme, sc.key) };
}