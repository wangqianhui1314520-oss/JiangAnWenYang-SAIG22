/**
 * 江岸纹样工坊 · 色彩工具
 *
 * 改编说明（MIT 许可，原始版权见 app/vendor/licenses/girih-LICENSE.txt）：
 *  - hsl / luminance / contrast / 对比度校正思路：改编自 girih（Copyright (c) 2026 Gabriel Asu，MIT）
 *    https://github.com/Gabrielasu/girih 的 src/engine/color.ts
 * 本工程用它来：为色块拼贴自动挑选对比度最高的前景色，并在界面上显示对比度。
 */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** HSL（0–360，0–100，0–100）→ #RRGGBB */
export function hsl(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 100) / 100;
  const lig = clamp(l, 0, 100) / 100;
  const k = (n) => (n + hue / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const x = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${x(f(0))}${x(f(8))}${x(f(4))}`.toUpperCase();
}

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isHex(v) {
  return HEX_RE.test(v);
}

function srgbToLin(c) {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG 相对亮度 */
export function luminance(hex) {
  if (!isHex(hex)) return 0;
  const [r, g, b] = [1, 3, 5].map((i) => srgbToLin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 对比度 1–21 */
export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** 从候选色里挑出与底色对比度最高的一个（girih 的对比度校正思路） */
export function bestInk(bg, candidates) {
  let best = candidates[0];
  let bestRatio = 0;
  for (const c of candidates) {
    const r = contrast(bg, c);
    if (r > bestRatio) { best = c; bestRatio = r; }
  }
  return { color: best, ratio: bestRatio };
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** 近似 CMYK（仅用于界面/说明展示，印刷以打样为准） */
export function approxCmyk(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k >= 0.999) return [0, 0, 0, 100];
  const c = ((1 - r - k) / (1 - k)) * 100;
  const m = ((1 - g - k) / (1 - k)) * 100;
  const y = ((1 - b - k) / (1 - k)) * 100;
  return [c, m, y, k * 100].map((v) => Math.round(v));
}