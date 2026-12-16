/* 攻略 slug 来自 <html data-guide>；localStorage 键按 slug 隔离，同源下多篇攻略互不覆盖 */
var GUIDE = document.documentElement.getAttribute('data-guide');

(function () {
  'use strict';

  /* 行前清单：localStorage 持久化 */
  var KEY = GUIDE + '.trip.checklist.v1';
  var boxes = Array.prototype.slice.call(document.querySelectorAll('[data-ck]'));
  if (boxes.length) {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
    var count = document.getElementById('ckCount');
    var bar = document.getElementById('ckBar');
    var total = boxes.length;
    var groups = Array.prototype.slice.call(document.querySelectorAll('.check-group'));

    function update() {
      var done = boxes.filter(function (b) { return b.checked; }).length;
      if (count) count.textContent = done + ' / ' + total;
      if (bar) bar.style.width = (done / total * 100) + '%';
      groups.forEach(function (g) {
        var all = g.querySelectorAll('[data-ck]');
        var n = 0;
        for (var i = 0; i < all.length; i++) if (all[i].checked) n++;
        var out = g.querySelector('.check-sub span');
        if (out) out.textContent = n + ' / ' + all.length;
      });
    }

    boxes.forEach(function (b) {
      if (saved[b.dataset.ck]) b.checked = true;
      b.addEventListener('change', function () {
        if (b.checked) { saved[b.dataset.ck] = 1; } else { delete saved[b.dataset.ck]; }
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
        update();
      });
    });

    var reset = document.getElementById('ckReset');
    if (reset) {
      reset.addEventListener('click', function () {
        saved = {};
        boxes.forEach(function (b) { b.checked = false; });
        try { localStorage.removeItem(KEY); } catch (e) {}
        update();
      });
    }
    update();
  }

  /* 离线缓存：只在 https 或 localhost 注册 */
  var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();

/* 1/2 路线切换 */
(function () {
  var seg = document.querySelector('.seg[role="tablist"]');
  if (!seg) return;
  var tabs = Array.prototype.slice.call(seg.querySelectorAll('[role="tab"]'));
  function pick(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.id.replace(/^rt-/, ''));
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { pick(tab); });
    tab.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      pick(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  var id = (location.hash || '').replace('#', '');
  var hit = tabs.filter(function (t) { return t.id === 'rt-' + id; })[0];
  if (hit) pick(hit);
})();

/* 整条线路切换：整篇多天一起换，hash > 本机记住 > 第一条；按钮用 aria-pressed，不走上面的 tab 脚本 */
(function () {
  var seg = document.querySelector('[data-line-seg]');
  if (!seg) return;
  var btns = Array.prototype.slice.call(seg.querySelectorAll('button[data-line]'));
  if (!btns.length) return;
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-line-panel]'));
  var ids = btns.map(function (b) { return b.getAttribute('data-line'); });
  var KEY = GUIDE + '.trip.line.v1';
  function show(id, store) {
    if (ids.indexOf(id) < 0) id = ids[0];
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-line') === id ? 'true' : 'false');
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute('data-line-panel') !== id;
    });
    if (store) {
      try { localStorage.setItem(KEY, id); } catch (e) {}
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    }
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-line'), true); });
  });
  var hash = (location.hash || '').replace('#', '');
  var saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (e) { saved = ''; }
  show(ids.indexOf(hash) > -1 ? hash : ids.indexOf(saved) > -1 ? saved : ids[0], false);
})();

/* 地图选择弹层 */
(function () {
  var sheet = null, mask = null, lastFocus = null;
  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isWeChat = /MicroMessenger/i.test(ua);
  /* 荣耀/华为等国产浏览器 UA 有的不带 Android，补平台和触屏判断 */
  var isAndroid = /Android|HarmonyOS|OpenHarmony|HONOR|HonorBrowser|HuaweiBrowser/i.test(ua)
    || (navigator.userAgentData && /Android/i.test(navigator.userAgentData.platform || ''))
    || (!isIOS && 'ontouchstart' in window && /Linux/i.test(navigator.platform || ''));
  function urlAmap(q, city) {
    return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(q) + '&city=' + encodeURIComponent(city || '九江') + '&callnative=1';
  }
  function urlApple(q) {
    return 'https://maps.apple.com/?q=' + encodeURIComponent(q);
  }
  function build() {
    mask = document.createElement('div');
    mask.className = 'map-mask';
    sheet = document.createElement('div');
    sheet.className = 'map-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '选择地图');
    sheet.innerHTML = '<h3 id="mapTitle">地点</h3><p class="ms-sub">选择地图打开</p>' +
      '<a class="map-opt" data-p="amap" target="_blank" rel="noopener">高德地图<span>推荐</span></a>' +
      '<a class="map-opt" data-p="baidu" target="_blank" rel="noopener">百度地图<span>网页版</span></a>' +
      '<a class="map-opt" data-p="apple" target="_blank" rel="noopener">Apple 地图<span>iOS 原生</span></a>' +
      '<button type="button" class="map-cancel">取消</button>' +
      '<p class="map-hint">微信里打不开，点右上角用浏览器打开</p>';
    document.body.appendChild(mask);
    document.body.appendChild(sheet);
    sheet.querySelector('.map-cancel').addEventListener('click', close);
    mask.addEventListener('click', close);
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('.map-opt')) setTimeout(close, 120);
    });
  }
  function close() {
    if (!sheet) return;
    sheet.classList.remove('on');
    mask.classList.remove('on');
    document.body.style.overflow = '';
    setTimeout(function () {
      sheet.hidden = true;
      mask.hidden = true;
    }, 240);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function open(name, q, city) {
    if (!sheet) build();
    lastFocus = document.activeElement;
    sheet.hidden = false;
    mask.hidden = false;
    sheet.querySelector('#mapTitle').textContent = name;
    sheet.querySelector('[data-p="amap"]').href = urlAmap(q, city);
    sheet.querySelector('[data-p="baidu"]').href = 'https://map.baidu.com/search/' + encodeURIComponent(q);
    sheet.querySelector('[data-p="apple"]').href = urlApple(q);
    document.body.style.overflow = 'hidden';
    void sheet.offsetHeight;
    sheet.classList.add('on');
    mask.classList.add('on');
    sheet.querySelector('.map-opt').focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && !sheet.hidden) close();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-map]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var q = a.getAttribute('data-q');
    if (!isWeChat && isIOS) {
      location.href = urlApple(q);
      return;
    }
    if (!isWeChat && isAndroid) {
      location.href = urlAmap(q, a.getAttribute('data-city'));
      return;
    }
    open(a.getAttribute('data-name') || q, q, a.getAttribute('data-city'));
  });
})();

/* 「全部攻略」密码门：本机解锁过直接跳；没解锁弹密码框，目录页自己也校验同一哈希 */
(function () {
  var link = document.querySelector('.mast-home');
  var HASH = document.documentElement.getAttribute('data-hub-hash');
  if (!link || !HASH) return;
  var KEY = 'nextstop.hub.unlock.v1';
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  function sha256(str) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var s = unescape(encodeURIComponent(str)), bytes = [], i;
    for (i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
    var n = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var hi = Math.floor(n / 0x100000000), lo = n >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var w = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      for (i = 16; i < 64; i++) w[i] = (w[i - 16] + (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        var t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) { var v = H[i] >>> 0; out += ('00000000' + v.toString(16)).slice(-8); }
    return out;
  }
  function unlocked() {
    try { return localStorage.getItem(KEY) === HASH; } catch (e) { return false; }
  }
  var mask = null, sheet = null, input = null, errEl = null, lastFocus = null;
  function build() {
    mask = document.createElement('div');
    mask.className = 'pw-mask';
    sheet = document.createElement('div');
    sheet.className = 'pw-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', '输入密码');
    sheet.innerHTML = '<form class="pw-form">' +
      '<h3>输入密码</h3>' +
      '<p class="pw-sub">查看全部攻略需要密码</p>' +
      '<input class="pw-input" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="密码" placeholder="密码">' +
      '<p class="pw-err" role="alert"></p>' +
      '<div class="pw-row"><button type="button" class="pw-cancel">取消</button><button type="submit" class="pw-ok">确定</button></div>' +
      '</form>';
    document.body.appendChild(mask);
    document.body.appendChild(sheet);
    input = sheet.querySelector('.pw-input');
    errEl = sheet.querySelector('.pw-err');
    if (document.documentElement.getAttribute('data-hub-num') === '1') {
      input.setAttribute('inputmode', 'numeric');
      input.setAttribute('pattern', '[0-9]*');
    }
    sheet.querySelector('.pw-cancel').addEventListener('click', close);
    mask.addEventListener('click', close);
    sheet.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (sha256(input.value) === HASH) {
        try { localStorage.setItem(KEY, HASH); } catch (err) {}
        location.href = link.getAttribute('href');
        return;
      }
      errEl.textContent = '密码不对，再试一次';
      if (input.select) input.select();
    });
  }
  function close() {
    if (!sheet) return;
    sheet.classList.remove('on');
    mask.classList.remove('on');
    document.body.style.overflow = '';
    setTimeout(function () {
      sheet.hidden = true;
      mask.hidden = true;
    }, 240);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function open() {
    if (!sheet) build();
    lastFocus = document.activeElement;
    errEl.textContent = '';
    input.value = '';
    sheet.hidden = false;
    mask.hidden = false;
    document.body.style.overflow = 'hidden';
    void sheet.offsetHeight;
    sheet.classList.add('on');
    mask.classList.add('on');
    input.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && !sheet.hidden) close();
  });
  link.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (unlocked()) return;
    e.preventDefault();
    open();
  });
})();

/* 预算计算：单价、范围、选项都来自页面内嵌的 #budgetCfg（构建时由 budget.mjs 渲染） */
(function () {
  var calc = document.getElementById('budget');
  var cfgEl = document.getElementById('budgetCfg');
  if (!calc || !cfgEl) return;
  var B;
  try { B = JSON.parse(cfgEl.textContent); } catch (e) { return; }
  var KEY = GUIDE + '.trip.budget.v1';
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  function val(v, min, max, fallback) {
    v = Number(v);
    return isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
  }
  var fmt = function (n) { return '¥' + n.toLocaleString('zh-CN'); };
  var slice = function (sel) { return Array.prototype.slice.call(calc.querySelectorAll(sel)); };

  var state = { pax: val(saved.pax, B.pax.min, B.pax.max, B.pax.def) };
  var controls = B.items.map(function (it) {
    if (it.kind === 'slider') {
      var range = calc.querySelector('[data-range="' + it.id + '"]');
      state[it.id] = val(saved[it.id], it.min, it.max, it.def);
      range.value = state[it.id];
      return { it: it, range: range, out: calc.querySelector('[data-out="' + it.id + '"]') };
    }
    if (it.kind === 'option') {
      var opts = slice('[data-group="' + it.id + '"] .opt');
      var allowed = it.items.map(function (o) { return o.value; });
      var v = Number(saved[it.id]);
      state[it.id] = allowed.indexOf(v) > -1 ? v : (it.items.filter(function (o) { return o.def; })[0] || it.items[0]).value;
      return { it: it, opts: opts };
    }
    return { it: it };
  });

  var paxOut = calc.querySelector('[data-out="pax"]');
  var totalOut = calc.querySelector('[data-out="total"]');
  var perOut = calc.querySelector('[data-out="per"]');
  var leftEl = calc.querySelector('[data-left]');
  var lines = slice('[data-line]').map(function (el) {
    return { ids: el.getAttribute('data-line').split('+'), out: el.querySelector('b') };
  });
  var hintTokens = slice('[data-hint]').map(function (el) {
    return { id: el.getAttribute('data-hint'), out: el };
  });
  var suffix = { pax: '/人', car: '/车', 'room-night': '/间·晚', 'pax-day': '/人·天' };
  var steps = slice('[data-step]');

  function mult(unit) {
    if (unit === 'pax') return state.pax;
    if (unit === 'room-night') return Math.ceil(state.pax / B.roomPax) * B.nights;
    if (unit === 'pax-day') return state.pax * B.days;
    return 1;
  }

  /* 选项可以各自带 unit：自驾按车、高铁按人 */
  function unitOf(it) {
    if (it.kind !== 'option') return it.unit;
    var picked = it.items.filter(function (o) { return o.value === state[it.id]; })[0];
    return (picked && picked.unit) || it.unit;
  }

  function render() {
    var each = {}, total = 0;
    B.items.forEach(function (it) {
      each[it.id] = (it.kind === 'fixed' ? it.amount : state[it.id]) * mult(unitOf(it));
      total += each[it.id];
    });
    paxOut.textContent = state.pax;
    controls.forEach(function (c) {
      if (c.range) c.out.textContent = fmt(state[c.it.id]);
      if (c.opts) c.opts.forEach(function (o) { o.setAttribute('aria-pressed', Number(o.dataset.val) === state[c.it.id] ? 'true' : 'false'); });
    });
    lines.forEach(function (l) {
      l.out.textContent = fmt(l.ids.reduce(function (n, id) { return n + each[id]; }, 0));
    });
    hintTokens.forEach(function (h) {
      if (h.id === 'pax') { h.out.textContent = state.pax; return; }
      if (h.id === 'total') { h.out.textContent = fmt(total); return; }
      if (h.id === 'per') { h.out.textContent = fmt(Math.round(total / state.pax)); return; }
      var it = B.items.filter(function (x) { return x.id === h.id; })[0];
      if (!it) return;
      var v = it.kind === 'fixed' ? it.amount : state[it.id];
      h.out.textContent = fmt(v) + (suffix[unitOf(it)] || '');
    });
    totalOut.textContent = total.toLocaleString('zh-CN');
    var per = Math.round(total / state.pax);
    perOut.textContent = fmt(per);
    if (leftEl) {
      var over = per - B.cap;
      leftEl.textContent = '人均 ' + B.cap + ' 上限 · ' + (over > 0 ? '超 ' + fmt(over) : '还剩 ' + fmt(-over));
      leftEl.classList.toggle('over', over > 0);
    }
    steps.forEach(function (b) {
      b.disabled = (b.dataset.step === '-1' && state.pax <= B.pax.min) || (b.dataset.step === '1' && state.pax >= B.pax.max);
    });
    var store = { pax: state.pax };
    B.items.forEach(function (it) { if (it.kind !== 'fixed') store[it.id] = state[it.id]; });
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  steps.forEach(function (b) {
    b.addEventListener('click', function () {
      state.pax = Math.min(B.pax.max, Math.max(B.pax.min, state.pax + Number(b.dataset.step)));
      render();
    });
  });
  controls.forEach(function (c) {
    if (c.range) c.range.addEventListener('input', function () { state[c.it.id] = Number(c.range.value); render(); });
    if (c.opts) c.opts.forEach(function (o) {
      o.addEventListener('click', function () { state[c.it.id] = Number(o.dataset.val); render(); });
    });
  });
  render();
})();

/* 时间轴手风琴：默认只展开离当前时间最近的一个节点 */
(function () {
  var lists = Array.prototype.slice.call(document.querySelectorAll('.tl[data-date]'));
  if (!lists.length) return;

  function parse(dateStr, timeStr) {
    var d = dateStr.split('-'), t = timeStr.split(':');
    return new Date(+d[0], +d[1] - 1, +d[2], parseInt(t[0], 10), parseInt(t[1], 10), 0).getTime();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var models = lists.map(function (tl) {
    tl.classList.add('snap');
    var date = tl.getAttribute('data-date');
    var rows = Array.prototype.slice.call(tl.querySelectorAll('li[data-time]')).map(function (el) {
      return { el: el, t: parse(el.getAttribute('data-date') || date, el.getAttribute('data-time')), btn: el.querySelector('.tl-fold') };
    });
    var nowLi = document.createElement('li');
    nowLi.className = 'tl-now';
    nowLi.setAttribute('aria-hidden', 'true');
    rows.forEach(function (r) { r.btn.hidden = false; });
    return { tl: tl, alt: !!tl.closest('.routes'), date: date, rows: rows, nowLi: nowLi, pick: null };
  });

  function nearest(m, t) {
    var best = -1, bestD = Infinity;
    m.rows.forEach(function (r, i) {
      var d = Math.abs(r.t - t);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  }

  /* 「现在」分隔线：行程当天只显示时间，其他日子补日期 */
  function nowLabel(now, date) {
    var sameDay = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) === date;
    return sameDay
      ? '现在 · ' + pad(now.getHours()) + ':' + pad(now.getMinutes())
      : '现在 · ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
  }

  function render(m, now) {
    var t = now.getTime();
    var open = m.pick === null ? nearest(m, t) : m.pick;
    m.rows.forEach(function (r, i) {
      var on = i === open;
      r.el.classList.toggle('collapsed', !on);
      r.btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });

    if (!m.alt) return;
    m.nowLi.textContent = nowLabel(now, m.date);
    var idx = 0;
    while (idx < m.rows.length && m.rows[idx].t <= t) idx++;
    var anchor = m.rows[idx] ? m.rows[idx].el : null;
    if (anchor) m.tl.insertBefore(m.nowLi, anchor);
    else m.tl.appendChild(m.nowLi);
  }

  /* 同一页的顺序时间轴（如交通页去程/返程）共用一条「现在」分隔线 */
  var flow = models.filter(function (m) { return !m.alt; });
  function flowDivider(now) {
    if (!flow.length) return;
    var t = now.getTime();
    var host = null, anchor = null;
    for (var i = 0; i < flow.length; i++) {
      var m = flow[i], idx = 0;
      while (idx < m.rows.length && m.rows[idx].t <= t) idx++;
      if (idx < m.rows.length) { host = m; anchor = m.rows[idx].el; break; }
      if (i === flow.length - 1) { host = m; anchor = null; }
    }
    if (!host) return;
    flow.forEach(function (m) {
      if (m !== host && m.nowLi.parentNode) m.nowLi.parentNode.removeChild(m.nowLi);
    });
    host.nowLi.textContent = nowLabel(now, host.date);
    if (anchor) host.tl.insertBefore(host.nowLi, anchor);
    else host.tl.appendChild(host.nowLi);
  }

  models.forEach(function (m) {
    m.tl.addEventListener('click', function (e) {
      var li = e.target.closest ? e.target.closest('li[data-time]') : null;
      if (!li || !m.tl.contains(li)) return;
      if (e.target.closest('a')) return;
      var idx = -1;
      for (var i = 0; i < m.rows.length; i++) if (m.rows[i].el === li) idx = i;
      if (idx < 0) return;
      var isOpen = !li.classList.contains('collapsed');
      /* 展开态只有头部或按钮可收起，点正文不误触 */
      if (isOpen && !e.target.closest('.tl-head') && !e.target.closest('.tl-fold')) return;
      m.pick = isOpen ? -1 : idx;
      render(m, new Date());
    });
  });

  function tick() {
    var now = new Date();
    models.forEach(function (m) { render(m, now); });
    flowDivider(now);
  }
  tick();
  /* 首屏折叠不做动画：强制回流后再打开过渡 */
  lists.forEach(function (tl) { void tl.offsetHeight; });
  lists.forEach(function (tl) { tl.classList.remove('snap'); });
  setInterval(tick, 60000);
})();

/* 封面：首页和景点详情，点封面从相册选图，图片只存在本机 */
(function () {
  function encode(img, maxW, maxH, quality) {
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var scale = Math.min(1, maxW / iw, maxH / ih);
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(iw * scale));
    c.height = Math.max(1, Math.round(ih * scale));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  }
  function save(key, src) {
    try { localStorage.setItem(key, src); return true; } catch (e) { return false; }
  }
  function setup(opt) {
    var host = opt.host, img = opt.img, key = opt.key, custom = false;
    var defaultSrc = img.getAttribute('src') || '';
    var upLabel = opt.label || '换封面';
    var resetLabel = opt.resetLabel || '恢复默认';
    var upAria = opt.aria || '从相册换封面';
    var resetAria = opt.resetAria || '恢复默认封面';

    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.className = 'sr';
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    host.appendChild(input);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = opt.btnClass;
    btn.textContent = upLabel;
    btn.setAttribute('aria-label', upAria);
    opt.btnHost.appendChild(btn);

    function setCustom(src) {
      img.src = src;
      img.hidden = false;
      host.classList.add('has-cover');
      custom = true;
      btn.textContent = resetLabel;
      btn.setAttribute('aria-label', resetAria);
    }
    function clearCustom() {
      if (defaultSrc) {
        img.src = defaultSrc;
        img.hidden = false;
      } else {
        img.hidden = true;
        img.removeAttribute('src');
      }
      host.classList.remove('has-cover');
      custom = false;
      btn.textContent = upLabel;
      btn.setAttribute('aria-label', upAria);
      try { localStorage.removeItem(key); } catch (e) {}
    }
    function handle(file) {
      if (!file || (file.type && file.type.indexOf('image/') !== 0)) return;
      var url;
      try { url = URL.createObjectURL(file); } catch (e) { return; }
      var im = new Image();
      im.onload = function () {
        var src = encode(im, opt.maxW, opt.maxH, 0.8);
        if (src.length > 1600000) src = encode(im, Math.round(opt.maxW * .75), Math.round(opt.maxH * .75), 0.72);
        /* 存不下就换更小一档；仍失败也先显示，本机额度恢复后再存 */
        if (!save(key, src)) {
          src = encode(im, Math.round(opt.maxW * .6), Math.round(opt.maxH * .6), 0.68);
          save(key, src);
        }
        URL.revokeObjectURL(url);
        setCustom(src);
      };
      im.onerror = function () { URL.revokeObjectURL(url); };
      im.src = url;
    }

    input.addEventListener('change', function () {
      handle(input.files && input.files[0]);
      input.value = '';
    });
    btn.addEventListener('click', function () {
      if (custom) clearCustom(); else input.click();
    });
    /* 整块封面都可点：链接、按钮等交互元素除外 */
    host.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,label,select,textarea')) return;
      input.click();
    });

    var saved = '';
    try { saved = localStorage.getItem(key) || ''; } catch (e) {}
    if (saved.indexOf('data:image/') === 0) setCustom(saved);
  }

  var mast = document.querySelector('.masthead');
  var mastImg = document.getElementById('coverPhoto');
  if (mast && mastImg) {
    setup({
      host: mast, img: mastImg, btnHost: mast.querySelector('.mast-actions'), btnClass: 'mast-cover',
      key: GUIDE + '.trip.cover.v1', maxW: 1280, maxH: 1600
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.cover[data-cover]'), function (c) {
    var im = c.querySelector('.cover-photo');
    if (!im) return;
    setup({
      host: c, img: im, btnHost: c, btnClass: 'cover-btn',
      key: GUIDE + '.trip.spotcover.v1.' + c.getAttribute('data-cover'), maxW: 1280, maxH: 900
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.shot[data-shot]'), function (sh) {
    var im = sh.querySelector('.shot-photo');
    if (!im) return;
    setup({
      host: sh, img: im, btnHost: sh, btnClass: 'shot-btn',
      key: GUIDE + '.trip.shot.v1.' + sh.getAttribute('data-shot'), maxW: 640, maxH: 640,
      label: '换图', resetLabel: '恢复', aria: '从相册换这张图', resetAria: '恢复默认图'
    });
  });
})();
