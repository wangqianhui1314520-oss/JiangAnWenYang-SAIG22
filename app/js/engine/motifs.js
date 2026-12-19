/**
 * 江岸纹样工坊 · 自绘母题库
 *
 * 每个母题都在 0–100 的方框内用纯几何路径绘制（中心 50,50），不含位图、不含字体、
 * 不含任何第三方图案文件。母题只做“装饰化几何提炼”：
 *   拱券 / 砖格 / 三角平面 / 僧帽形尖阁 / 连拱廊 / 银杏叶 / 街灯 / 咖啡杯 / 水波 / 钟楼 / 廊柱 / 山花
 * 形制依据见 themes.js 的要素卡与公开出处；每个母题都不添加原建筑没有的构件。
 */

const stroke = (d, color, sw, extra = {}) => ({
  t: 'path', d, fill: 'none', stroke: color, sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra,
});
const fill = (d, color, extra = {}) => ({ t: 'path', d, fill: color, ...extra });
const line = (x1, y1, x2, y2, color, sw, extra = {}) => ({ t: 'line', x1, y1, x2, y2, stroke: color, sw, 'stroke-linecap': 'round', ...extra });
const circ = (cx, cy, r, attrs) => ({ t: 'circle', cx, cy, r, ...attrs });
const rect = (x, y, w, h, attrs) => ({ t: 'rect', x, y, w, h, ...attrs });

export const MOTIF_NAMES = [
  'arch', 'archSolid', 'archHalf', 'brick', 'triangle', 'triangleSolid', 'turret', 'arcade',
  'ginkgo', 'ginkgoLine', 'lamp', 'cup', 'wave', 'waveBand', 'clocktower', 'clockIcon',
  'column', 'pediment', 'dots', 'ringTicks', 'sunburst',
];

function archLine(ink) {
  return [
    stroke('M 22 84 L 22 48 A 28 28 0 0 1 78 48 L 78 84 Z', ink, 2.2),
    stroke('M 31 84 L 31 49 A 19 19 0 0 1 69 49 L 69 84', ink, 1.25),
    line(50, 30, 50, 84, ink, 1.25),
    line(31, 58, 69, 58, ink, 1.25),
    line(15, 86, 85, 86, ink, 2.5),
    fill('M 50 10 L 55 16 L 50 22 L 45 16 Z', ink),
  ];
}

function archSolid(color, paper) {
  return [
    fill('M 20 84 L 20 48 A 30 30 0 0 1 80 48 L 80 84 Z', color),
    fill('M 31 84 L 31 50 A 19 19 0 0 1 69 50 L 69 84 Z', paper),
    line(50, 31, 50, 84, color, 2.2),
    line(31, 60, 69, 60, color, 2.2),
    line(15, 86, 85, 86, color, 3),
  ];
}

function archHalf(color) {
  return [
    fill('M 10 58 A 40 40 0 0 1 90 58 Z', color),
    rect(8, 56, 10, 28, { fill: color }),
    rect(82, 56, 10, 28, { fill: color }),
    fill('M 22 58 A 28 28 0 0 1 78 58 Z', { fill: 'none' }),
    line(4, 86, 96, 86, color, 2.6),
  ];
}

function brick(color) {
  const out = [];
  const ys = [8, 29, 50, 71, 92];
  for (const y of ys) out.push(line(0, y, 100, y, color, 1.6));
  for (let r = 0; r < 4; r += 1) {
    const y0 = ys[r];
    const y1 = ys[r + 1];
    if (r % 2 === 0) {
      for (const x of [0, 50, 100]) out.push(line(x, y0, x, y1, color, 1.6));
    } else {
      for (const x of [25, 75]) out.push(line(x, y0, x, y1, color, 1.6));
    }
  }
  return out;
}

function triangleLine(ink, paper) {
  const out = [
    stroke('M 50 14 L 90 84 L 10 84 Z', ink, 2.4),
    stroke('M 50 28 L 79.5 77 L 20.5 77 Z', ink, 1.1),
    line(6, 84, 94, 84, ink, 2.4),
    circ(50, 10, 2.1, { fill: ink }),
  ];
  for (const cx of [34, 50, 66]) {
    out.push(stroke(`M ${cx - 4.5} 78 L ${cx - 4.5} 74 A 4.5 4.5 0 0 1 ${cx + 4.5} 74 L ${cx + 4.5} 78`, ink, 1.2));
  }
  return out;
}

function triangleSolid(color, paper) {
  return [
    fill('M 50 12 L 92 86 L 8 86 Z', color),
    rect(33, 68, 7, 12, { fill: paper }),
    rect(46.5, 68, 7, 12, { fill: paper }),
    rect(60, 68, 7, 12, { fill: paper }),
    line(4, 88, 96, 88, color, 3),
  ];
}

function turret(ink, accent) {
  return [
    fill('M 32 54 Q 41 35 50 10 Q 59 35 68 54 Z', accent),
    stroke('M 42 52 Q 46 36 50 16', ink, 1.1),
    stroke('M 58 52 Q 54 36 50 16', ink, 1.1),
    line(50, 10, 50, 3, ink, 2),
    circ(50, 4, 1.8, { fill: ink }),
    line(30, 54, 70, 54, ink, 2.8),
    line(36, 54, 36, 84, ink, 2.2),
    line(64, 54, 64, 84, ink, 2.2),
    stroke('M 44 84 L 44 70 A 6 6 0 0 1 56 70 L 56 84', ink, 1.5),
    line(28, 84, 72, 84, ink, 2.8),
  ];
}

function arcade(ink) {
  const out = [
    stroke('M 6 84 L 6 52 A 15 15 0 0 1 36 52 L 36 84', ink, 2.2),
    stroke('M 36 52 A 15 15 0 0 1 66 52 L 66 84', ink, 2.2),
    stroke('M 66 52 A 15 15 0 0 1 96 52 L 96 84', ink, 2.2),
    stroke('M 6 76 L 96 76', ink, 1.1),
    line(2, 86, 98, 86, ink, 2.6),
  ];
  for (const x of [6, 36, 66, 96]) {
    out.push(rect(x - 3.2, 49.5, 6.4, 3.2, { fill: ink }));
  }
  return out;
}

function ginkgoShape(color, solid, paper) {
  const leaf = 'M 50 74 L 6.7 47 A 50 50 0 0 1 32.9 25 L 50 39 L 67.1 25 A 50 50 0 0 1 93.3 47 Z';
  const out = [];
  if (solid) out.push(fill(leaf, color));
  else out.push(stroke(leaf, color, 2.0));
  const vein = solid ? paper : color;
  const vs = solid ? 1.25 : 1.0;
  out.push(line(50, 72, 50, 87, color, 2.2));
  out.push(line(50, 70, 22, 39, vein, vs));
  out.push(line(50, 70, 37, 29, vein, vs));
  out.push(line(50, 70, 50, 31, vein, vs));
  out.push(line(50, 70, 63, 29, vein, vs));
  out.push(line(50, 70, 78, 39, vein, vs));
  return out;
}

function lamp(ink) {
  return [
    line(50, 34, 50, 86, ink, 2.4),
    line(40, 86, 60, 86, ink, 3),
    line(44, 81, 56, 81, ink, 2),
    stroke('M 42 34 L 46 16 L 54 16 L 58 34 Z', ink, 2.2),
    stroke('M 44 16 L 50 8 L 56 16', ink, 2.2),
    line(50, 8, 50, 4, ink, 2.2),
    stroke('M 46 31 L 48.5 19 L 51.5 19 L 54 31 Z', ink, 1),
    line(37, 34, 63, 34, ink, 2.6),
    line(34, 20, 29, 17, ink, 1.6),
    line(33, 26, 27, 26, ink, 1.6),
    line(66, 20, 71, 17, ink, 1.6),
    line(67, 26, 73, 26, ink, 1.6),
  ];
}

function cup(ink) {
  return [
    stroke('M 18 80 Q 50 88 82 80', ink, 2.4),
    stroke('M 28 46 L 34 70 Q 36 76 44 76 L 56 76 Q 64 76 66 70 L 72 46 Z', ink, 2.4),
    stroke('M 72 51 Q 88 51 88 62 Q 88 73 68 71', ink, 2.4),
    line(33, 53, 67, 53, ink, 1.2),
    stroke('M 42 38 C 38 31 46 27 42 18', ink, 1.8),
    stroke('M 58 38 C 54 31 62 27 58 18', ink, 1.8),
  ];
}

function wave(color, sw = 2.2) {
  const out = [];
  for (const y of [32, 50, 68]) {
    out.push(stroke(`M 0 ${y} Q 12.5 ${y - 12} 25 ${y} T 50 ${y} T 75 ${y} T 100 ${y}`, color, sw));
  }
  return out;
}

function waveBand(color) {
  return [
    fill('M 0 44 Q 12.5 32 25 44 T 50 44 T 75 44 T 100 44 L 100 88 L 0 88 Z', color),
  ];
}

function clocktower(ink, accent) {
  return [
    stroke('M 30 26 L 50 8 L 70 26 Z', ink, 2.4),
    stroke('M 38 24 L 50 14 L 62 24', ink, 1.1),
    stroke('M 34 30 L 34 86 L 66 86 L 66 30 Z', ink, 2.4),
    line(29, 30, 71, 30, ink, 2.8),
    line(32, 61, 68, 61, ink, 1.6),
    circ(50, 45, 13.5, { fill: 'none', stroke: ink, sw: 2.4 }),
    circ(50, 45, 10.5, { fill: 'none', stroke: ink, sw: 1 }),
    line(50, 36, 50, 38.5, ink, 1.5),
    line(59, 45, 61.5, 45, ink, 1.5),
    line(50, 54, 50, 51.5, ink, 1.5),
    line(39, 45, 41, 45, ink, 1.5),
    line(50, 45, 50, 36.5, ink, 2.3),
    line(50, 45, 42.5, 48.5, ink, 2.3),
    circ(50, 45, 1.9, { fill: accent || ink }),
    stroke('M 44 86 L 44 73 A 6 6 0 0 1 56 73 L 56 86', ink, 1.5),
    line(28, 86, 72, 86, ink, 2.8),
  ];
}

function clockIcon(color) {
  return [
    circ(50, 50, 36, { fill: color }),
    circ(50, 50, 28, { fill: 'none', stroke: '#00000000', sw: 0 }),
  ];
}

function column(ink, solid, paper) {
  const out = [];
  if (solid) {
    out.push(rect(32, 12, 36, 7, { fill: ink }), rect(28, 19, 44, 4, { fill: ink }));
    out.push(rect(37, 23, 26, 58, { fill: ink }));
    out.push(rect(28, 81, 44, 4, { fill: ink }), rect(32, 85, 36, 5, { fill: ink }));
    for (const x of [43, 50, 57]) out.push(line(x, 27, x, 77, paper, 1.3));
  } else {
    out.push(rect(32, 12, 36, 7, { fill: 'none', stroke: ink, sw: 2.1 }));
    out.push(rect(28, 19, 44, 4, { fill: 'none', stroke: ink, sw: 2.1 }));
    out.push(rect(37, 23, 26, 58, { fill: 'none', stroke: ink, sw: 2.1 }));
    out.push(rect(28, 81, 44, 4, { fill: 'none', stroke: ink, sw: 2.1 }));
    out.push(rect(32, 85, 36, 5, { fill: 'none', stroke: ink, sw: 2.1 }));
    for (const x of [43, 50, 57]) out.push(line(x, 27, x, 77, ink, 1.2));
  }
  return out;
}

function pediment(ink) {
  const out = [
    stroke('M 10 56 L 50 20 L 90 56 Z', ink, 2.4),
    stroke('M 22 52 L 50 28 L 78 52 Z', ink, 1.1),
    line(6, 68, 94, 68, ink, 2.6),
    circ(50, 45, 3.2, { fill: ink }),
  ];
  for (let i = 0; i < 7; i += 1) out.push(rect(12 + i * 11.5, 59, 7.5, 5.5, { fill: ink }));
  return out;
}

function dots(color) {
  return [circ(26, 50, 8, { fill: color }), circ(50, 50, 8, { fill: color }), circ(74, 50, 8, { fill: color })];
}

/** 徽章外环：双圆 + 刻度（用于里分线描风格） */
function ringTicks(ink, r = 46) {
  const out = [
    circ(50, 50, r, { fill: 'none', stroke: ink, sw: 1.5 }),
    circ(50, 50, r - 4.2, { fill: 'none', stroke: ink, sw: 0.7 }),
  ];
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const long = i % 4 === 0;
    const r0 = r - 7.5;
    const r1 = r - 4.2;
    out.push(line(50 + Math.cos(a) * r0, 50 + Math.sin(a) * r0, 50 + Math.cos(a) * r1, 50 + Math.sin(a) * r1, ink, long ? 1.1 : 0.6));
  }
  return out;
}

function sunburst(color, paper) {
  const out = [];
  for (let i = 0; i < 12; i += 1) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 0.5) / 12) * Math.PI * 2;
    out.push(fill(`M 50 50 L ${50 + Math.cos(a0) * 44} ${50 + Math.sin(a0) * 44} L ${50 + Math.cos(a1) * 44} ${50 + Math.sin(a1) * 44} Z`, color));
  }
  out.push(circ(50, 50, 16, { fill: paper }));
  return out;
}

/**
 * 取母题形状
 * @param {string} name
 * @param {object} pal 色板
 * @param {object} o {color, accent, paper, solid, secondary}
 */
export function drawMotif(name, pal, o = {}) {
  const ink = o.color || pal.ink;
  const accent = o.accent || pal.brick;
  const paper = o.paper || pal.ground;
  switch (name) {
    case 'arch': return archLine(ink);
    case 'archSolid': return archSolid(accent, paper);
    case 'archHalf': return archHalf(o.color || accent);
    case 'brick': return brick(ink);
    case 'triangle': return triangleLine(ink, paper);
    case 'triangleSolid': return triangleSolid(o.color || accent, o.bg || paper);
    case 'turret': return turret(ink, accent);
    case 'arcade': return arcade(ink);
    case 'ginkgo': return ginkgoShape(o.color || pal.green, true, paper);
    case 'ginkgoLine': return ginkgoShape(ink, false, paper);
    case 'lamp': return lamp(ink);
    case 'cup': return cup(ink);
    case 'wave': return wave(o.color || pal.river, o.sw || 2.2);
    case 'waveBand': return waveBand(o.color || pal.river);
    case 'clocktower': return clocktower(ink, accent);
    case 'clockIcon': return clockIcon(o.color || ink);
    case 'column': return column(o.solid === false ? ink : (o.color || ink), o.solid !== false, paper);
    case 'pediment': return pediment(ink);
    case 'dots': return dots(o.color || pal.ochre);
    case 'ringTicks': return ringTicks(ink, o.r || 46);
    case 'sunburst': return sunburst(o.color || pal.ochre, paper);
    default: return archLine(ink);
  }
}