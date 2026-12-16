import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { page, crumbs, createRenderer, budgetCalc, hubPage, notFoundPage } from './render.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHARED = path.join(ROOT, 'src', 'shared');
const GUIDES = path.join(ROOT, 'src', 'guides');
const SHARED_FILES = ['app.css', 'app.js', 'apple-touch-icon.png'];
const STALE = /^(index|day-\d+|spots|spot-[a-z0-9-]+|backup|budget|checklist)\.html$/;
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

/* 目录页「全部攻略」密码：构建时只输出 SHA-256 哈希，明文不进产物 */
const HUB_PASSWORD = '959799';
const HUB_HASH = crypto.createHash('sha256').update(HUB_PASSWORD, 'utf8').digest('hex');
const HUB_NUM = /^\d+$/.test(HUB_PASSWORD);

/* 攻略发布目录名随机生成，映射写回 src/publish-dirs.json 保持稳定；slug 仍是源码目录名，localStorage 键和缓存名都用它 */
const PUBLISH_FILE = path.join(ROOT, 'src', 'publish-dirs.json');
const DIR_CHARS = 'abcdefghijkmnpqrstuvwxyz23456789';

function loadPublishDirs(slugs) {
  let map = {};
  try { map = JSON.parse(fs.readFileSync(PUBLISH_FILE, 'utf8')) || {}; } catch (e) { map = {}; }
  const used = {};
  for (const k of Object.keys(map)) {
    const v = map[k];
    if (typeof v !== 'string' || !/^[a-z0-9]{6,}$/.test(v) || used[v] || slugs.indexOf(v) > -1) delete map[k];
    else used[v] = 1;
  }
  let changed = false;
  for (const slug of slugs) {
    if (map[slug]) continue;
    let dir;
    do {
      const buf = crypto.randomBytes(8);
      dir = '';
      for (let i = 0; i < 8; i++) dir += DIR_CHARS[buf[i] % DIR_CHARS.length];
    } while (used[dir] || dir === slug || slugs.indexOf(dir) > -1 || fs.existsSync(path.join(ROOT, dir)));
    map[slug] = dir;
    used[dir] = 1;
    changed = true;
  }
  if (changed) {
    const sorted = {};
    Object.keys(map).sort().forEach(k => { sorted[k] = map[k]; });
    fs.writeFileSync(PUBLISH_FILE, JSON.stringify(sorted, null, 2) + '\n');
  }
  return map;
}

async function loadGuide(slug) {
  const dir = path.join(GUIDES, slug);
  const data = await import(pathToFileURL(path.join(dir, 'data.mjs')).href);
  if (!data.TRIP || data.TRIP.slug !== slug) throw new Error(`${slug}: data.mjs 的 TRIP.slug 必须等于目录名`);
  const optional = async (file, key) => {
    const f = path.join(dir, file);
    if (!fs.existsSync(f)) return null;
    return (await import(pathToFileURL(f).href))[key] || null;
  };
  return {
    slug,
    TRIP: data.TRIP,
    DAYS: data.DAYS || [],
    SPOTS: data.SPOTS || [],
    CHECKLIST: data.CHECKLIST || [],
    MAP: data.MAP || {},
    BUDGET: await optional('budget.mjs', 'BUDGET'),
    backupPage: await optional('backup.mjs', 'backupPage')
  };
}

function swSource(name, cache, core) {
  return `/* ${name} · 全量预缓存。缓存名由构建按内容哈希生成，改内容自动失效 */
const CACHE = '${cache}';
const CORE = ${JSON.stringify(core, null, 2)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    const network = fetch(req).catch(() => null);
    const timeout = new Promise((r) => setTimeout(r, 1500));
    e.respondWith(
      Promise.race([network, timeout])
        .then((res) => res || caches.match(req, { ignoreSearch: true }))
        .then((res) => res || caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
`;
}

/* 老访客手机里还装着作用域为站点根的旧 SW（缓存 lushan-v46 … lushan-v50）。
   根 sw.js 只做一次性清理：删旧缓存并注销自己；目录页和 404 不加载 app.js，不会再注册回来。 */
const CLEANUP_SW = `/* 一次性清理：注销站点根的旧 SW，删除手动版本号的旧缓存（*-v数字） */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => /-v\\d+$/.test(k)).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
`;

function buildGuide(g) {
  const { TRIP, DAYS, SPOTS, CHECKLIST, BUDGET } = g;
  const out = path.join(ROOT, g.dir);
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  for (const f of fs.readdirSync(out)) {
    if (STALE.test(f) || f === 'sw.js') fs.rmSync(path.join(out, f));
  }
  for (const f of SHARED_FILES) fs.copyFileSync(path.join(SHARED, f), path.join(out, 'assets', f));

  const R = createRenderer(g);
  const has = {
    backup: typeof g.backupPage === 'function',
    budget: !!BUDGET,
    checklist: CHECKLIST.length > 0,
    spots: SPOTS.length > 0
  };
  const tools = ['backup', 'budget', 'checklist', 'spots'].filter(k => has[k]);
  const back = { back: 'index.html', backLabel: '返回行程总览' };
  const written = [];
  const write = (file, html) => {
    fs.writeFileSync(path.join(out, file), html);
    written.push(file);
  };
  const pg = (o) => page({ ...o, hubHash: HUB_HASH, hubNumeric: HUB_NUM });
  const LINES = Array.isArray(TRIP.lines) && TRIP.lines.length > 1 ? TRIP.lines : null;
  const lineOf = (s) => LINES ? s.line : '';
  const lineLabel = (id) => (LINES && LINES.find(l => l.id === id) || {}).label || '';

  /* ---------------- 首页 ---------------- */
  const homeCards = LINES
    ? `${R.lineSeg(LINES)}
${LINES.map((l, i) => `<div class="line-panel" data-line-panel="${l.id}"${i === 0 ? '' : ' hidden'}>
  ${l.desc ? `<p class="line-desc">${l.desc}</p>` : ''}
  ${DAYS.map(d => R.dayCard(R.dayView(d, l.id))).join('\n  ')}
</div>`).join('\n')}`
    : DAYS.map(R.dayCard).join('\n  ');
  write('index.html', pg({
    guide: g.slug,
    title: `${TRIP.name}｜行程总览`,
    desc: TRIP.summary,
    body: `${R.masthead(tools)}
<div class="wrap home">
  ${homeCards}
</div>`,
    footer: R.foot()
  }));

  /* ---------------- 每天 ---------------- */
  DAYS.forEach(d => {
    const first = LINES ? d.routes[0] : d;
    const short = first.theme.split(' · ')[0];
    const body = LINES
      ? `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">第 ${d.n} 天 · ${d.date} ${d.week}</span>
  </div>
  ${R.lineDay(d, LINES)}
</div>`
      : `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">第 ${d.n} 天 · ${d.date} ${d.week}</span>
    <h1 class="page-title">${d.theme}</h1>
    <p class="page-lead">${d.lead}</p>
    <div class="chips">${d.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>
  </div>

  <div class="sec-head"><h2>${d.routes ? '选一条走' : '时间轴'}</h2></div>
  ${d.routes ? R.routes(d) : R.timeline(d)}

  <p class="note" style="margin-top:18px">${d.note}</p>

</div>`;
    const desc = (LINES ? d.routes.map(r => r.lead) : [first.lead]).join(' / ').replace(/<[^>]+>/g, '');

    write(`day-${d.n}.html`, pg({
      guide: g.slug,
      title: `第 ${d.n} 天 · ${d.date} ${short}｜${TRIP.name}`,
      desc,
      body,
      ...back,
      barTitle: LINES ? `第 ${d.n} 天 · ${d.date}` : `第 ${d.n} 天 · ${short}`
    }));
  });

  /* ---------------- 景点索引 ---------------- */
  if (has.spots) {
    const names = SPOTS.map(s => s.name.split(' · ')[0]).join('、');
    const spotGroups = (lineId) => DAYS.map(d => {
      const rows = SPOTS.filter(s => s.day === d.n && (!lineId || lineOf(s) === lineId));
      return rows.length ? `
  <div class="sub-h">第 ${d.n} 天 · ${d.date}</div>
  ${rows.map(R.spotRow).join('\n  ')}` : '';
    }).join('');
    const list = LINES
      ? `${R.lineSeg(LINES)}
${LINES.map((l, i) => `<div class="line-panel" data-line-panel="${l.id}"${i === 0 ? '' : ' hidden'}>
  ${l.desc ? `<p class="line-desc">${l.desc}</p>` : ''}${spotGroups(l.id)}
</div>`).join('\n')}`
      : spotGroups('');
    const body = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">景点 / SPOTS</span>
    <h1 class="page-title">${TRIP.spotsTitle || `这趟会去的 ${SPOTS.length} 个点`}</h1>
    <p class="page-lead">${TRIP.spotsLead}</p>
  </div>
  ${LINES ? '' : ''}${list}
  ${TRIP.spotsNote ? `<p class="note" style="margin-top:18px">${TRIP.spotsNote}</p>` : ''}
</div>`;

    write('spots.html', pg({
      guide: g.slug,
      title: `景点索引 · ${TRIP.name}`,
      desc: `这趟会去的 ${SPOTS.length} 个景点：${names}。`,
      body,
      ...back,
      barTitle: '景点索引'
    }));
  }

  /* ---------------- 景点详情 ---------------- */
  SPOTS.forEach(s => {
    const dayHref = `day-${s.day}.html${lineOf(s) ? '#' + lineOf(s) : ''}`;
    const body = `<div class="wrap">
  ${crumbs([{ label: '行程', href: 'index.html' }, { label: `第 ${s.day} 天`, href: dayHref }, { label: s.name }])}
  ${R.spotCover(s)}
  <div class="hero-line">
    <span class="eyebrow">第 ${s.day} 天${lineOf(s) ? ' · ' + lineLabel(lineOf(s)) : ''} · ${s.where}</span>
    <h1>${s.maps ? R.mlinkSegs(s.name, s.maps) : R.mlink(s.name, s.name.split(' · ')[0])}</h1>
    <p class="page-lead">${s.lead}</p>
    <div class="chips">${s.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
  </div>

  <dl class="meta-grid">
    <div><dt>建议用时</dt><dd>${s.time}</dd></div>
    <div><dt>体力</dt><dd>${s.effort}</dd></div>
    <div><dt>开放</dt><dd>${s.open}</dd></div>
    <div><dt>位置</dt><dd>${s.where}</dd></div>
  </dl>

  <div class="block"><h2>为什么去</h2>${s.why.map(p => `<p>${p}</p>`).join('')}</div>

  <div class="block"><h2>拍照取景点</h2>
    <div class="line-list">${s.shots.map(([n, t], i) => `<div class="line-row shot-row">
      <span class="shot" data-shot="${s.slug}-${i}">
        <span class="shot-art" aria-hidden="true">${R.shotThumb(s, i)}</span>
        <img class="shot-photo" src="assets/photos/shot-${s.slug}-${i}.jpg" alt="" loading="lazy" decoding="async">
      </span>
      <span class="shot-txt"><b>${n}</b><p class="small muted">${t}</p></span>
    </div>`).join('')}</div>
  </div>

  <div class="block"><h2>怎么到</h2>
    <ol class="steps">${s.how.map(p => `<li><p>${p}</p></li>`).join('')}</ol>
  </div>

  <div class="block"><h2 class="warn">冬季提醒</h2><p class="note">${s.winter}</p></div>

  <div class="block"><h2>关了去哪</h2>
    ${s.alt.map(a => `<div class="alt-row"><b>${R.linkify(a.name)}</b><span class="tag">替代</span><p>${a.text}</p></div>`).join('')}
  </div>

</div>`;

    write(`spot-${s.slug}.html`, pg({
      guide: g.slug,
      title: `${s.name} · 第 ${s.day} 天｜${TRIP.name}`,
      desc: s.lead,
      body,
      back: dayHref,
      backLabel: `返回第 ${s.day} 天`,
      barTitle: s.name
    }));
  });

  /* ---------------- 应急 ---------------- */
  if (has.backup) {
    const b = g.backupPage(R);
    write('backup.html', pg({ guide: g.slug, title: b.title, desc: b.desc, body: b.body, ...back, barTitle: b.barTitle }));
  }

  /* ---------------- 预算 ---------------- */
  if (has.budget) {
    const body = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">预算 / BUDGET</span>
    <h1 class="page-title">${BUDGET.title}</h1>
    <p class="page-lead">${BUDGET.lead}</p>
  </div>

  ${budgetCalc(BUDGET)}

</div>`;

    write('budget.html', pg({
      guide: g.slug,
      title: `预算 · ${BUDGET.title}｜${TRIP.name}`,
      desc: BUDGET.desc,
      body,
      ...back,
      barTitle: '预算'
    }));
  }

  /* ---------------- 清单 ---------------- */
  if (has.checklist) {
    const groups = CHECKLIST.map(x => x.title).join('、');
    const lead = `${CN[CHECKLIST.length] || CHECKLIST.length}组：${groups}。勾选状态只存在你的手机里。`;
    const body = `<div class="wrap">
  <div class="page-head">
    <span class="eyebrow">清单 / CHECKLIST</span>
    <h1 class="page-title">出发前要办的事</h1>
    <p class="page-lead">${lead}</p>
  </div>

  ${R.checklist()}
</div>`;

    write('checklist.html', pg({
      guide: g.slug,
      title: `清单 · 出发前要办的事｜${TRIP.name}`,
      desc: lead,
      body,
      ...back,
      barTitle: '清单'
    }));
  }

  /* ---------------- Service Worker ---------------- */
  const photos = [];
  SPOTS.forEach(s => {
    photos.push(`assets/photos/cover-${s.slug}.jpg`);
    s.shots.forEach((_, i) => photos.push(`assets/photos/shot-${s.slug}-${i}.jpg`));
  });
  photos.forEach(p => {
    if (!fs.existsSync(path.join(out, p))) throw new Error(`${g.slug}: 缺少照片 ${p}`);
  });
  const core = ['./', ...written.map(f => './' + f), ...SHARED_FILES.map(f => './assets/' + f), ...photos.map(p => './' + p)];
  const hash = crypto.createHash('sha1');
  core.forEach(p => {
    const rel = p === './' ? 'index.html' : p.slice(2);
    hash.update(rel);
    hash.update(fs.readFileSync(path.join(out, rel)));
  });
  fs.writeFileSync(path.join(out, 'sw.js'), swSource(TRIP.name, `${g.slug}-${hash.digest('hex').slice(0, 8)}`, core));

  return written.length + 1;
}

const slugs = fs.readdirSync(GUIDES, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('.'))
  .map(d => d.name);

const guides = [];
for (const slug of slugs) {
  const g = await loadGuide(slug);
  if (g.TRIP.draft) {
    console.log('跳过草稿', slug);
    continue;
  }
  guides.push(g);
}
guides.sort((a, b) => (b.TRIP.start || '').localeCompare(a.TRIP.start || ''));

const publishDirs = loadPublishDirs(guides.map(g => g.slug));
for (const g of guides) g.dir = publishDirs[g.slug];

/* 旧版直接用 slug 当发布目录；首次改用随机目录时整目录改名，照片等原有资源一起保留 */
for (const g of guides) {
  const oldDir = path.join(ROOT, g.slug);
  const out = path.join(ROOT, g.dir);
  if (g.dir === g.slug || !fs.existsSync(oldDir) || fs.existsSync(out)) continue;
  if (fs.existsSync(path.join(oldDir, 'sw.js')) && fs.existsSync(path.join(oldDir, 'index.html'))) {
    fs.renameSync(oldDir, out);
    console.log(`迁移旧目录 ${g.slug}/ → ${g.dir}/`);
  }
}

const built = [];
for (const g of guides) {
  const n = buildGuide(g);
  built.push(g.dir);
  console.log(`${g.slug} → ${g.dir}/: ${n} 个文件`);
}

const css = fs.readFileSync(path.join(SHARED, 'app.css'), 'utf8');
fs.writeFileSync(path.join(ROOT, 'index.html'), hubPage(guides, css, { hash: HUB_HASH, numeric: HUB_NUM }));
fs.writeFileSync(path.join(ROOT, '404.html'), notFoundPage(css));
fs.writeFileSync(path.join(ROOT, 'sw.js'), CLEANUP_SW);
fs.copyFileSync(path.join(SHARED, 'apple-touch-icon.png'), path.join(ROOT, 'apple-touch-icon.png'));

for (const d of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!d.isDirectory() || built.includes(d.name)) continue;
  if (fs.existsSync(path.join(ROOT, d.name, 'sw.js')) && fs.existsSync(path.join(ROOT, d.name, 'index.html'))) {
    console.warn(`提示：${d.name}/ 不是任何攻略的发布目录（可能改过目录名或攻略已删除），确认后手动删除`);
  }
}

console.log('built', built.length, '篇攻略');
