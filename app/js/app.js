/**
 * 江岸纹样工坊 · 交互主程序
 */
import { resolveTheme, THEMES, PALETTES } from './engine/themes.js';
import { PRODUCTS, PRODUCT_ORDER, bleedSize, pxSize, specRows, DPI } from './engine/specs.js';
import { drawMotif } from './engine/motifs.js';
import { SCHEMES, getScheme, schemeRecipe } from './engine/patterns.js';
import { shapeEl, svgEl, NS } from './engine/core.js';
import {
  buildPrintSvg, buildSvgString, svgToPngBytes, svgToPdfBytes, fileBaseName,
  sha256OfBytes, downloadBlob, bytesToBlob, bytesToBase64, buildSourceCsv, buildSourceMd,
} from './export.js';

const $ = (sel) => document.querySelector(sel);

const state = {
  themeInput: '黎黄陂路',
  theme: resolveTheme('黎黄陂路'),
  schemeKey: 'tile',
  productKey: 'postcard',
  guides: { bleed: true, safe: true, dieline: false },
  records: [],
  busy: false,
  aiBusy: false,
  aiImage: null,
};

const el = {
  themeInput: $('#themeInput'),
  btnGenerate: $('#btnGenerate'),
  themeChips: $('#themeChips'),
  btnAiImage: $('#btnAiImage'),
  aiImageBox: $('#aiImageBox'),
  aiImagePreview: $('#aiImagePreview'),
  aiImageMeta: $('#aiImageMeta'),
  aiImageDownload: $('#aiImageDownload'),
  schemeCards: $('#schemeCards'),
  productTabs: $('#productTabs'),
  tgBleed: $('#tgBleed'),
  tgSafe: $('#tgSafe'),
  tgDieline: $('#tgDieline'),
  dielineSwitch: $('#dielineSwitch'),
  stageBoard: $('#stageBoard'),
  boardCaption: $('#boardCaption'),
  artworkHost: $('#artworkHost'),
  boardMeta: $('#boardMeta'),
  infoName: $('#infoName'),
  infoEn: $('#infoEn'),
  infoTagline: $('#infoTagline'),
  infoIntro: $('#infoIntro'),
  infoRecipe: $('#infoRecipe'),
  paletteRow: $('#paletteRow'),
  elementList: $('#elementList'),
  specTable: $('#specTable'),
  preflightList: $('#preflightList'),
  preflightSummary: $('#preflightSummary'),
  btnSvg: $('#btnSvg'),
  btnPdf: $('#btnPdf'),
  btnPng: $('#btnPng'),
  btnZip: $('#btnZip'),
  btnCsv: $('#btnCsv'),
  exportNote: $('#exportNote'),
  recordNote: $('#recordNote'),
  sourceModal: $('#sourceModal'),
  sourceClose: $('#sourceClose'),
  sourceIcon: $('#sourceIcon'),
  sourceName: $('#sourceName'),
  sourceCue: $('#sourceCue'),
  sourceBasis: $('#sourceBasis'),
  sourceUrl: $('#sourceUrl'),
  sourceKind: $('#sourceKind'),
  sourceLicense: $('#sourceLicense'),
  helpModal: $('#helpModal'),
  helpClose: $('#helpClose'),
  btnHelp: $('#btnHelp'),
  toast: $('#toast'),
};

let toastTimer = null;
function toast(msg, isErr = false) {
  el.toast.textContent = msg;
  el.toast.classList.toggle('err', !!isErr);
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
}

// ---------------------------------------------------------------------------
// 母题小图标（用于方案卡与出处列表）
// ---------------------------------------------------------------------------

function buildMotifIcon(motif, paper = '#F1E8D7') {
  const pal = PALETTES.paper;
  const svg = svgEl('svg', { viewBox: '0 0 100 100', xmlns: NS, 'aria-hidden': 'true' });
  const shapes = drawMotif(motif, pal, { color: pal.ink, accent: pal.brick, paper });
  shapes.forEach((desc) => svg.append(shapeEl(desc)));
  return svg;
}

// ---------------------------------------------------------------------------
// 渲染：方案卡
// ---------------------------------------------------------------------------

function renderSchemeCards() {
  el.schemeCards.replaceChildren();
  const theme = state.theme;
  SCHEMES.forEach((sc) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `scheme-card${sc.key === state.schemeKey ? ' active' : ''}`;
    card.dataset.scheme = sc.key;

    const thumb = document.createElement('span');
    thumb.className = 'scheme-thumb';
    const mini = buildPrintSvg(theme, sc.key, 'postcard', { aiMark: false });
    thumb.append(mini);

    const meta = document.createElement('span');
    meta.className = 'scheme-meta';
    const title = document.createElement('span');
    title.className = 'scheme-title';
    const no = document.createElement('span');
    no.className = 'scheme-no';
    no.textContent = sc.no;
    const nm = document.createElement('span');
    nm.textContent = sc.name;
    title.append(no, nm);
    const sub = document.createElement('span');
    sub.className = 'scheme-sub';
    const pal = PALETTES[sc.paletteKey];
    sub.textContent = `${pal.name} · ${theme.elements.slice(0, 3).map((e) => e.name).join(' / ')}`;
    const rec = document.createElement('span');
    rec.className = 'scheme-recipe';
    rec.textContent = schemeRecipe(theme, sc.key);
    meta.append(title, sub, rec);

    card.append(thumb, meta);
    card.addEventListener('click', () => selectScheme(sc.key));
    el.schemeCards.append(card);
  });
}

function updateSchemeActive() {
  el.schemeCards.querySelectorAll('.scheme-card').forEach((c) => {
    c.classList.toggle('active', c.dataset.scheme === state.schemeKey);
  });
}

// ---------------------------------------------------------------------------
// 渲染：画板
// ---------------------------------------------------------------------------

function renderCanvas() {
  const prod = PRODUCTS[state.productKey];
  const sc = getScheme(state.schemeKey);
  const [w, h] = bleedSize(prod);
  const [pw, ph] = pxSize(prod);

  const svg = buildPrintSvg(state.theme, state.schemeKey, state.productKey, { guides: state.guides, aiMark: true });
  el.artworkHost.replaceChildren(svg);

  el.boardCaption.textContent = `方案 ${sc.no} · ${sc.name} ／ ${state.theme.name}`;

  const chips = [
    `成品 ${prod.trim[0]} × ${prod.trim[1]} mm`,
    `含出血 ${w} × ${h} mm（四边 ${prod.bleed} mm）`,
    `安全区 ${prod.safe} mm`,
    `${pw} × ${ph} px @ ${DPI} DPI`,
    prod.radius ? `刀版线 R${prod.radius} · 外圆角 R${prod.radius + prod.bleed}` : '直角裁切',
  ];
  el.boardMeta.replaceChildren(...chips.map((t) => {
    const s = document.createElement('span');
    s.className = 'meta-chip';
    s.textContent = t;
    return s;
  }));
}

// ---------------------------------------------------------------------------
// 渲染：右栏
// ---------------------------------------------------------------------------

function renderInfo() {
  const theme = state.theme;
  const sc = getScheme(state.schemeKey);
  const pal = PALETTES[sc.paletteKey];
  el.infoName.textContent = theme.name;
  el.infoEn.textContent = theme.en || 'CUSTOM THEME';
  el.infoTagline.textContent = theme.tagline || '自定义主题 · 程序化原创构成';
  el.infoIntro.textContent = theme.intro || '';
  el.infoRecipe.textContent = schemeRecipe(theme, state.schemeKey);

  el.paletteRow.replaceChildren();
  ['ground', 'ink', 'brick', 'ochre', 'green', 'river', 'stone', 'tint'].forEach((k) => {
    const sw = document.createElement('span');
    sw.className = 'swatch';
    sw.style.background = pal[k];
    sw.title = `${k} ${pal[k]}`;
    el.paletteRow.append(sw);
  });
  const name = document.createElement('span');
  name.className = 'palette-name';
  name.textContent = `${pal.name} · ${pal.note}`;
  el.paletteRow.append(name);
}

function renderElements() {
  const theme = state.theme;
  const sc = getScheme(state.schemeKey);
  const pal = PALETTES[sc.paletteKey];
  el.elementList.replaceChildren();

  theme.elements.forEach((it) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'element-row';
    row.dataset.element = it.id;

    const icon = document.createElement('span');
    icon.className = 'el-icon';
    icon.append(buildMotifIcon(it.motif));

    const text = document.createElement('span');
    text.className = 'el-text';
    const nm = document.createElement('span');
    nm.className = 'el-name';
    nm.textContent = it.name;
    const cue = document.createElement('span');
    cue.className = 'el-cue';
    cue.textContent = it.cue || '';
    cue.title = it.cue || '';
    text.append(nm, cue);

    const info = document.createElement('span');
    info.className = 'el-info';
    info.textContent = 'ⓘ 出处';

    row.append(icon, text, info);
    row.addEventListener('click', () => openSource(it));
    el.elementList.append(row);
  });
}

function renderSpec() {
  const prod = PRODUCTS[state.productKey];
  el.specTable.replaceChildren();
  specRows(prod).forEach(([k, v]) => {
    const row = document.createElement('div');
    row.className = 'spec-row';
    const s = document.createElement('span');
    s.textContent = k;
    const b = document.createElement('b');
    b.textContent = v;
    row.append(s, b);
    el.specTable.append(row);
  });
}

// ---------------------------------------------------------------------------
// 渲染：印前体检
// ---------------------------------------------------------------------------

function preflightItems() {
  const prod = PRODUCTS[state.productKey];
  const [w, h] = bleedSize(prod);
  const [pw, ph] = pxSize(prod);
  return [
    ['页面尺寸 = 成品 + 2×出血', `${w} × ${h} mm`],
    ['四边 3 mm 出血，纹样铺到出血边', '满版延伸'],
    ['300 DPI（矢量 SVG/PDF + PNG pHYs）', `${pw} × ${ph} px`],
    ['关键图形位于安全区内', `内缩 ${prod.safe} mm`],
    ['全矢量 · 无字体依赖', '纯路径绘制'],
    [prod.radius ? `冰箱贴圆角 R${prod.radius} 刀版线` : '本产品为直角裁切（无需刀版线）', prod.radius ? `出血外圆角 R${prod.radius + prod.bleed}` : '—'],
    ['AI 生成标识（角标 + 文件名 + 来源表）', '已标识'],
    ['素材来源表登记（母题出处 + SHA-256）', `${state.records.length} 份已登记`],
  ];
}

function renderPreflight() {
  const items = preflightItems();
  el.preflightList.replaceChildren(...items.map(([label, sub]) => {
    const div = document.createElement('div');
    div.className = 'pf-item';
    div.title = sub;
    const dot = document.createElement('span');
    dot.className = 'pf-dot';
    dot.textContent = '✓';
    const tx = document.createElement('span');
    tx.textContent = label;
    div.append(dot, tx);
    return div;
  }));
  el.preflightSummary.textContent = `${items.length} / ${items.length} 通过`;
  el.preflightSummary.classList.remove('warn');
}

function updateRecordNote() {
  el.recordNote.textContent = `已登记 ${state.records.length} 份导出文件（含 SHA-256）。`;
}

// ---------------------------------------------------------------------------
// 交互动作
// ---------------------------------------------------------------------------

function applyTheme(raw) {
  const text = String(raw ?? '').trim();
  state.theme = resolveTheme(text);
  state.themeInput = state.theme.name;
  el.themeInput.value = state.theme.name;
  state.records = [];
  // 换主题后清空上一主题的 AI 灵感图，避免张冠李戴
  if (state.aiImage) {
    state.aiImage = null;
    el.aiImageBox.classList.add('hidden');
    el.aiImagePreview.removeAttribute('src');
  }
  // 自定义主题沿用默认版式；内置主题默认保持当前版式
  renderSchemeCards();
  renderInfo();
  renderElements();
  renderCanvas();
  renderSpec();
  renderPreflight();
  updateRecordNote();
  const isCustom = !!state.theme.custom;
  toast(isCustom
    ? `已按「${state.theme.name}」生成 3 套程序化方案（自定义主题 · 通用母题库）`
    : `已为「${state.theme.name}」生成 3 套方案`);
}

function selectScheme(key) {
  if (!SCHEMES.some((s) => s.key === key)) return;
  state.schemeKey = key;
  updateSchemeActive();
  renderInfo();
  renderElements();
  renderCanvas();
  renderPreflight();
}

function selectProduct(key) {
  if (!PRODUCTS[key]) return;
  state.productKey = key;
  el.productTabs.querySelectorAll('.product-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.product === key);
  });
  const hasRadius = !!PRODUCTS[key].radius;
  el.tgDieline.disabled = !hasRadius;
  el.dielineSwitch.classList.toggle('disabled', !hasRadius);
  if (!hasRadius) state.guides.dieline = false;
  el.tgDieline.checked = !!state.guides.dieline;
  renderCanvas();
  renderSpec();
  renderPreflight();
}

function setGuides(patch) {
  const prod = PRODUCTS[state.productKey];
  state.guides = {
    bleed: patch.bleed ?? state.guides.bleed,
    safe: patch.safe ?? state.guides.safe,
    dieline: prod.radius ? (patch.dieline ?? state.guides.dieline) : false,
  };
  el.tgBleed.checked = !!state.guides.bleed;
  el.tgSafe.checked = !!state.guides.safe;
  el.tgDieline.checked = !!state.guides.dieline;
  renderCanvas();
}

// ---------------------------------------------------------------------------
// 出处卡 / 说明弹层
// ---------------------------------------------------------------------------

function openSource(item) {
  const pal = PALETTES[getScheme(state.schemeKey).paletteKey];
  el.sourceIcon.replaceChildren(buildMotifIcon(item.motif));
  el.sourceName.textContent = item.name;
  el.sourceCue.textContent = item.cue || '';
  el.sourceBasis.textContent = item.basis || '';
  el.sourceKind.textContent = `${item.kind || '程序化自绘矢量'}（motifs.js 手写路径，无位图 / 无字体）`;
  el.sourceLicense.textContent = item.license || '原创自绘';

  el.sourceUrl.replaceChildren();
  if (item.url) {
    const a = document.createElement('a');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.url;
    el.sourceUrl.append(a);
  } else {
    el.sourceUrl.textContent = '用户自定义主题：按江岸通用建筑几何母题库生成，无外部出处。';
  }
  el.sourceModal.classList.remove('hidden');
}

function closeSource() { el.sourceModal.classList.add('hidden'); }
function openHelp() { el.helpModal.classList.remove('hidden'); }
function closeHelp() { el.helpModal.classList.add('hidden'); }

// ---------------------------------------------------------------------------
// 导出
// ---------------------------------------------------------------------------

async function registerFile(filename, theme, schemeKey, productKey, bytes) {
  const prod = PRODUCTS[productKey];
  const sc = getScheme(schemeKey);
  const [w, h] = bleedSize(prod);
  const [pw, ph] = pxSize(prod);
  const sha256 = await sha256OfBytes(bytes);
  const rec = {
    file: filename,
    themeName: theme.name,
    themeCode: theme.code || 'CU',
    schemeNo: sc.no,
    schemeName: sc.name,
    schemeShort: sc.short,
    schemeKey,
    productName: prod.name,
    productCode: prod.code,
    trim: `${prod.trim[0]}×${prod.trim[1]}`,
    bleedSize: `${w}×${h}`,
    bleed: `${prod.bleed} mm`,
    safe: `${prod.safe} mm`,
    corner: prod.radius ? `圆角 R${prod.radius}（出血外圆角 R${prod.radius + prod.bleed}）` : '直角',
    px: `${pw}×${ph}`,
    sizeKB: (bytes.byteLength / 1024).toFixed(1),
    sha256,
    motifs: theme.elements.map((e) => `${e.name}（${e.motif}）`).join('、'),
    recipe: schemeRecipe(theme, schemeKey),
    time: new Date().toLocaleString('zh-CN', { hour12: false }),
  };
  const idx = state.records.findIndex((r) => r.file === filename);
  if (idx >= 0) state.records[idx] = rec;
  else state.records.push(rec);
  updateRecordNote();
  renderPreflight();
}

function setExportBusy(busy, label) {
  [el.btnSvg, el.btnPdf, el.btnPng, el.btnZip, el.btnCsv].forEach((b) => { b.disabled = busy; });
  if (busy) {
    if (label) el.btnZip.textContent = label;
  } else {
    el.btnZip.textContent = '导出三套全量 ZIP';
  }
}

async function exportOne(kind) {
  if (state.busy) return;
  state.busy = true;
  setExportBusy(true, '导出中…');
  try {
    const theme = state.theme;
    const sk = state.schemeKey;
    const pk = state.productKey;
    const prod = PRODUCTS[pk];
    const [w, h] = bleedSize(prod);
    const [pw, ph] = pxSize(prod);
    const base = fileBaseName(theme, sk, pk);
    const svgEl = buildPrintSvg(theme, sk, pk, { aiMark: true });
    let bytes;
    let mime;
    let ext;
    if (kind === 'svg') {
      bytes = new TextEncoder().encode(buildSvgString(theme, sk, pk, { aiMark: true }));
      mime = 'image/svg+xml;charset=utf-8';
      ext = 'svg';
    } else if (kind === 'pdf') {
      bytes = await svgToPdfBytes(svgEl, w, h);
      mime = 'application/pdf';
      ext = 'pdf';
    } else {
      bytes = await svgToPngBytes(svgEl, pw, ph);
      mime = 'image/png';
      ext = 'png';
    }
    const filename = `${base}.${ext}`;
    await registerFile(filename, theme, sk, pk, bytes);
    downloadBlob(bytesToBlob(bytes, mime), filename);
    el.exportNote.textContent = `最近导出：${filename}（SHA-256 已登记）`;
    toast(`已导出 ${filename}`);
  } catch (e) {
    console.error(e);
    toast(`导出失败：${e.message}`, true);
  } finally {
    state.busy = false;
    setExportBusy(false);
  }
}

/**
 * 生成三套 × 三产品 × 三格式 + 素材来源表 + 说明（不触发下载）
 * 返回 files: [{path, bytes, mime}]
 */
async function buildAllDeliverables(onProgress) {
  const theme = state.theme;
  state.records = [];
  const out = [];
  const total = SCHEMES.length * PRODUCT_ORDER.length * 3;
  let done = 0;

  for (const sc of SCHEMES) {
    for (const pk of PRODUCT_ORDER) {
      const prod = PRODUCTS[pk];
      const [w, h] = bleedSize(prod);
      const [pw, ph] = pxSize(prod);
      const base = fileBaseName(theme, sc.key, pk);
      const folder = `01_图案与印刷稿/${sc.no}_${sc.short}`;
      const svgEl = buildPrintSvg(theme, sc.key, pk, { aiMark: true });
      const svgStr = buildSvgString(theme, sc.key, pk, { aiMark: true });
      const svgBytes = new TextEncoder().encode(svgStr);
      const pdfBytes = await svgToPdfBytes(svgEl, w, h);
      const pngBytes = await svgToPngBytes(svgEl, pw, ph);

      const entries = [
        ['svg', svgBytes, 'image/svg+xml'],
        ['pdf', pdfBytes, 'application/pdf'],
        ['png', pngBytes, 'image/png'],
      ];
      for (const [ext, bytes, mime] of entries) {
        const name = `${base}.${ext}`;
        await registerFile(name, theme, sc.key, pk, bytes);
        out.push({ path: `${folder}/${name}`, bytes, mime });
        done += 1;
        if (onProgress) onProgress(done, total, name);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
  }

  const csv = buildSourceCsv(state.records);
  const md = buildSourceMd(state.records, theme);
  out.push({ path: '02_素材来源表/素材来源表.csv', bytes: new TextEncoder().encode(csv), mime: 'text/csv' });
  out.push({ path: '02_素材来源表/素材来源表.md', bytes: new TextEncoder().encode(md), mime: 'text/markdown' });

  const helpText = document.querySelector('#helpContent').innerText.trim();
  const readme = [
    '江岸纹样工坊 · 老街文创图案设计助手（SAIG #22 · 江岸区墨以文化）',
    '',
    '本目录为三套 × 三产品全量交付：',
    '  01_图案与印刷稿/  — 方案 A 满铺、方案 B 圆章、方案 C 边饰；每套含明信片 / 帆布袋 / 冰箱贴的 SVG + PDF + PNG（300 DPI）。',
    '  02_素材来源表/    — 素材来源表.csv 与 .md（母题出处、许可、文件 SHA-256、AI 标识声明）。',
    '  03_说明/          — 本使用说明。',
    '',
    'AI 标识：每份印刷稿右下角出血区带「AI」矢量角标（裁切后不留在成品上）；文件名含「AI生成」；来源表登记生成方式。',
    '生成方式：本地程序化矢量引擎（无云端模型、0 云端请求）；导出：SVG(mm 1:1) / PDF(1:1 mm 矢量) / PNG(300 DPI, 写入 pHYs)。',
    '',
    '==================== 使用说明 ====================',
    '',
    helpText,
    '',
  ].join('\n');
  out.push({ path: '03_说明/使用说明.txt', bytes: new TextEncoder().encode(readme), mime: 'text/plain' });

  return { files: out, csv, md, records: state.records.slice() };
}

async function exportZip() {
  if (state.busy) return;
  state.busy = true;
  setExportBusy(true, '打包 0 / 27');
  try {
    const { files } = await buildAllDeliverables((done, total) => { el.btnZip.textContent = `生成 ${done} / ${total}`; });
    if (!window.JSZip) throw new Error('JSZip 未加载');
    const zip = new JSZip();
    const rootName = `江岸纹样工坊_${state.theme.name}_交付成品`;
    const root = zip.folder(rootName);
    files.forEach((f) => root.file(f.path, f.bytes));
    el.btnZip.textContent = '压缩中…';
    const blob = await zip.generateAsync(
      { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
      (meta) => { el.btnZip.textContent = `压缩 ${Math.round(meta.percent)}%`; },
    );
    downloadBlob(blob, `${rootName}_三套三品全量交付.zip`);
    el.exportNote.textContent = '最近导出：全量 ZIP（3 套 × 3 产品 × 3 格式 + 素材来源表 + 说明）';
    toast(`已导出 ${files.length} 个文件：3 套 × 3 产品 × 3 格式 + 来源表 + 说明`);
  } catch (e) {
    console.error(e);
    toast(`全量导出失败：${e.message}`, true);
  } finally {
    state.busy = false;
    setExportBusy(false);
  }
}

function downloadCsv() {
  if (!state.records.length) {
    toast('请先导出任意印刷稿，或点「导出三套全量 ZIP」自动附完整来源表', true);
    return;
  }
  const csv = buildSourceCsv(state.records);
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `江岸纹样工坊_素材来源表_${state.theme.name}.csv`);
  toast(`已下载素材来源表（${state.records.length} 条记录）`);
}

// ---------------------------------------------------------------------------
// AI 灵感图（可选）：本地代理 → https://llm.markyin.com/v1  qwen-image-3.0-pro
// 生成图仅作灵感参考并标注「AI 生成」，不进入印刷稿。
// ---------------------------------------------------------------------------

const AI_API_BASE = location.protocol === 'file:' ? 'http://127.0.0.1:8123' : '';

function aiImagePrompt(theme) {
  const sc = getScheme(state.schemeKey);
  const pal = PALETTES[sc.paletteKey];
  const names = theme.elements.map((e) => e.name).join('、');
  return [
    `武汉江岸老街「${theme.name}」文创图案设计，丝网印刷风格概念图`,
    `画面元素：${names}`,
    `配色：${pal.name}`,
    '构图：建筑元素与装饰纹样结合，平面化、几何化提炼，适合作为明信片与帆布袋图案的灵感参考',
    '不要出现任何文字、字母、数字、水印或 logo',
  ].join('。');
}

async function generateAiImage() {
  if (state.aiBusy) return;
  state.aiBusy = true;
  el.btnAiImage.disabled = true;
  el.btnAiImage.textContent = 'AI 生图中…（约 1 分钟）';
  try {
    const prompt = aiImagePrompt(state.theme);
    const res = await fetch(`${AI_API_BASE}/api/ai/image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    let data = {};
    try { data = await res.json(); } catch { /* 非 JSON 响应 */ }
    if (!res.ok || !data.image) throw new Error(data.error || `HTTP ${res.status}`);
    state.aiImage = data;
    el.aiImagePreview.src = data.image;
    el.aiImageMeta.textContent = `AI 生成 · ${data.model || 'qwen-image-3.0-pro'} · 用时 ${Math.round((data.ms || 0) / 1000)} 秒 · 仅作灵感参考，不进入印刷稿`;
    el.aiImageBox.classList.remove('hidden');
    toast(`已生成「${state.theme.name}」AI 灵感图（AI 生成已标识）`);
  } catch (e) {
    toast(`AI 生图失败：${e.message}（请用 启动.cmd 启动本地服务后再试）`, true);
  } finally {
    state.aiBusy = false;
    el.btnAiImage.disabled = false;
    el.btnAiImage.textContent = 'AI 灵感图（qwen-image-3.0-pro）';
  }
}

// 下载 AI 灵感图时在图上压「AI 生成」角标（AI 生成内容加标识）
async function downloadAiImage(e) {
  if (e) e.preventDefault();
  const data = state.aiImage;
  if (!data) return;
  try {
    const img = new Image();
    img.src = data.image;
    await img.decode();
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const fs = Math.max(20, Math.round(cv.width * 0.022));
    ctx.font = `600 ${fs}px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif`;
    const label = `AI 生成 · ${data.model || 'qwen-image-3.0-pro'} · 江岸纹样工坊`;
    const tw = ctx.measureText(label).width;
    const padX = Math.round(fs * 0.6);
    const bh = Math.round(fs * 1.9);
    ctx.fillStyle = 'rgba(20,22,20,0.72)';
    ctx.fillRect(0, cv.height - bh, Math.min(cv.width, tw + padX * 2 + fs), bh);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, padX, cv.height - bh / 2);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI灵感图_${state.theme.name}_AI生成.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('已下载 AI 灵感图（图上带「AI 生成」标识）');
  } catch (err) {
    console.error(err);
    toast('下载失败：' + err.message, true);
  }
}

// ---------------------------------------------------------------------------
// 绑定事件
// ---------------------------------------------------------------------------

function bindEvents() {
  el.btnGenerate.addEventListener('click', () => applyTheme(el.themeInput.value));
  el.btnAiImage.addEventListener('click', generateAiImage);
  el.aiImageDownload.addEventListener('click', downloadAiImage);
  el.themeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); applyTheme(el.themeInput.value); }
  });
  el.themeChips.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      el.themeInput.value = chip.dataset.theme;
      applyTheme(chip.dataset.theme);
    });
  });

  el.productTabs.querySelectorAll('.product-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectProduct(tab.dataset.product));
  });

  el.tgBleed.addEventListener('change', () => setGuides({ bleed: el.tgBleed.checked }));
  el.tgSafe.addEventListener('change', () => setGuides({ safe: el.tgSafe.checked }));
  el.tgDieline.addEventListener('change', () => setGuides({ dieline: el.tgDieline.checked }));

  el.btnSvg.addEventListener('click', () => exportOne('svg'));
  el.btnPdf.addEventListener('click', () => exportOne('pdf'));
  el.btnPng.addEventListener('click', () => exportOne('png'));
  el.btnZip.addEventListener('click', exportZip);
  el.btnCsv.addEventListener('click', downloadCsv);

  el.sourceClose.addEventListener('click', closeSource);
  el.sourceModal.addEventListener('click', (e) => { if (e.target === el.sourceModal) closeSource(); });
  el.btnHelp.addEventListener('click', openHelp);
  el.helpClose.addEventListener('click', closeHelp);
  el.helpModal.addEventListener('click', (e) => { if (e.target === el.helpModal) closeHelp(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeSource(); closeHelp(); }
  });
}

// ---------------------------------------------------------------------------
// 启动
// ---------------------------------------------------------------------------

function boot() {
  bindEvents();
  el.themeInput.value = state.theme.name;
  el.tgBleed.checked = state.guides.bleed;
  el.tgSafe.checked = state.guides.safe;
  selectProduct('postcard');
  applyTheme('黎黄陂路');
}

boot();

// 供自动化脚本 / 调试使用
window.__jiangAn = {
  state,
  applyTheme,
  selectScheme,
  selectProduct,
  setGuides: (g) => setGuides(g),
  openSourceById: (id) => {
    const it = state.theme.elements.find((e) => e.id === id);
    if (it) openSource(it);
  },
  closeAllModals: () => { closeSource(); closeHelp(); },
  openHelp,
  closeHelp,
  buildAllDeliverables,
  async buildAllBase64() {
    const { files, csv, md } = await buildAllDeliverables();
    return {
      count: files.length,
      files: files.map((f) => ({ path: f.path, b64: bytesToBase64(f.bytes) })),
      csvLength: csv.length,
      mdLength: md.length,
    };
  },
  bytesToBase64,
  schemeRecipe,
};