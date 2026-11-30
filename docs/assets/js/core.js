/* UK City Experience — clickable prototype (front-end only, demo data). */
(function () {
  const UKX = (window.UKX = { views: {}, actions: {}, forms: {}, ui: {} });
  const KEY = 'ukx-demo-v1';

  const defaults = () => ({
    lang: 'zh', city: 'london', user: null, favs: [], regs: {}, cart: [], orders: [],
    coupons: [], stamps: [], packs: {}, push: false, consent: null, leads: [], log: [],
    flags: { shop: true, offline: false }, installDismissed: false, installed: false
  });

  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { S = defaults(); }
  S.flags = Object.assign(defaults().flags, S.flags);
  UKX.S = S;
  UKX.save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  UKX.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.hash = '#/zh/'; location.reload(); };

  /* ---------- i18n ---------- */
  const T = (zh, en) => (S.lang === 'zh' ? zh : en);
  const C = (o) => (o == null ? '' : typeof o === 'string' ? o : o[S.lang] || o.en || o.zh || '');
  const missing = (o) => o && typeof o === 'object' && !o[S.lang];
  const missTag = (o) => missing(o)
    ? `<span class="chip warn sm">${T('暂无中文翻译 · 显示英文原文', 'Not yet translated · showing Chinese')}</span>` : '';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Object.assign(UKX, { T, C, missing, missTag, esc });

  /* ---------- formatting: Europe/London + GBP ---------- */
  const loc = () => (S.lang === 'zh' ? 'zh-CN' : 'en-GB');
  UKX.gbp = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
  UKX.fmtDate = (iso, o) => new Intl.DateTimeFormat(loc(), Object.assign({ timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, o)).format(new Date(iso));
  UKX.fmtTime = (iso) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  UKX.fmtDT = (iso) => UKX.fmtDate(iso, { weekday: undefined, year: undefined }) + ' ' + UKX.fmtTime(iso);

  /* ---------- icons ---------- */
  const IC = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
    compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
    bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z',
    share: 'M12 3v12M8 7l4-4 4 4M5 12v8h14v-8',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
    pin: 'M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    ticket: 'M4 8a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 000-4zM14 7v2M14 11v2M14 15v2',
    qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18v2h2M18 18h2v2',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
    back: 'M15 5l-7 7 7 7', chev: 'M9 5l7 7-7 7', down: 'M6 9l6 6 6-6',
    x: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10',
    bell: 'M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0',
    download: 'M12 4v11M8 11l4 4 4-4M5 20h14',
    wifioff: 'M3 3l18 18M5 12a10 10 0 014-2.5M19 12a10 10 0 00-5-2.8M8.5 15.5a5 5 0 017 0M12 19h.01',
    globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
    rain: 'M7 15a4 4 0 01.5-8 5 5 0 019.5 1.5A3.5 3.5 0 0117 15zM8 18v2M12 18v3M16 18v2',
    cloud: 'M7 18a4 4 0 01.5-8 5 5 0 019.5 1.5A3.5 3.5 0 0117 18z',
    train: 'M7 4h10a2 2 0 012 2v9a3 3 0 01-3 3H8a3 3 0 01-3-3V6a2 2 0 012-2zM5 11h14M8 21l2-3M16 21l-2-3M9 14.5h.01M15 14.5h.01',
    gift: 'M4 10h16v4H4zM5 14v7h14v-7M12 10v11M12 10S9 4 7 6s5 4 5 4zM12 10s3-6 5-4-5 4-5 4z',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    trophy: 'M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 14v4M8 21h8M9 18h6',
    building: 'M4 21V8l8-5 8 5v13M3 21h18M9 21v-5h6v5M8 11h.01M12 11h.01M16 11h.01',
    sliders: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
    info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5h.01',
    alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    refresh: 'M20 11A8 8 0 006 6.5L4 8M4 4v4h4M4 13a8 8 0 0014 4.5l2-1.5M20 20v-4h-4',
    scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16',
    coupon: 'M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4zM9.5 9.5h.01M14.5 14.5h.01M15 9l-6 6',
    play: 'M7 4l13 8-13 8z', pause: 'M7 4v16M17 4v16',
    headphones: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H5a1 1 0 01-1-1zM20 14h-3v6h2a1 1 0 001-1z',
    list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',
    chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8',
    flag: 'M5 21V4M5 4h13l-3 4 3 4H5',
    lock: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3',
    edit: 'M4 20h4l11-11-4-4L4 16zM13 7l4 4',
    logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9'
  };
  UKX.icon = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || IC.info}"/></svg>`;

  /* ---------- pseudo QR (visual only) ---------- */
  UKX.qr = (seed) => {
    const n = 25; let hsh = 2166136261;
    for (const ch of String(seed)) { hsh ^= ch.charCodeAt(0); hsh = Math.imul(hsh, 16777619); }
    const rnd = () => { hsh ^= hsh << 13; hsh ^= hsh >>> 17; hsh ^= hsh << 5; return (hsh >>> 0) / 4294967296; };
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const r = rnd();
      if (finder(x, y)) continue;
      const quiet = (x === 7 && (y < 8 || y >= n - 8)) || (y === 7 && (x < 8 || x >= n - 8)) || (x === n - 8 && y < 8) || (y === n - 8 && x < 8);
      if (!quiet && r > 0.52) d += `M${x} ${y}h1v1h-1z`;
    }
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#13233f"><path d="${d}"/>${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</g></svg>`;
  };

  /* ---------- routing ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  UKX.$ = $;
  UKX.L = (p) => `#/${S.lang}${p}`;
  UKX.go = (p) => { location.hash = UKX.L(p); };
  let navDepth = 0, lastKey = null, timers = [];
  UKX.later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(() => clearTimeout(id)); return id; };
  UKX.every = (fn, ms) => { const id = setInterval(fn, ms); timers.push(() => clearInterval(id)); return id; };

  function parse() {
    let hsh = location.hash.replace(/^#\/?/, '');
    let q = {};
    const qi = hsh.indexOf('?');
    if (qi >= 0) { new URLSearchParams(hsh.slice(qi + 1)).forEach((v, k) => (q[k] = v)); hsh = hsh.slice(0, qi); }
    const parts = hsh.split('/').filter(Boolean).map(decodeURIComponent);
    let lang = null;
    if (parts[0] === 'zh' || parts[0] === 'en') lang = parts.shift();
    return { lang, name: parts[0] || 'home', args: parts.slice(1), q, key: parts.join('/'), full: parts.join('/') + '?' + new URLSearchParams(q) };
  }
  UKX.route = parse;

  UKX.render = (keepScroll) => {
    const r = parse();
    if (!r.lang) { location.replace(`#/${S.lang}/${r.key}`); return; }
    if (r.lang !== S.lang) { S.lang = r.lang; UKX.save(); }
    document.documentElement.lang = S.lang === 'zh' ? 'zh-Hans' : 'en-GB';
    timers.forEach((f) => f()); timers = [];
    if (r.full !== lastKey) UKX.ui = {};
    const fn = UKX.views[r.name] || UKX.views.notfound;
    const out = fn.apply(null, [r.args, r.q]) || {};
    const view = $('#view');
    const top = view.scrollTop;
    view.innerHTML = out.html || '';
    view.className = 'view' + (r.full !== lastKey ? ' enter' : '') + (out.cls ? ' ' + out.cls : '');
    $('#foot').innerHTML = out.foot || '';
    $('#foot').hidden = !out.foot;
    UKX.tabbar(out.tab);
    view.scrollTop = keepScroll && r.full === lastKey ? top : 0;
    lastKey = r.full;
    if (out.after) out.after(view);
    UKX.chrome && UKX.chrome();
  };
  UKX.rerender = () => UKX.render(true);

  UKX.tabbar = (active) => {
    const el = $('#tabbar');
    if (!active) { el.hidden = true; return; }
    const tabs = [['home', '/', 'home', T('首页', 'Home')], ['explore', '/explore', 'compass', T('探索', 'Explore')], ['events', '/events', 'calendar', T('活动', 'Events')]];
    if (S.flags.shop) tabs.push(['shop', '/shop', 'bag', T('商城', 'Shop')]);
    tabs.push(['me', '/me', 'user', T('我的', 'My')]);
    el.hidden = false;
    el.innerHTML = tabs.map(([k, p, i, l]) => `<a href="${UKX.L(p)}" class="${k === active ? 'on' : ''}" ${k === active ? 'aria-current="page"' : ''}>${UKX.icon(i)}<span>${l}</span></a>`).join('');
  };

  /* ---------- shared UI helpers ---------- */
  UKX.nav = (title, o) => {
    o = o || {};
    return `<header class="nav ${o.dark ? 'dark' : ''}">
      <button class="iconbtn" data-act="back" data-arg="${o.back || '/'}" aria-label="${T('返回', 'Back')}">${UKX.icon('back')}</button>
      <h1>${title}</h1><div class="nav-r">${o.right || ''}</div></header>`;
  };
  UKX.ptag = (p) => `<span class="ptag ${p.toLowerCase()}">${p}</span>`;
  UKX.empty = (icon, title, sub, cta) => `<div class="empty">${UKX.icon(icon)}<h3>${title}</h3><p>${sub || ''}</p>${cta || ''}</div>`;

  UKX.toast = (msg, kind) => {
    const root = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.setAttribute('role', 'status');
    el.innerHTML = msg;
    root.appendChild(el);
    setTimeout(() => el.classList.add('out'), 2600);
    setTimeout(() => el.remove(), 3000);
  };

  UKX.sheet = (html, o) => {
    o = o || {};
    $('#sheet').innerHTML = `<div class="backdrop" data-act="${o.sticky ? '' : 'closeSheet'}"></div>
      <div class="${o.dialog ? 'dialog' : 'sheet-body'}" role="dialog" aria-modal="true">${o.dialog ? '' : '<div class="grabber"></div>'}${html}</div>`;
    $('#sheet').hidden = false;
  };
  UKX.closeSheet = () => { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; };
  UKX.actions.closeSheet = UKX.closeSheet;

  /* Simulated OS permission prompt: only requested at the moment of use. */
  UKX.askPerm = (kind, onAllow, onDeny) => {
    const txt = {
      camera: [T('想要使用您的相机', 'Would Like to Access the Camera'), T('仅用于扫描二维码或拍照识别，不会保存画面。', 'Used only to scan QR codes or take a photo. Nothing is stored.')],
      location: [T('想要使用您的位置', 'Would Like to Use Your Location'), T('仅在打卡时辅助确认，不会持续采集位置。', 'Used once to assist check-in. Location is never tracked continuously.')],
      push: [T('想要给您发送通知', 'Would Like to Send You Notifications'), T('活动提醒、凭证即将过期等；可随时关闭。', 'Event reminders and expiring vouchers. Turn off any time.')]
    }[kind];
    UKX._perm = { onAllow, onDeny };
    UKX.sheet(`<h3>“UK City Experience” ${txt[0]}</h3><p>${txt[1]}</p>
      <div class="dialog-btns"><button data-act="perm" data-arg="deny">${T('不允许', 'Don’t Allow')}</button><button class="strong" data-act="perm" data-arg="allow">${T('允许', 'Allow')}</button></div>
      <div class="dialog-note">${T('演示：模拟系统授权弹窗', 'Demo: simulated system prompt')}</div>`, { dialog: true, sticky: true });
  };
  UKX.actions.perm = (a) => { const p = UKX._perm || {}; UKX.closeSheet(); (a === 'allow' ? p.onAllow : p.onDeny) && (a === 'allow' ? p.onAllow : p.onDeny)(); };

  UKX.actions.back = (fallback) => { if (navDepth > 0) { navDepth -= 2; history.back(); } else UKX.go(fallback || '/'); };
  UKX.actions.go = (p) => UKX.go(p);
  UKX.actions.setLang = (l) => {
    const r = parse(); UKX.closeSheet();
    const q = Object.keys(r.q).length ? '?' + new URLSearchParams(r.q) : '';
    location.replace(`#/${l}/${r.key}${q}`);
  };
  UKX.actions.share = (title) => {
    const url = location.href;
    UKX.sheet(`<h3 class="sheet-title">${T('分享', 'Share')}</h3>
      <p class="muted sm">${esc(title || '')}</p>
      <div class="sharebox"><code>${esc(url)}</code></div>
      <div class="share-grid">
        ${[['copy', T('复制链接', 'Copy link'), 'list'], ['wechat', T('微信', 'WeChat'), 'qr'], ['wa', 'WhatsApp', 'share'], ['mail', T('邮件', 'Email'), 'mail']].map((x) => `<button data-act="shareVia" data-arg="${x[0]}">${UKX.icon(x[2])}<span>${x[1]}</span></button>`).join('')}
      </div>
      <p class="muted xs">${T('中英文页面拥有独立链接，分享后对方可直接匿名访问。', 'Chinese and English pages have their own URLs and open without sign-in.')}</p>`);
  };
  UKX.actions.shareVia = (via) => {
    if (via === 'copy' && navigator.clipboard) navigator.clipboard.writeText(location.href).catch(() => {});
    UKX.closeSheet(); UKX.toast(via === 'copy' ? T('链接已复制', 'Link copied') : T('已唤起分享（演示）', 'Share opened (demo)'), 'ok');
  };
  UKX.actions.fav = (id) => {
    const i = S.favs.indexOf(id);
    if (i >= 0) S.favs.splice(i, 1); else S.favs.push(id);
    UKX.save(); UKX.rerender();
    UKX.toast(i >= 0 ? T('已取消收藏', 'Removed from saved') : (S.user ? T('已收藏', 'Saved') : T('已收藏到本机 · 登录后可同步', 'Saved on this device · sign in to sync')), 'ok');
  };
  UKX.isOffline = () => S.flags.offline || !navigator.onLine;

  /* ---------- event delegation ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = UKX.actions[el.dataset.act];
    if (fn) { if (el.tagName !== 'A' || el.getAttribute('href') === '#') e.preventDefault(); fn(el.dataset.arg, el, e); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fn = UKX.forms[f.dataset.form];
    if (fn) fn(Object.fromEntries(new FormData(f)), f);
  });
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input]');
    if (el && UKX.actions[el.dataset.input]) UKX.actions[el.dataset.input](el.value, el);
  });
  window.addEventListener('hashchange', () => { navDepth++; UKX.closeSheet(); UKX.render(); });
})();
