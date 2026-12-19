/**
 * 江岸纹样工坊 · 主题要素库
 *
 * 每个主题的“要素卡”= 可核实的建筑特征 + 公开出处 + 几何化方式。
 * 图案全部由本工程程序自绘（矢量路径），不搬运任何照片、地图或第三方位图；
 * 公开资料只用来核对建筑形制，属于“事实依据”，不是“素材图片”。
 * 历史建筑只做装饰化提炼，不改变建筑形制、不添加原建筑没有的构件。
 */

export const PALETTES = {
  paper: {
    key: 'paper', name: '江岸纸本', note: '奶油纸 · 砖红 · 墨绿 · 江蓝',
    ground: '#F5EBDD', ink: '#2B2A28', brick: '#A8442E', ochre: '#C97B4A',
    green: '#2F4F43', river: '#3E6B8A', stone: '#6E7477', tint: '#E8D9C3',
  },
  night: {
    key: 'night', name: '夜江岸', note: '夜蓝黑 · 暖砖红 · 江蓝',
    ground: '#1E2A32', ink: '#F3E7D3', brick: '#D2573C', ochre: '#E0A26A',
    green: '#7FA890', river: '#86B0CF', stone: '#8C9AA3', tint: '#2B3B47',
  },
  stone: {
    key: 'stone', name: '青砖', note: '灰白纸 · 青砖灰 · 墨绿',
    ground: '#ECEAE3', ink: '#2E3336', brick: '#9B4635', ochre: '#B98A5E',
    green: '#445C53', river: '#3A6178', stone: '#6E7477', tint: '#DAD7CD',
  },
};

export const PALETTE_ORDER = ['paper', 'night', 'stone'];

export const THEME_ORDER = ['lihuangpi', 'bagong', 'jianghanguan'];

export const THEMES = {
  lihuangpi: {
    key: 'lihuangpi', no: '01', code: 'LH', name: '黎黄陂路', en: 'LIHUANGPI ROAD',
    tagline: '604 米 · 17 处老建筑 · 街头博物馆',
    intro: '一条 604 米的街，被叫作“街头博物馆”。拱廊、街灯、咖啡香和秋日银杏，是最适合被画成纹样的日常。',
    palette: 'paper',
    facts: [
      {
        text: '黎黄陂路全长 604 米，保留了约 17 处老式建筑，被称为“街头博物馆”。',
        source: '武汉市人民政府门户网站《公示中!黎黄陂路上了国家级旅游休闲街区名单》2023-01-16',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202301/t20230116_2134368.shtml',
      },
      {
        text: '沿街分布华俄道胜银行旧址（宋庆龄汉口旧居）、美国海军青年会旧址、顺丰洋行旧址、邦可花园等历史建筑。',
        source: '武汉市人民政府门户网站（同上）；湖北文旅《黎黄陂路的网红晋阶史》2023-01-06',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202301/t20230116_2134368.shtml',
      },
      {
        text: '街角咖啡与秋日银杏是今天黎黄陂路的日常场景（场景观察，不作为文物史实）。',
        source: '澎湃新闻《黎黄陂路的新板眼》2020-10-28；湖北文旅 2023-01-06',
        url: 'https://m.thepaper.cn/baijiahao_9746929',
      },
    ],
    elements: [
      {
        id: 'lh-arch', name: '拱券门窗', motif: 'arch',
        cue: '沿街洋房的拱券门窗与窗格，是街区最稳定的立面语汇',
        basis: '黎黄陂路保留约 17 处近代历史建筑（武汉市政府门户网站，2023-01-16）；拱券为沿街洋房常见门窗形式，作装饰化提炼',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202301/t20230116_2134368.shtml',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'lh-ginkgo', name: '银杏叶', motif: 'ginkgo',
        cue: '沿江大道路口的银杏树，是街区秋日的一抹亮色',
        basis: '湖北文旅《黎黄陂路的网红晋阶史》2023-01-06 提到沿江大道黎黄陂路口的银杏树；图案为自绘几何叶形',
        url: 'http://m.toutiao.com/group/7185482723673571843/',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'lh-lamp', name: '街角路灯', motif: 'lamp',
        cue: '老式街灯的灯罩与灯杆，是街道尺度的标点',
        basis: '街区场景观察；自绘几何造型，不对应某一具体灯具文物',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202301/t20230116_2134368.shtml',
        kind: '程序化自绘矢量（场景提炼）', license: '原创自绘',
      },
      {
        id: 'lh-cup', name: '咖啡杯', motif: 'cup',
        cue: '街角咖啡店是黎黄陂路当下的生活气息',
        basis: '澎湃新闻《黎黄陂路的新板眼》2020-10-28 对街区咖啡店的描写；图案为自绘几何杯形',
        url: 'https://m.thepaper.cn/baijiahao_9746929',
        kind: '程序化自绘矢量（场景提炼）', license: '原创自绘',
      },
    ],
  },

  bagong: {
    key: 'bagong', no: '02', code: 'BG', name: '巴公房子', en: 'BAGONG HOUSES',
    tagline: '1910 · 红砖清水墙 · 三角天井',
    intro: '鄱阳街、洞庭街、兰陵路、黎黄陂路交会处的三角形红砖公寓。半圆拱券、清水红砖、曲栏露台与“僧侣帽形”尖阁，本身就是一组现成的几何母题。',
    palette: 'paper',
    facts: [
      {
        text: '巴公房子位于鄱阳街、洞庭街、兰陵路、黎黄陂路交会处，1901 年始建、1910 年建成，由俄国茶商巴诺夫兄弟兴建，砖木结构。',
        source: '万里茶道申遗网《巴公房子》；武汉市人民政府门户网站 2022-05-24',
        url: 'http://www.greattearoute.com/index.php/index/index/newsdetail?id=111&pcateid=4&cateid=9',
      },
      {
        text: '楼高四层，其中三层为清水红砖墙；清水墙面积约 8000 平方米，约 56 万块红砖。',
        source: '武汉市人民政府门户网站《112岁巴公房子露出老底子“活起来”》2022-05-24',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml',
      },
      {
        text: '红砖清水墙、廊檐露台、拱券立柱、独特的三角形平面和尖阁三楼“僧侣帽形”厅室（俗称“俄国缠头尖”）构成标志性特征。',
        source: '湖北省文化和旅游厅《来武汉旅拍必打卡的老建筑“巴公房子”》2026-09-16；长江网 2024-08-13',
        url: 'http://wlt.hubei.gov.cn/bmdt/mtjj/202609/t20260916_6015370.shtml',
      },
    ],
    elements: [
      {
        id: 'bg-arch', name: '半圆拱券窗', motif: 'arch',
        cue: '红砖墙上的拱形门窗与窗格，是巴公房子最易识别的表情',
        basis: '湖北省文旅厅 2026-09-16（拱券立柱、拱形门窗）；武汉市政府门户网站 2022-05-24（清水红砖墙）',
        url: 'http://wlt.hubei.gov.cn/bmdt/mtjj/202609/t20260916_6015370.shtml',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'bg-brick', name: '清水红砖', motif: 'brick',
        cue: '错缝砌筑的红砖墙，是做底纹与肌理的天然网格',
        basis: '武汉市政府门户网站 2022-05-24：三层清水红砖墙，约 56 万块红砖逐一检查修复',
        url: 'https://www.wuhan.gov.cn/zjwh/whly/202205/t20220524_1976148.shtml',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'bg-triangle', name: '三角平面 · 三角天井', motif: 'triangle',
        cue: '大、小巴公紧靠，中部为三角形天井，整体呈等腰三角形',
        basis: '腾讯新闻《巴公房子复活记》2022-05-24（中部为三角形天井）；湖北省文旅厅 2026-09-16（独特的三角形平面）',
        url: 'https://new.qq.com/rain/a/20220524A03DSG00',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'bg-turret', name: '尖阁 · 僧侣帽形厅室', motif: 'turret',
        cue: '尖阁三楼的“僧侣帽形”厅室，俗称“俄国缠头尖”',
        basis: '长江网《巴公房子：东西方文化在这里交融》2024-08-13；湖北省文旅厅 2026-09-16',
        url: 'http://3g.cjn.cn/Detail/?id=4355533&typeid=0',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'bg-arcade', name: '廊檐露台曲栏', motif: 'arcade',
        cue: '廊檐、露台与曲栏立柱，形成连续的拱廊节奏',
        basis: '腾讯新闻《巴公房子复活记》2022-05-24（廊檐、露台、曲栏、拱券和立柱）；湖北省文旅厅 2026-09-16（廊檐露台）',
        url: 'https://new.qq.com/rain/a/20220524A03DSG00',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
    ],
  },

  jianghanguan: {
    key: 'jianghanguan', no: '03', code: 'JH', name: '江汉关', en: 'JIANGHAN CUSTOMS',
    tagline: '1924 · 钟楼 · 山花廊柱',
    intro: '沿江大道与江汉路交会处，45.85 米高的花岗石大楼与钟楼。把钟面、廊柱、山花和江浪抽成几何图形，就是一组端正又有分量的纹样。',
    palette: 'stone',
    facts: [
      {
        text: '江汉关大楼 1924 年 1 月落成，位于沿江大道与江汉路交会处，主楼四层、钟楼五层，高 45.85 米，2001 年被列入全国重点文物保护单位。',
        source: '武汉市人民政府门户网站《中国新闻网:武汉江汉关大楼落成百年》2024-01-22；海关总署 2024-01-11',
        url: 'https://www.wuhan.gov.cn/sy/kwh/202401/t20240122_2347703.shtml',
      },
      {
        text: '建筑为英国古典主义风格，外墙以花岗石建造，四面以廊柱装饰，墙面、山花、窗楣及大门入口均作艺术造型处理。',
        source: '海关总署《海关老建筑里的红色记忆》2024-01-11',
        url: 'http://www.customs.gov.cn/customs/2024-01/11/article_2025121420462850875.html',
      },
      {
        text: '钟楼四面装有直径 4 米的时钟，整点报时。',
        source: '湖北省图书馆《江汉关大楼》；澎湃新闻 2021-12-31',
        url: 'http://data.library.hb.cn:8001/aly/whs/201909/t20190926_440558.shtml',
      },
    ],
    elements: [
      {
        id: 'jh-clock', name: '钟楼钟面', motif: 'clocktower',
        cue: '45.85 米高的钟楼与四面直径 4 米的时钟，是江汉关的轮廓签名',
        basis: '武汉市政府门户网站 2024-01-22（高 45.85 米、钟楼五层）；湖北省图书馆（钟楼四面直径 4 米时钟）',
        url: 'https://www.wuhan.gov.cn/sy/kwh/202401/t20240122_2347703.shtml',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'jh-column', name: '花岗石廊柱', motif: 'column',
        cue: '四面以廊柱装饰，花岗石门廊带来端正的竖向节奏',
        basis: '海关总署 2024-01-11：外墙以大件花岗石建造，四面以廊柱装饰',
        url: 'http://www.customs.gov.cn/customs/2024-01/11/article_2025121420462850875.html',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'jh-pediment', name: '山花与窗楣', motif: 'pediment',
        cue: '山花、窗楣的折线与三角，是古典立面的标点',
        basis: '海关总署 2024-01-11：墙面、山花、窗楣以及大门入口处均采取艺术造型处理',
        url: 'http://www.customs.gov.cn/customs/2024-01/11/article_2025121420462850875.html',
        kind: '程序化自绘矢量（几何提炼）', license: '原创自绘',
      },
      {
        id: 'jh-wave', name: '江浪', motif: 'wave',
        cue: '大楼坐南朝北直面江水，水波是它的环境底纹',
        basis: '海关总署 2024-01-11：坐南朝北直面江水；水波为程序化抽象装饰线条',
        url: 'http://www.customs.gov.cn/customs/2024-01/11/article_2025121420462850875.html',
        kind: '程序化自绘矢量（抽象装饰）', license: '原创自绘',
      },
    ],
  },
};

export const CUSTOM_ELEMENTS = [
  { id: 'cu-arch', name: '拱券', motif: 'arch', cue: '江岸建筑通用拱券语汇', basis: '用户自定义主题；程序按江岸通用建筑几何母题库生成', url: '', kind: '程序化自绘矢量', license: '原创自绘' },
  { id: 'cu-brick', name: '砖格', motif: 'brick', cue: '错缝砖墙网格', basis: '用户自定义主题；程序按江岸通用建筑几何母题库生成', url: '', kind: '程序化自绘矢量', license: '原创自绘' },
  { id: 'cu-wave', name: '水波', motif: 'wave', cue: '江水波纹', basis: '用户自定义主题；程序按江岸通用建筑几何母题库生成', url: '', kind: '程序化自绘矢量', license: '原创自绘' },
  { id: 'cu-ginkgo', name: '叶形', motif: 'ginkgo', cue: '街巷树叶', basis: '用户自定义主题；程序按江岸通用建筑几何母题库生成', url: '', kind: '程序化自绘矢量', license: '原创自绘' },
];

/** 把用户输入解析为内置主题，或生成一个可用的自定义主题（程序化原创几何构成） */
export function resolveTheme(input) {
  const raw = String(input || '').trim();
  if (!raw) return { ...THEMES.lihuangpi, key: 'lihuangpi' };
  for (const key of THEME_ORDER) {
    const t = THEMES[key];
    if (raw === key || raw === t.name || raw === t.en || raw.toLowerCase() === t.en.toLowerCase()) return t;
  }
  if (raw.includes('黎黄陂')) return THEMES.lihuangpi;
  if (raw.includes('巴公')) return THEMES.bagong;
  if (raw.includes('江汉关')) return THEMES.jianghanguan;
  const name = raw.slice(0, 16);
  return {
    key: 'custom', no: '00', code: 'CU', name, en: 'CUSTOM THEME',
    tagline: '自定义主题 · 程序化原创构成', custom: true,
    intro: `以“${name}”为题，从江岸通用建筑几何母题库中取拱券、砖格、水波与叶形，生成程序化原创纹样。`,
    palette: 'paper',
    facts: [{ text: `用户输入的主题“${name}”不在内置三主题中，本套图案为程序化原创几何构成，未引用任何外部图片或第三方纹样。`, source: '江岸纹样工坊自定义主题规则', url: '' }],
    elements: CUSTOM_ELEMENTS,
  };
}

export function themeCode(theme) {
  return theme.code || 'CU';
}