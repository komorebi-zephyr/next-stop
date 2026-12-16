/* 共享模板：不 import 任何攻略数据。createRenderer(guide) 返回绑定了该篇数据的渲染函数 */

const GLYPH = { sun: 'sun', peak: 'peak', water: 'water', gorge: 'gorge', lake: 'lake', house: 'house', temple: 'temple' };

export function amapUrl(q, city) {
  return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=' + encodeURIComponent(city) + '&callnative=1';
}

const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f1a'/%3E%3Cpath d='M8 46l14-20 8 11 6-8 20 17z' fill='%23f0e8d6'/%3E%3Ccircle cx='45' cy='19' r='5' fill='%23a95a24'/%3E%3C/svg%3E";

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M5.2 18.8l1.4-1.4M17.4 6.6l1.4-1.4"/></symbol>
<symbol id="i-peak" viewBox="0 0 24 24"><path d="M2 20l6.5-11 4 6.5 2.5-4L22 20z"/><path d="M8.5 9l1.6 2.6"/></symbol>
<symbol id="i-water" viewBox="0 0 24 24"><path d="M7 3.5v9M12 2.5v11M17 4.5v8"/><path d="M3.5 18c2-1.6 4-1.6 6 0s4 1.6 6 0 3.5-1.5 5-.5"/></symbol>
<symbol id="i-gorge" viewBox="0 0 24 24"><path d="M2 20l5-9 3 5 2-3 4 7"/><path d="M14 20l3-7 5 7"/><path d="M2 20h20"/></symbol>
<symbol id="i-lake" viewBox="0 0 24 24"><path d="M3 9c2-1.3 4-1.3 6 0s4 1.3 6 0 3.3-1 6 0"/><path d="M3 15c2-1.3 4-1.3 6 0s4 1.3 6 0 3.3-1 6 0"/></symbol>
<symbol id="i-house" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5.5 9.8V20h13V9.8"/><path d="M10 20v-5h4v5"/></symbol>
<symbol id="i-temple" viewBox="0 0 24 24"><path d="M12 2l8 5H4z"/><path d="M5 21v-7h14v7"/><path d="M9 21v-4h6v4"/><path d="M3 21h18"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z"/><path d="M4 20L15 9"/></symbol>
</svg>`;

const TOOLS = {
  backup: { label: '应急', sub: '紧急处置', path: '<path d="M12 3l9 17H3z"/><path d="M12 9v5M12 17v.5"/>' },
  budget: { label: '预算', sub: '花多少钱', path: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>' },
  checklist: { label: '清单', sub: '要办 · 装备', path: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>' },
  spots: { label: '景点', sub: '', path: '<path d="M3 19.5L9 8l4.5 7.5L16 12l5 7.5z"/><path d="M12.5 5.5h.01"/>' }
};

const MAST_ART = `<svg viewBox="0 0 500 380" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08150f"/><stop offset=".45" stop-color="#17342a"/><stop offset=".72" stop-color="#4a5340"/><stop offset="1" stop-color="#c98a58"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffe0b4" stop-opacity=".9"/><stop offset=".45" stop-color="#f0a869" stop-opacity=".35"/><stop offset="1" stop-color="#f0a869" stop-opacity="0"/></radialGradient>
      <linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7a66"/><stop offset="1" stop-color="#3b5a49"/></linearGradient>
      <linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#31503f"/><stop offset="1" stop-color="#203a2e"/></linearGradient>
      <linearGradient id="r3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#152d24"/><stop offset="1" stop-color="#0b1a15"/></linearGradient>
    </defs>
    <rect width="500" height="380" fill="url(#sky)"/>
    <circle cx="418" cy="150" r="150" fill="url(#glow)"/>
    <circle cx="418" cy="150" r="22" fill="#ffe6bd" opacity=".92"/>
    <path d="M0 236 L40 206 L78 224 L120 186 L165 214 L210 182 L258 210 L305 176 L352 206 L400 184 L445 212 L500 190 L500 380 L0 380Z" fill="url(#r1)" opacity=".92"/>
    <path d="M0 280 C45 262 85 278 128 266 C175 252 215 272 260 260 C305 248 345 268 390 256 C435 244 470 260 500 252 L500 380 L0 380Z" fill="url(#r2)"/>
    <path d="M0 334 C55 316 105 332 160 322 C220 310 270 328 330 318 C385 308 440 324 500 314 L500 380 L0 380Z" fill="url(#r3)"/>
  </svg>`;

const COVER_PALETTES = {
  sun:    { sky: ['#1c130e', '#5a2f1d', '#d08048'], glow: '#ffd9a0', r: ['#7a4a30', '#4a2c1e', '#241511'] },
  peak:   { sky: ['#0a1712', '#1e4234', '#6f9678'], glow: '#d8ecd0', r: ['#3f6650', '#2a4838', '#14261d'] },
  water:  { sky: ['#0a1a1e', '#1c4650', '#6fa0a8'], glow: '#cfe8e4', r: ['#2f5a56', '#1e3d3a', '#0f2422'] },
  gorge:  { sky: ['#0c1712', '#224536', '#7a9a72'], glow: '#d8e6c8', r: ['#3d5c44', '#27402f', '#13221a'] },
  lake:   { sky: ['#0a1620', '#1e3d52', '#6e94a6'], glow: '#d6e4e6', r: ['#33566b', '#223c4d', '#11222e'] },
  leaf:   { sky: ['#101b0f', '#2c4a24', '#8aa060'], glow: '#e6e2b8', r: ['#46603a', '#2e4227', '#172317'] },
  house:  { sky: ['#17100a', '#4a3222', '#b58252'], glow: '#f4d6a2', r: ['#6b4a33', '#46301f', '#241811'] },
  temple: { sky: ['#171106', '#4a3417', '#b98c48'], glow: '#ffe2a8', r: ['#77552c', '#4d371c', '#271b0d'] }
};

/* 明信片插画：按类型换色调，SVG 零请求。uid 让同页多张卡的渐变 id 不重复 */
function postcard(glyph, uid) {
  const p = COVER_PALETTES[glyph] || COVER_PALETTES.peak;
  return `<svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="${uid}Sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".48" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>
      <radialGradient id="${uid}Glow"><stop offset="0" stop-color="${p.glow}" stop-opacity=".85"/><stop offset=".5" stop-color="${p.glow}" stop-opacity=".25"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${uid}R1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[0]}"/><stop offset="1" stop-color="${p.r[1]}"/></linearGradient>
      <linearGradient id="${uid}R2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[1]}"/><stop offset="1" stop-color="${p.r[2]}"/></linearGradient>
    </defs>
    <rect width="640" height="320" fill="url(#${uid}Sky)"/>
    <circle cx="520" cy="128" r="120" fill="url(#${uid}Glow)"/>
    <circle cx="520" cy="128" r="18" fill="${p.glow}" opacity=".9"/>
    <path d="M0 198 L54 170 L104 188 L158 154 L214 180 L272 150 L334 176 L394 146 L454 174 L516 152 L572 178 L640 158 L640 320 L0 320Z" fill="url(#${uid}R1)" opacity=".92"/>
    <path d="M0 236 C58 220 110 236 168 224 C228 212 278 232 338 220 C396 210 446 228 506 216 C564 206 606 222 640 214 L640 320 L0 320Z" fill="url(#${uid}R2)"/>
    <path d="M0 282 C72 268 136 282 208 274 C284 264 348 280 424 270 C494 262 566 276 640 266 L640 320 L0 320Z" fill="${p.r[2]}"/>
  </svg>`;
}

function topbar({ back, title, backLabel = '返回' }) {
  return `<header class="topbar">
  <a class="back" href="${back}" aria-label="${backLabel}">←</a>
  <span class="topbar-title">${title}</span>
</header>`;
}

export function crumbs(items) {
  return `<nav class="crumbs" aria-label="面包屑">${items.map((it, i) =>
    i === items.length - 1 ? `<b>${it.label}</b>` : `<a href="${it.href}">${it.label}</a><span>›</span>`
  ).join('')}</nav>`;
}

/* 单篇攻略的页面外壳。footer 直接给 HTML 片段（一般传 R.foot()） */
export function page({ guide, hubHash = '', hubNumeric = false, title, desc, body, footer = '', back, barTitle, backLabel }) {
  const bar = back ? topbar({ back, title: barTitle, backLabel }) : '';
  return `<!doctype html>
<html lang="zh-CN" data-guide="${guide}"${hubHash ? ` data-hub-hash="${hubHash}"` : ''}${hubNumeric ? ' data-hub-num="1"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0d1f1a">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${ICON}">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:locale" content="zh_CN">
<link rel="stylesheet" href="assets/app.css">
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
${bar}
<main id="main">${body}</main>
${footer}
${SPRITE}
<noscript><style>.seg{display:none}.route[hidden]{display:block}.line-panel[hidden]{display:block}</style></noscript>
<script src="assets/app.js" defer></script>
</body>
</html>`;
}

export function createRenderer({ TRIP, MAP, SPOTS, DAYS, CHECKLIST }) {
  function mlink(text, key) {
    const m = MAP[key] || { q: key || text, city: TRIP.city };
    return `<a class="mlink" href="${amapUrl(m.q, m.city)}" target="_blank" rel="noopener" data-map data-q="${m.q}" data-city="${m.city}" data-name="${text}" aria-haspopup="dialog" aria-label="地图：${text}">${text}</a>`;
  }

  /* 文案里的 [[地名]] → 地图链接；地名需在 MAP 中 */
  function linkify(text) {
    return text.replace(/\[\[([^\]]+)\]\]/g, (m, name) => mlink(name, name));
  }

  /* 「A · B」标题逐段链接，keys 与段一一对应 */
  function mlinkSegs(title, keys) {
    return title.split(' · ').map((seg, i) => mlink(seg, keys[i] || seg)).join(' · ');
  }

  function foot() {
    return `<footer class="foot"><div class="wrap">
  <h3>${TRIP.name}</h3>
  <p>信息更新于 ${TRIP.updated}。${TRIP.footNote}</p>
  <a class="tel" href="tel:${TRIP.phone.replace(/\D/g, '')}">${TRIP.phoneLabel} ${TRIP.phone}</a>
  <div class="legal">本页为旅行者整理的攻略，非景区官方站点。</div>
</div></footer>`;
  }

  function toolEntries(keys) {
    if (!keys.length) return '';
    return `<nav class="mast-tools" aria-label="工具入口" style="grid-template-columns:repeat(${keys.length},1fr)">${keys.map(k => {
      const t = TOOLS[k];
      const sub = (TRIP.toolSubs && TRIP.toolSubs[k]) || (k === 'spots' ? `${SPOTS.length} 个 · 索引` : t.sub);
      return `
    <a href="${k}.html"><svg viewBox="0 0 24 24" aria-hidden="true">${t.path}</svg><span>${t.label}</span><small>${sub}</small></a>`;
    }).join('')}
  </nav>`;
  }

  function masthead(tools) {
    return `<header class="masthead">
  <div class="mast-art" aria-hidden="true">${MAST_ART}<img class="mast-photo" id="coverPhoto" alt="" hidden></div>
  <div class="mast-inner">
    <div class="mast-top"><span>NEXT STOP</span><span class="mast-actions"><a class="mast-home" href="../index.html">全部攻略</a></span></div>
    <p class="mast-kicker">${TRIP.kicker}</p>
    <h1>${TRIP.place}</h1>
    <p class="mast-dates">${TRIP.dates} · ${TRIP.stay}</p>
    <p class="mast-quote">${TRIP.quote}</p>
    ${toolEntries(tools)}
  </div>
</header>`;
  }

  function dayCard(d) {
    return `<a class="day-card" href="day-${d.n}.html">
  <span class="arw">›</span>
  <div class="dh"><span class="dn">第 ${d.n} 天</span><span class="dd">${d.date.replace(' ', '')} · ${d.week}</span></div>
  <h3>${d.theme}</h3>
  <p>${d.lead}</p>
  <div class="times">${d.chips.map(c => `<span>${c}</span>`).join('')}</div>
</a>`;
  }

  function timeline(d, iso) {
    return `<ol class="tl" data-date="${iso || d.iso}">${d.items.map(it => {
      const title = it.maps ? mlinkSegs(it.title, it.maps) : it.map ? mlink(it.title, it.map) : it.title;
      return `
  <li${it.hi ? ' class="hi"' : ''}${it.date ? ` data-date="${it.date}"` : ''} data-time="${it.time}">
    <div class="tl-head"><time>${it.time}</time><span class="tt">${title}</span></div>
    <div class="tl-body">
      <div class="tl-body-in">
        <p>${linkify(it.text)}</p>
        ${it.cost ? `<span class="cost">${it.cost}</span>` : ''}
        ${it.spot ? `<a class="go" href="spot-${it.spot}.html">看详情</a>` : ''}
      </div>
    </div>
    <button type="button" class="tl-fold" aria-expanded="true" aria-label="展开或收起该节点" hidden></button>
  </li>`;
    }).join('')}
</ol>`;
  }

  function spotRow(s) {
    const g = GLYPH[s.glyph] ? `<svg aria-hidden="true"><use href="#i-${GLYPH[s.glyph]}"/></svg>` : '';
    const cls = s.glyph === 'sun' ? ' sun' : s.glyph === 'water' ? ' water' : '';
    return `<a class="spot-row" href="spot-${s.slug}.html">
  <span class="g${cls}">${g}</span>
  <span><b>${s.name}</b><small>${s.tags.join(' · ')} · ${s.time}</small></span>
  <span class="arw">›</span>
</a>`;
  }

  /* 景点封面：明信片 SVG 垫底，img 层是实拍照片，访客相册图由 app.js 盖在最上面 */
  function spotCover(s) {
    return `<div class="cover" data-cover="${s.slug}">
  <div class="cover-art" aria-hidden="true">${postcard(s.glyph, 'cs')}</div>
  <img class="cover-photo" src="assets/photos/cover-${s.slug}.jpg" alt="" decoding="async">
  <span class="cover-name">${s.name}</span>
</div>`;
  }

  /* 拍照点缩略图：小尺寸 SVG 占位，选中色调；img 层留给访客相册图 */
  function shotThumb(s, i) {
    const p = COVER_PALETTES[s.glyph] || COVER_PALETTES.peak;
    const id = `sh-${s.slug}-${i}`;
    const sx = 62 + (i % 3) * 9;
    const h = [34, 40, 30][i % 3];
    return `<svg viewBox="0 0 96 72" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".55" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>
          <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.r[0]}"/><stop offset="1" stop-color="${p.r[2]}"/></linearGradient>
        </defs>
        <rect width="96" height="72" fill="url(#${id}s)"/>
        <circle cx="${sx}" cy="20" r="8" fill="${p.glow}" opacity=".85"/>
        <path d="M0 ${h + 18} L18 ${h + 4} L34 ${h + 14} L52 ${h} L70 ${h + 12} L84 ${h + 6} L96 ${h + 14} L96 72 L0 72Z" fill="url(#${id}r)" opacity=".95"/>
        <path d="M0 ${h + 30} C16 ${h + 24} 32 ${h + 32} 48 ${h + 26} C64 ${h + 22} 80 ${h + 30} 96 ${h + 26} L96 72 L0 72Z" fill="${p.r[2]}"/>
      </svg>`;
  }

  /* 整条线路切换：几天的行程一起换，按钮不用 tab 角色，避免和页内路线切换脚本冲突 */
  function lineSeg(lines) {
    return `<div class="seg line-seg" data-line-seg role="group" aria-label="选一条线路">${lines.map((l, i) => `<button type="button" data-line="${l.id}" aria-pressed="${i === 0}">${l.label}<em>${l.tag || ''}</em></button>`).join('')}</div>`;
  }

  function dayView(d, id) {
    const r = (d.routes || []).find(x => x.id === id) || {};
    return { ...d, ...r };
  }

  function lineDay(d, lines) {
    const panels = lines.map((l, i) => {
      const r = d.routes.find(x => x.id === l.id);
      return `<div class="line-panel" data-line-panel="${l.id}"${i === 0 ? '' : ' hidden'}>
  <h1 class="page-title">${r.theme}</h1>
  <p class="page-lead">${r.lead}</p>
  <div class="chips">${r.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  <div class="sec-head"><h2>时间轴</h2></div>
  <p class="route-sum">${r.summary}</p>
  ${r.warn ? `<p class="note route-warn">${r.warn}</p>` : ''}
  ${timeline(r, d.iso)}
  <p class="route-foot">${r.foot}</p>
  <p class="note" style="margin-top:18px">${r.note}</p>
</div>`;
    }).join('\n');
    return `${lineSeg(lines)}
${panels}`;
  }

  function routes(d) {
    const tabs = d.routes.map((r, i) => `<button type="button" role="tab" id="rt-${r.id}" aria-controls="rp-${r.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${r.label}<em>${r.tag}</em></button>`).join('');
    const panels = d.routes.map((r, i) => `<div class="route" id="rp-${r.id}" role="tabpanel" aria-labelledby="rt-${r.id}"${i === 0 ? '' : ' hidden'}>
    <p class="route-sum">${r.summary}</p>
    ${r.warn ? `<p class="note route-warn">${r.warn}</p>` : ''}
    ${timeline(r, d.iso)}
    <p class="route-foot">${r.foot}</p>
  </div>`).join('');
    return `<div class="seg" role="tablist" aria-label="选一条走法">${tabs}</div><div class="routes">${panels}</div>`;
  }

  function checklist() {
    const total = CHECKLIST.reduce((n, g) => n + g.items.length, 0);
    return `<div class="check-wrap">
  <div class="check-head"><div class="row"><b>行前清单</b><span id="ckCount">0 / ${total}</span></div><div class="bar"><i id="ckBar"></i></div></div>
  ${CHECKLIST.map(g => `<div class="check-group">
    <div class="check-sub"><b>${g.title}</b><span>0 / ${g.items.length}</span></div>
    <div class="checks">${g.items.map(([k, label]) => `<label class="check"><input type="checkbox" data-ck="${k}"><span>${label}</span></label>`).join('')}</div>
  </div>`).join('\n  ')}
  <div class="check-foot"><button type="button" id="ckReset">清空重来</button><small>只保存在你的手机里</small></div>
</div>`;
  }

  return { mlink, linkify, mlinkSegs, foot, masthead, dayCard, timeline, spotRow, spotCover, shotThumb, routes, lineSeg, dayView, lineDay, checklist };
}

/* ---------------- 预算面板：配置驱动，默认值在构建时算好 ---------------- */
const yuan = (n) => '¥' + n.toLocaleString('zh-CN');

function budgetDefaults(B) {
  const st = { pax: B.pax.def };
  B.items.forEach(it => {
    if (it.kind === 'slider') st[it.id] = it.def;
    if (it.kind === 'option') st[it.id] = (it.items.find(o => o.def) || it.items[0]).value;
  });
  return st;
}

export function budgetTotals(B, st) {
  const rooms = Math.ceil(st.pax / B.roomPax);
  const mult = (unit) => unit === 'pax' ? st.pax : unit === 'room-night' ? rooms * B.nights : unit === 'pax-day' ? st.pax * B.days : 1;
  const each = {};
  let total = 0;
  B.items.forEach(it => {
    /* 选项可以各自带 unit：自驾按车、高铁按人，同一组里混着算 */
    let unit = it.unit;
    if (it.kind === 'option') {
      const picked = it.items.find(o => o.value === st[it.id]) || it.items[0];
      if (picked.unit) unit = picked.unit;
    }
    each[it.id] = (it.kind === 'fixed' ? it.amount : st[it.id]) * mult(unit);
    total += each[it.id];
  });
  return { each, total, per: Math.round(total / st.pax) };
}

const UNIT_SUFFIX = { pax: '/人', car: '/车', 'room-night': '/间·晚', 'pax-day': '/人·天' };

function budgetHint(B, st) {
  const t = budgetTotals(B, st);
  return String(B.hint || '').replace(/\{\{([a-zA-Z0-9_-]+)\}\}/g, (m, id) => {
    if (id === 'pax') return `<span data-hint="pax">${st.pax}</span>`;
    if (id === 'total') return `<span data-hint="total">${yuan(t.total)}</span>`;
    if (id === 'per') return `<span data-hint="per">${yuan(t.per)}</span>`;
    const it = B.items.find(x => x.id === id);
    if (!it) return m;
    let unit = it.unit;
    if (it.kind === 'option') {
      const picked = it.items.find(o => o.value === st[it.id]) || it.items[0];
      if (picked.unit) unit = picked.unit;
    }
    const v = it.kind === 'fixed' ? it.amount : st[it.id];
    return `<span data-hint="${id}">${yuan(v)}${UNIT_SUFFIX[unit] || ''}</span>`;
  });
}

export function budgetCalc(B) {
  const st = budgetDefaults(B);
  const t = budgetTotals(B, st);
  const over = B.cap ? t.per - B.cap : 0;
  const capLine = B.cap
    ? `<p class="left${over > 0 ? ' over' : ''}" data-left>人均 ${B.cap} 上限 · ${over > 0 ? '超 ' + yuan(over) : '还剩 ' + yuan(-over)}</p>`
    : '';
  const controls = B.items.map(it => {
    if (it.kind === 'slider') {
      return `<div class="calc-slide">
    <div class="cs-head"><span class="lb">${it.label}<small>${it.sub}</small></span><output data-out="${it.id}">${yuan(st[it.id])}</output></div>
    <input type="range" data-range="${it.id}" min="${it.min}" max="${it.max}" step="${it.step}" value="${it.def}" aria-label="${it.aria}">
  </div>`;
    }
    if (it.kind === 'option') {
      return `<div class="calc-opts" data-group="${it.id}" role="group" aria-label="${it.label}">
    ${it.items.map(o => `<button type="button" class="opt" data-val="${o.value}" aria-pressed="${o.value === st[it.id]}">${o.label}</button>`).join('\n    ')}
  </div>`;
    }
    return '';
  }).filter(Boolean).join('\n  ');

  return `<div class="calc" id="budget">
  <script type="application/json" id="budgetCfg">${JSON.stringify(B).replace(/</g, '\\u003c')}</script>
  <div class="calc-row">
    <span class="lb">${B.pax.label}<small>${B.pax.sub}</small></span>
    <div class="stepper">
      <button type="button" data-step="-1" aria-label="减少一人">−</button>
      <output data-out="pax">${st.pax}</output>
      <button type="button" data-step="1" aria-label="增加一人">+</button>
    </div>
  </div>
  ${controls}
  <div class="total" aria-live="polite">
    <p class="cap">${B.totalCap}</p>
    <p class="num"><span>¥</span><b data-out="total">${t.total.toLocaleString('zh-CN')}</b></p>
    <p class="pp">人均 <b data-out="per">${yuan(t.per)}</b></p>
    ${capLine}
    <div class="lines">
      ${B.lines.map(l => `<div data-line="${l.sum.join('+')}"><span>${l.label}</span><b>${yuan(l.sum.reduce((n, id) => n + t.each[id], 0))}</b></div>`).join('\n      ')}
    </div>
  </div>
  <p class="hint">${budgetHint(B, st)}</p>
</div>`;
}

/* ---------------- 目录页 / 404：自洽单文件，不加载 app.js ---------------- */
function hubCard(g, href, attrs = '') {
  const { TRIP } = g;
  const art = TRIP.cover
    ? `<img src="${href}${TRIP.cover}" alt="" decoding="async">`
    : postcard(TRIP.glyph, 'hub-' + g.slug);
  const meta = [TRIP.dates, `${g.DAYS.length} 天`, g.SPOTS.length ? `${g.SPOTS.length} 个景点` : ''].filter(Boolean).join(' · ');
  return `<a class="hub-card" href="${href}"${attrs}>
  <span class="hub-art" aria-hidden="true">${art}</span>
  <span class="hub-body"><span class="hub-meta">${meta}</span><b>${TRIP.name}</b><p>${TRIP.summary}</p><span class="arw">›</span></span>
</a>`;
}

function shell({ title, desc, css, icon = '', body, script = '' }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#0d1f1a">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="${ICON}">
${icon ? `<link rel="apple-touch-icon" href="${icon}">\n` : ''}<style>${css}</style>
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
${body}
${script}
</body>
</html>`;
}

/* 纯 JS 同步 SHA-256：不依赖 crypto.subtle，老 WebKit 和 file:// 也能用；与 app.js 里的副本一致 */
const SHA256_SRC = `function rotr(x,n){return (x>>>n)|(x<<(32-n));}
function sha256(str){
  var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var s=unescape(encodeURIComponent(str)),bytes=[],i;
  for(i=0;i<s.length;i++)bytes.push(s.charCodeAt(i));
  var n=bytes.length*8;
  bytes.push(0x80);
  while(bytes.length%64!==56)bytes.push(0);
  var hi=Math.floor(n/0x100000000),lo=n>>>0;
  bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
  var w=new Array(64);
  for(var off=0;off<bytes.length;off+=64){
    for(i=0;i<16;i++)w[i]=(bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3];
    for(i=16;i<64;i++)w[i]=(w[i-16]+(rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3))+w[i-7]+(rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10)))|0;
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(i=0;i<64;i++){
      var t1=(h+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0;
      var t2=((rotr(a,2)^rotr(a,13)^rotr(a,22))+((a&b)^(a&c)^(b&c)))|0;
      h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
  }
  var out='';
  for(i=0;i<8;i++){var v=H[i]>>>0;out+=('00000000'+v.toString(16)).slice(-8);}
  return out;
}`;

export function hubPage(guides, css, hub = {}) {
  const cards = guides.map(g => hubCard(g, g.dir + '/')).join('\n  ');
  return shell({
    title: 'Next Stop · 攻略目录',
    desc: 'Next Stop 攻略目录。',
    css,
    icon: 'apple-touch-icon.png',
    body: `<header class="masthead">
  <div class="mast-art" aria-hidden="true">${MAST_ART}</div>
  <div class="mast-inner">
    <div class="mast-top"><span>NEXT STOP</span></div>
    <p class="mast-kicker">全部攻略</p>
    <h1>下一站</h1>
    <p class="mast-dates">${guides.length} 篇 · 一页一页查</p>
  </div>
</header>
<main id="main">
<div class="wrap home" id="hub"></div>
<noscript><p class="gate-note">需要开启 JavaScript 才能输入密码查看攻略。</p></noscript>
</main>
<footer class="foot"><div class="wrap">
  <h3>Next Stop</h3>
  <p>每篇攻略一个目录，离线可查。票价与开放状态以官方当天公告为准。</p>
  <div class="legal">旅行者整理的攻略合集，非官方站点。</div>
</div></footer>`,
    script: `<script>
(function () {
  var HASH = ${JSON.stringify(hub.hash || '')};
  var NUM = ${hub.numeric ? 'true' : 'false'};
  var CARDS = ${JSON.stringify(cards).replace(/</g, '\\u003c')};
  var KEY = 'nextstop.hub.unlock.v1';
  var hub = document.getElementById('hub');
  if (!hub) return;
${SHA256_SRC}
  function showCards() { hub.innerHTML = CARDS; }
  function showGate() {
    hub.innerHTML = '<div class="gate-card">' +
      '<h2>输入密码</h2>' +
      '<p class="pw-sub">查看全部攻略需要密码</p>' +
      '<form class="pw-form">' +
      '<input class="pw-input" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="密码" placeholder="密码">' +
      '<p class="pw-err" role="alert"></p>' +
      '<div class="pw-row"><button type="submit" class="pw-ok">确定</button></div>' +
      '</form></div>';
    var form = hub.querySelector('form');
    var input = hub.querySelector('.pw-input');
    var err = hub.querySelector('.pw-err');
    if (NUM) { input.setAttribute('inputmode', 'numeric'); input.setAttribute('pattern', '[0-9]*'); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sha256(input.value) === HASH) {
        try { localStorage.setItem(KEY, HASH); } catch (e) {}
        showCards();
      } else {
        err.textContent = '密码不对，再试一次';
        if (input.select) input.select();
      }
    });
    input.focus();
  }
  try {
    if (localStorage.getItem(KEY) === HASH) { showCards(); return; }
  } catch (e) {}
  showGate();
})();
</script>`
  });
}

export function notFoundPage(css) {
  return shell({
    title: '页面不存在｜Next Stop',
    desc: '这页不在了。',
    css,
    body: `<main id="main"><div class="wrap">
  <div class="page-head">
    <span class="eyebrow">404</span>
    <h1 class="page-title">这页不在了</h1>
    <p class="page-lead">链接可能改过或已删除。</p>
  </div>
</div></main>`
  });
}
