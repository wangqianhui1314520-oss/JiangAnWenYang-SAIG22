/**
 * 江岸纹样工坊 · 生成内核
 *
 * 改编说明（MIT 许可，原始版权见 app/vendor/licenses/）：
 *  - hashSeed / normaliseSeed / makeRng（mulberry32）与矩阵运算、无缝平铺的
 *    WRAP_OFFSETS / wrapInstances：改编自 oyu-pattern（Copyright (c) 2026 oyu-pattern contributors，MIT）
 *    https://github.com/redocebiv/oyu-pattern
 *  - 思路参考 girih（MIT，https://github.com/Gabrielasu/girih）的“参数旋钮 + 配方复现”模型。
 * 本文件在以上基础上改写为江岸纹样工坊的生成内核（种子、矩阵、画板拼贴与 SVG 工具）。
 */

export const NS = 'http://www.w3.org/2000/svg';

const SEED_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** 任意字符串折叠为 32 位整数（FNV-1a） */
export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function randomSeed() {
  const bytes = new Uint8Array(4);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return [...bytes].map((b) => SEED_ALPHABET[b % SEED_ALPHABET.length]).join('');
}

export function normaliseSeed(text) {
  const cleaned = String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
  return cleaned || randomSeed();
}

/** 绑定种子的伪随机流：同一 seed 在任何机器上复现同一套图案 */
export function makeRng(seed) {
  let state = (typeof seed === 'number' ? seed : hashSeed(String(seed))) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
    chance: (p = 0.5) => next() < p,
  };
}

// --- 仿射矩阵（SVG matrix(a b c d e f)） ------------------------------------

export const IDENTITY = [1, 0, 0, 1, 0, 0];

/** second ∘ first */
export function multiply(second, first) {
  const [a1, b1, c1, d1, e1, f1] = second;
  const [a2, b2, c2, d2, e2, f2] = first;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
}

export function applyMatrix([a, b, c, d, e, f], [x, y]) {
  return [a * x + c * y + e, b * x + d * y + f];
}

export function translation(tx, ty) {
  return [1, 0, 0, 1, tx, ty];
}

export function scaling(sx, sy = sx, aboutX = 0, aboutY = 0) {
  return [sx, 0, 0, sy, aboutX * (1 - sx), aboutY * (1 - sy)];
}

/** 绕 (cx, cy) 旋转 deg 度 */
export function rotation(deg, cx = 0, cy = 0) {
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
}

export function matrixString(m) {
  return `matrix(${m.map((n) => Math.round(n * 10000) / 10000).join(' ')})`;
}

/** 把 100×100 母题框先旋转/镜像，再缩放、平移到画板 (x, y)，size 为母题占位边长（mm） */
export function placeMotif(x, y, size, deg = 0, flipX = false) {
  let m = IDENTITY;
  if (deg) m = rotation(deg, 50, 50);
  if (flipX) m = multiply(scaling(-1, 1, 50, 50), m);
  m = multiply(scaling(size / 100, size / 100, 0, 0), m);
  return multiply(translation(x, y), m);
}

// --- 无缝平铺（改编自 oyu-pattern compose.js） --------------------------------

export const WRAP_OFFSETS = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));

/** 把母题实例在 3×3 邻格各复制一份，跨边界的图形会在对边接续，平铺即无缝 */
export function wrapInstances(instances, cell = 100) {
  const wrapped = [];
  for (const instance of instances) {
    for (const [dx, dy] of WRAP_OFFSETS) {
      wrapped.push({
        shapes: instance.shapes,
        matrix: multiply(translation(dx * cell, dy * cell), instance.matrix),
      });
    }
  }
  return wrapped;
}

// --- SVG 工具 ---------------------------------------------------------------

export function fmt(n) {
  return String(Math.round(Number(n) * 1000) / 1000);
}

export function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    node.setAttribute(k, String(v));
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

/** 形状描述 {t, ...attrs} → SVG 元素 */
export function shapeEl(desc) {
  const { t, ...attrs } = desc;
  const fix = { ...attrs };
  if (fix.sw !== undefined) { fix['stroke-width'] = fmt(fix.sw); delete fix.sw; }
  if (fix.strokeWidth !== undefined) { fix['stroke-width'] = fmt(fix.strokeWidth); delete fix.strokeWidth; }
  if (fix.opacity !== undefined) { fix['fill-opacity'] = fmt(fix.opacity); delete fix.opacity; }
  if (fix.strokeOpacity !== undefined) { fix['stroke-opacity'] = fmt(fix.strokeOpacity); delete fix.strokeOpacity; }
  for (const k of Object.keys(fix)) if (typeof fix[k] === 'number') fix[k] = fmt(fix[k]);
  return svgEl(t, fix);
}

export function groupEl(attrs, children) {
  return svgEl('g', attrs, children);
}

/** 根 SVG（mm 单位：width/height 用 mm，viewBox 用 mm 数值） */
export function rootSvg(w, h, children, extra = {}) {
  return svgEl('svg', {
    xmlns: NS,
    version: '1.1',
    width: `${fmt(w)}mm`,
    height: `${fmt(h)}mm`,
    viewBox: `0 0 ${fmt(w)} ${fmt(h)}`,
    'shape-rendering': 'geometricPrecision',
    ...extra,
  }, children);
}

/** 把形状描述数组按矩阵放入一个 <g> */
export function placedGroup(shapes, matrix, extraAttrs = {}) {
  return svgEl('g', { transform: matrixString(matrix), ...extraAttrs }, shapes.map(shapeEl));
}

export function svgToString(svg) {
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', NS);
  const xml = new XMLSerializer().serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xml}`;
}

/** 浏览器端 SHA-256（用于来源表登记文件哈希） */
export async function sha256Hex(input) {
  const buf = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function roundRectPath(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  return [
    `M ${fmt(x + rr)} ${fmt(y)}`,
    `L ${fmt(x + w - rr)} ${fmt(y)}`,
    `Q ${fmt(x + w)} ${fmt(y)} ${fmt(x + w)} ${fmt(y + rr)}`,
    `L ${fmt(x + w)} ${fmt(y + h - rr)}`,
    `Q ${fmt(x + w)} ${fmt(y + h)} ${fmt(x + w - rr)} ${fmt(y + h)}`,
    `L ${fmt(x + rr)} ${fmt(y + h)}`,
    `Q ${fmt(x)} ${fmt(y + h)} ${fmt(x)} ${fmt(y + h - rr)}`,
    `L ${fmt(x)} ${fmt(y + rr)}`,
    `Q ${fmt(x)} ${fmt(y)} ${fmt(x + rr)} ${fmt(y)}`,
    'Z',
  ].join(' ');
}