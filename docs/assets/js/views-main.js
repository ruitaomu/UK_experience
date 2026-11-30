/* Home, Explore, Attraction, City services, Events, Registration, Check-in, Voucher */
(function () {
  const UKX = window.UKX, { T, C, esc, icon, L, S, D, missTag } = UKX, V = UKX.views, A = UKX.actions, F = UKX.forms;
  const art = (a) => UKX.art(a[0], a[1], a[2]);
  const linePills = (ids) => ids.map((i) => `<span class="line" style="--c:${D.lines[i][1]}">${D.lines[i][0]}</span>`).join('');
  const tubeRows = (tube) => tube.map(([st, ls]) => `<div class="tube-st"><span class="roundel"></span><b>${st}</b><span class="lines">${linePills(ls)}</span></div>`).join('');
  UKX.linePills = linePills;
  const nowUpd = (m) => UKX.fmtTime(new Date(Date.now() - (m || 3) * 60000).toISOString());

  /* ---------- event state helpers ---------- */
  const reg = (e) => S.regs[e.id];
  UKX.evInfo = (e) => {
    const r = reg(e), holds = r && (r.status === 'voucher' || r.status === 'redeemed');
    return { r, taken: e.taken + (r && e.mode === 'reg' ? 1 : 0), giftLeft: e.giftLeft == null ? null : Math.max(0, (S.flags.nostock ? 0 : e.giftLeft) - (holds ? 1 : 0)) };
  };
  const evChip = (e) => {
    const r = reg(e);
    if (e.status === 'cancelled') return `<span class="chip bad">${T('已取消', 'Cancelled')}</span>`;
    if (r && r.status === 'redeemed') return `<span class="chip ok">${T('已领取', 'Collected')}</span>`;
    if (r && r.status === 'voucher') return `<span class="chip brass">${T('凭证待核销', 'Voucher ready')}</span>`;
    if (r) return `<span class="chip ok">${T('已报名', 'Registered')}</span>`;
    if (e.status === 'full') return `<span class="chip muted">${T('名额已满', 'Fully booked')}</span>`;
    return e.mode === 'walkin' ? `<span class="chip navy">${T('无需报名', 'No booking')}</span>` : `<span class="chip red">${T('报名中', 'Booking open')}</span>`;
  };
  const evWhen = (e) => `${UKX.fmtDate(e.start)} · ${UKX.fmtTime(e.start)}–${UKX.fmtTime(e.end)}`;
  const dateBlock = (e) => {
    const d = new Date(e.start);
    const m = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', month: 'short' }).format(d).toUpperCase();
    const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: '2-digit' }).format(d);
    return `<div class="dateblk"><span>${m}</span><b>${day}</b></div>`;
  };
  const evCard = (e) => `<a class="evcard ${e.status}" href="${L('/event/' + e.id)}">
      <div class="art">${art(e.art)}${dateBlock(e)}</div>
      <div class="evcard-b"><div class="chips">${evChip(e)}${missTag(e.name)}</div><h3>${esc(C(e.name))}</h3>
      <p class="meta">${icon('clock')}${evWhen(e)}</p><p class="meta">${icon('pin')}${esc(C(e.venue))}</p></div></a>`;

  /* ---------- HOME ---------- */
  V.home = () => {
    const ev = D.events.find((e) => e.featured), city = D.find('cities', S.city) || D.cities[0], w = D.weather.now;
    const bad = D.tfl.filter((l) => l[1] !== 'good').length;
    const today = UKX.fmtDate(new Date().toISOString(), { year: undefined });
    const hasW = S.coupons.includes('WELCOME10');
    const html = `
    <header class="mast">
      <div class="mast-top"><span>EST. MMXXVI</span><span>${today}</span></div>
      <div class="mast-brand">${UKX.crest()}<div><div class="mast-name">UK City Experience</div><div class="mast-sub">${T('英国城市文旅生活平台', 'The city, properly explored')}</div></div></div>
      <div class="mast-ctl">
        <button class="pill" data-act="cityPick">${icon('pin')}<b>${C(city.name)}</b>${icon('down')}</button>
        <div class="seg" role="group" aria-label="Language"><button class="${S.lang === 'zh' ? 'on' : ''}" data-act="setLang" data-arg="zh">中文</button><button class="${S.lang === 'en' ? 'on' : ''}" data-act="setLang" data-arg="en">EN</button></div>
      </div>
    </header>

    <a class="hero" href="${L('/event/' + ev.id)}">
      <div class="art">${art(ev.art)}</div>
      <div class="hero-b"><span class="eyebrow light">${T('本季主打活动', 'Featured event')}</span><h2>${esc(C(ev.name))}</h2>
      <p>${UKX.fmtDate(ev.start)} · ${esc(C(ev.blurb))}</p><span class="btn red sm">${reg(ev) ? T('查看我的报名', 'View my booking') : T('免费报名', 'Book free')}${icon('chev')}</span></div>
    </a>

    <a class="svc" href="${L('/services')}">
      <div class="svc-w">${icon(w.icon)}<b>${w.t}°</b><span>${C(w.txt)}<small>${T('伦敦 · 体感', 'London · feels')} ${w.feels}°</small></span></div>
      <div class="svc-t"><span class="roundel"></span><span>${bad ? T(`${bad} 条线路受影响`, `${bad} lines disrupted`) : T('全线运行正常', 'Good service')}<small>TfL · ${T('更新于', 'updated')} ${nowUpd()}</small></span>${icon('chev')}</div>
    </a>

    <nav class="quick">
      <a href="${L('/explore')}"><i>${icon('building')}</i><span>${T('景点', 'Sights')}</span></a>
      <a href="${L('/explore?view=map')}"><i>${icon('map')}</i><span>${T('地图', 'Map')}</span></a>
      <a href="${L('/quest')}"><i>${icon('trophy')}</i><span>${T('城市印记', 'Stamps')}</span></a>
      <a href="${L('/ai')}"><i>${icon('spark')}</i><span>${T('AI 讲解', 'AI guide')}</span></a>
    </nav>

    <section class="sec"><div class="sec-h"><div><span class="eyebrow">${T('编辑精选', 'Editor’s selection')}</span><h2>${T('伦敦必访', 'London essentials')}</h2></div><a href="${L('/explore')}">${T('全部', 'See all')}${icon('chev')}</a></div>
      <div class="hscroll">${D.attractions.slice(0, 6).map((a) => `<a class="acard" href="${L('/attraction/' + a.id)}"><div class="art">${art(a.art)}</div><div class="acard-b"><small>${C(a.area)}</small><b>${esc(C(a.name))}</b></div></a>`).join('')}</div>
    </section>

    <section class="sec"><div class="sec-h"><div><span class="eyebrow">${T('近期活动', 'What’s on')}</span><h2>${T('城中雅集', 'In town this season')}</h2></div><a href="${L('/events')}">${T('全部', 'See all')}${icon('chev')}</a></div>
      <div class="stack">${D.events.filter((e) => !e.featured && e.status !== 'cancelled').slice(0, 2).map(evCard).join('')}</div>
    </section>

    <section class="sec"><button class="coupon-banner" data-act="claim" data-arg="WELCOME10" ${hasW ? 'disabled' : ''}>
      <div class="cb-l"><b>10%</b><span>OFF</span></div>
      <div class="cb-r"><span class="eyebrow">${T('新朋友礼遇', 'A proper welcome')}</span><b>${T('文创商城九折券', '10% off the City Shop')}</b><small>${hasW ? T('已领取 · 可在“我的-优惠券”查看', 'Claimed · see My › Coupons') : T('点击领取 · 有效期至 2027-03-31', 'Tap to claim · valid to 31 Mar 2027')}</small></div>
    </button></section>

    ${S.flags.shop ? `<section class="sec"><div class="sec-h"><div><span class="eyebrow">${T('文创商城', 'The City Shop')}</span><h2>${T('把伦敦带回家', 'Take London home')}</h2></div><a href="${L('/shop')}">${T('逛逛', 'Browse')}${icon('chev')}</a></div>
      <div class="hscroll">${D.products.slice(0, 5).map((p) => `<a class="pcard sm" href="${L('/product/' + p.id)}"><div class="art">${UKX.partArt(p.art[0], p.art[1])}</div><b>${esc(C(p.name))}</b><span class="price">${UKX.gbp(p.price)}</span></a>`).join('')}</div></section>` : ''}

    <section class="sec"><a class="partner-banner" href="${L('/partner')}"><div><span class="eyebrow light">${T('商务合作', 'For business')}</span><b>${T('文化机构、酒店与商家合作', 'Partner with us')}</b><small>${T('活动联办 · 内容合作 · 渠道推广', 'Co-hosted events · content · distribution')}</small></div>${icon('chev')}</a></section>

    ${!S.installDismissed && !S.installed ? `<section class="sec"><div class="install"><i>${UKX.crest('#13233f')}</i><div><b>${T('添加到主屏幕', 'Add to Home Screen')}</b><small>${T('像 App 一样打开，无需下载。不安装也可正常使用。', 'Opens like an app, no download. Entirely optional.')}</small></div><button class="btn sm" data-act="install">${T('添加', 'Add')}</button><button class="iconbtn" data-act="installDismiss" aria-label="close">${icon('x')}</button></div></section>` : ''}

    <footer class="foot"><div class="rule"></div><p>UK City Experience · ${T('伦敦', 'London')}</p><p class="xs">${T('原型演示 · 所有内容、价格与时间均为示例数据', 'Prototype · all content, prices and times are sample data')}</p>
      <p class="xs"><a href="${L('/me/settings')}">${T('隐私设置', 'Privacy')}</a> · <a href="${L('/partner')}">${T('商务合作', 'Partnerships')}</a> · <a href="${L('/guide')}">${T('演示导览', 'Demo guide')}</a></p></footer>`;
    return { html, tab: 'home' };
  };

  A.cityPick = () => UKX.sheet(`<h3 class="sheet-title">${T('选择城市', 'Choose a city')}</h3>
    <div class="list">${D.cities.map((c) => `<button class="row" data-act="setCity" data-arg="${c.id}"><i>${icon('pin')}</i><span><b>${C(c.name)}</b><small>${c.live ? T('已开放', 'Available now') : T('筹备中 · 多城市运营', 'Coming soon · multi-city')}</small></span>${c.live ? (S.city === c.id ? icon('check') : '') : UKX.ptag('P2')}</button>`).join('')}</div>`);
  A.setCity = (id) => {
    const c = D.find('cities', id); UKX.closeSheet();
    if (!c.live) return UKX.toast(T(`${C(c.name)} 即将开放，敬请期待`, `${C(c.name)} is coming soon`));
    S.city = id; UKX.save(); UKX.rerender();
  };
  A.claim = (code) => {
    if (!S.coupons.includes(code)) { S.coupons.push(code); UKX.save(); UKX.toast(T('优惠券已领取', 'Coupon claimed'), 'ok'); UKX.rerender(); }
  };
  A.install = () => UKX.sheet(`<h3 class="sheet-title">${T('添加到主屏幕', 'Add to Home Screen')}</h3>
    <div class="a2hs"><i>${UKX.crest('#f6f1e6')}</i><div><b>UK City Experience</b><small>ukcityexperience.example</small></div></div>
    <ol class="steps"><li>${T('点击浏览器的“分享”或菜单按钮', 'Tap your browser’s Share or menu button')}</li><li>${T('选择“添加到主屏幕”', 'Choose “Add to Home Screen”')}</li><li>${T('从桌面图标全屏打开', 'Launch full-screen from the icon')}</li></ol>
    <p class="muted xs">${T('部分内置浏览器（如微信）不支持安装，可改用系统浏览器打开；不安装不影响任何功能。', 'Some in-app browsers (e.g. WeChat) can’t install — open in your system browser. Nothing depends on installing.')}</p>
    <button class="btn block" data-act="installDone">${T('模拟：已添加', 'Simulate: added')}</button>`);
  A.installDone = () => { S.installed = true; UKX.save(); UKX.closeSheet(); UKX.toast(T('已添加到主屏幕（演示）', 'Added to Home Screen (demo)'), 'ok'); UKX.rerender(); };
  A.installDismiss = () => { S.installDismissed = true; UKX.save(); UKX.rerender(); };

  /* ---------- EXPLORE ---------- */
  const xpFiltered = () => {
    const u = UKX.ui, q = (u.q || '').trim().toLowerCase();
    return D.attractions.filter((a) => (!u.cat || u.cat === 'all' || a.cat === u.cat) && (!q || [a.name.zh, a.name.en, a.area.zh, a.area.en].join(' ').toLowerCase().includes(q)));
  };
  const xpCard = (a) => `<a class="xcard" href="${L('/attraction/' + a.id)}"><div class="art">${art(a.art)}</div>
    <div class="xcard-b"><small>${C(D.find('cats', a.cat).name)} · ${C(a.area)}</small><h3>${esc(C(a.name))}</h3><p>${esc(C(a.blurb))}</p>
    <div class="chips">${missTag(a.name)}${a.price === null ? `<span class="chip muted sm">${T('票价待补充', 'Price unavailable')}</span>` : ''}</div></div>
    <button class="favbtn ${S.favs.includes(a.id) ? 'on' : ''}" data-act="fav" data-arg="${a.id}" aria-label="${T('收藏', 'Save')}">${icon('heart')}</button></a>`;
  const xpBody = () => {
    const u = UKX.ui, list = xpFiltered();
    if (u.mode === 'map') {
      const sel = list.find((a) => a.id === u.pin);
      return `<div class="mapwrap">${UKX.mapSvg(list.map((a) => ({ id: a.id, x: a.x, y: a.y, label: C(a.name), color: a.id === u.pin ? '#b3262e' : '#13233f' })), u.pin)}
        <div class="map-note">${T('示意地图 · 正式版接入地图供应商', 'Schematic map · live version uses a map provider')}</div>
        ${sel ? `<a class="mapcard" href="${L('/attraction/' + sel.id)}"><div class="art">${art(sel.art)}</div><div><small>${C(sel.area)}</small><b>${esc(C(sel.name))}</b><span>${sel.tube[0][0]} · ${T('查看详情', 'View details')}</span></div>${icon('chev')}</a>` : `<div class="mapcard hint">${icon('pin')}<span>${T('点击图钉查看景点', 'Tap a pin to preview a sight')}</span></div>`}</div>`;
    }
    return list.length ? `<div class="stack pad">${list.map(xpCard).join('')}</div>` : UKX.empty('search', T('没有找到相关景点', 'No sights found'), T('试试其他关键词或分类', 'Try another keyword or category'));
  };
  V.explore = (args, q) => {
    const u = UKX.ui;
    if (!u.init) { u.init = 1; u.mode = q.view === 'map' ? 'map' : 'list'; u.cat = 'all'; }
    const html = `<header class="tophead"><span class="eyebrow">${T('探索伦敦', 'Explore London')}</span><h1>${T('景点与文化', 'Sights & culture')}</h1>
      <div class="searchrow"><label class="search">${icon('search')}<input type="search" placeholder="${T('搜索景点、街区…', 'Search sights, areas…')}" value="${esc(u.q || '')}" data-input="xpQ" aria-label="search"></label>
      <div class="seg dark"><button class="${u.mode === 'list' ? 'on' : ''}" data-act="xpMode" data-arg="list" aria-label="list">${icon('list')}</button><button class="${u.mode === 'map' ? 'on' : ''}" data-act="xpMode" data-arg="map" aria-label="map">${icon('map')}</button></div></div>
      <div class="catrow">${D.cats.map((c) => `<button class="${u.cat === c.id ? 'on' : ''}" data-act="xpCat" data-arg="${c.id}">${C(c.name)}</button>`).join('')}</div></header>
      <div id="xp-body">${xpBody()}</div>`;
    return { html, tab: 'explore', cls: u.mode === 'map' ? 'noscroll' : '' };
  };
  A.xpQ = (v) => { UKX.ui.q = v; UKX.$('#xp-body').innerHTML = xpBody(); };
  A.xpMode = (m) => { UKX.ui.mode = m; UKX.rerender(); };
  A.xpCat = (c) => { UKX.ui.cat = c; UKX.ui.pin = null; UKX.rerender(); };
  A.mapPin = (id) => { UKX.ui.pin = id; UKX.$('#xp-body').innerHTML = xpBody(); };

  const miniMap = (x, y) => `<div class="minimap"><div style="--x:${x / 400};--y:${y / 520}">${UKX.mapSvg([{ id: 'p', x, y, label: 'pin', color: '#b3262e' }], 'p')}</div></div>`;

  /* ---------- ATTRACTION ---------- */
  V.attraction = ([id]) => {
    const a = D.find('attractions', id);
    if (!a) return V.notfound();
    const fav = S.favs.includes(a.id), stamped = S.stamps.includes(a.id);
    const html = `<div class="detail-hero"><div class="art">${art(a.art)}</div>
        <div class="hero-nav"><button class="iconbtn glass" data-act="back" data-arg="/explore" aria-label="back">${icon('back')}</button><span></span>
        <button class="iconbtn glass ${fav ? 'on' : ''}" data-act="fav" data-arg="${a.id}" aria-label="save">${icon('heart')}</button>
        <button class="iconbtn glass" data-act="share" data-arg="${esc(C(a.name))}" aria-label="share">${icon('share')}</button></div></div>
      <article class="detail">
        <div class="chips"><span class="chip navy">${C(D.find('cats', a.cat).name)}</span>${missTag(a.name)}</div>
        <h1>${esc(C(a.name))}</h1><p class="lede">${esc(C(a.blurb))}</p>
        <div class="rule"></div>
        <p class="body">${esc(C(a.desc))}</p>
        <div class="facts">
          <div><i>${icon('clock')}</i><span><small>${T('开放时间', 'Opening hours')}</small>${esc(C(a.hours))}</span></div>
          <div><i>${icon('ticket')}</i><span><small>${T('票价', 'Admission')}</small>${a.price ? esc(C(a.price)) : `<em class="na">${icon('info')}${T('票价信息暂缺，请以官方网站为准', 'Price not available — please check the official site')}</em>`}</span></div>
          <div><i>${icon('compass')}</i><span><small>${T('建议游览', 'Suggested visit')}</small>${T(`约 ${a.mins} 分钟`, `About ${a.mins} minutes`)}</span></div>
          <a href="https://${a.site}" target="_blank" rel="noopener"><i>${icon('globe')}</i><span><small>${T('官方网站', 'Official site')}</small>${a.site}</span>${icon('ext')}</a>
        </div>
        <h2 class="h-sub">${T('交通与位置', 'Getting there')}</h2>
        <div class="card tubes">${tubeRows(a.tube)}</div>
        ${miniMap(a.x, a.y)}
        <a class="linkrow" href="${L('/services')}">${icon('train')}<span>${T('查看实时地铁状态与天气', 'Live Tube status & weather')}</span>${icon('chev')}</a>

        <h2 class="h-sub">${T('增强体验', 'Go further')} ${UKX.ptag('P2')}</h2>
        <div class="plus-grid">
          <button data-act="stamp" data-arg="${a.id}" class="${stamped ? 'done' : ''}">${icon('trophy')}<b>${stamped ? T('已盖章', 'Stamped') : T('到此盖章', 'Collect stamp')}</b><small>${T('城市印记', 'London Stamps')}</small></button>
          <a href="${L('/ai')}">${icon('spark')}<b>${T('AI 识别讲解', 'AI guide')}</b><small>${T('拍照识别展品', 'Snap an exhibit')}</small></a>
          <a href="${L('/offline')}">${icon('download')}<b>${T('离线包', 'Offline pack')}</b><small>${a.pack ? T('可下载', 'Available') : T('查看全部', 'See all')}</small></a>
        </div>
        <p class="prov">${icon('shield')}${T('内容来源：官方公开信息 · 运营审核 · 更新于 2026-11-24 · 示例数据', 'Source: official public information · editorially reviewed · updated 24 Nov 2026 · sample data')}</p>
      </article>`;
    return { html };
  };
  A.stamp = (id) => {
    if (S.stamps.includes(id)) return UKX.go('/quest');
    S.stamps.push(id);
    if (S.stamps.length === 3 && !S.coupons.includes('STAMPS3')) { S.coupons.push('STAMPS3'); UKX.later(() => UKX.toast(T('🎉 集满 3 枚印记，获得 £5 优惠券', '🎉 3 stamps — you earned a £5 coupon'), 'ok'), 900); }
    UKX.save(); UKX.rerender(); UKX.toast(T('盖章成功 · 已收入城市印记', 'Stamp collected'), 'ok');
  };

  /* ---------- CITY SERVICES ---------- */
  V.services = () => {
    const w = D.weather, off = UKX.isOffline();
    const st = { good: [T('运行正常', 'Good service'), 'ok'], minor: [T('轻微延误', 'Minor delays'), 'warn'], severe: [T('严重延误', 'Severe delays'), 'bad'], part: [T('部分停运', 'Part suspended'), 'bad'], planned: [T('计划维修', 'Planned works'), 'navy'] };
    const html = `${UKX.nav(T('城市服务', 'City services'))}
      <div class="pad">
      ${off ? `<div class="notice warn">${icon('wifioff')}<div><b>${T('实时数据暂不可用', 'Live data unavailable')}</b><p>${T('正在显示缓存数据（最后更新 ' + nowUpd(42) + '）。', 'Showing cached data (last updated ' + nowUpd(42) + ').')} <a href="https://tfl.gov.uk/tube-dlr-overground/status/" target="_blank" rel="noopener">${T('前往 TfL 官网', 'Open TfL')} ↗</a></p></div></div>` : ''}
      <section class="wx"><div class="wx-top"><div><span class="eyebrow light">${T('伦敦天气', 'London weather')}</span><div class="wx-t">${w.now.t}°<small>C</small></div><p>${C(w.now.txt)} · ${T('体感', 'feels like')} ${w.now.feels}°</p></div><i>${icon(w.now.icon)}</i></div>
        <div class="wx-meta"><span>${T('降水', 'Rain')} <b>${w.now.rain}%</b></span><span>${T('风速', 'Wind')} <b>${w.now.wind} km/h</b></span><span>${T('日落', 'Sunset')} <b>${w.now.sunset}</b></span></div>
        <div class="wx-days">${w.days.map((d) => `<div><span>${T(d[1], d[0])}</span>${icon(d[2])}<b>${d[3]}°</b><small>${d[4]}°</small></div>`).join('')}</div>
        <p class="src">${T('来源', 'Source')}: Open-Meteo · ${T('更新于', 'updated')} ${nowUpd(off ? 42 : 6)} (Europe/London)</p></section>
      <p class="tip">${icon('info')}${T('别忘了带伞——这是伦敦。', 'Do bring an umbrella. This is London.')}</p>

      <div class="sec-h flat"><div><span class="eyebrow">Transport for London</span><h2>${T('地铁线路状态', 'Tube line status')}</h2></div><span class="upd">${off ? T('缓存', 'Cached') : T('实时', 'Live')} · ${nowUpd(off ? 42 : 2)}</span></div>
      <div class="card tfl">${D.tfl.map(([id, s, msg]) => `<div class="tfl-row" style="--c:${D.lines[id][1]}"><b>${D.lines[id][0]}</b><span class="chip ${st[s][1]} sm">${st[s][0]}</span>${msg ? `<p>${C(msg)}</p>` : ''}</div>`).join('')}</div>
      <p class="src dark">${T('来源', 'Source')}: TfL Unified API · ${T('状态区分：延误 / 停运 / 计划维修', 'Statuses distinguish delays, suspensions and planned works')} · <a href="https://tfl.gov.uk" target="_blank" rel="noopener">tfl.gov.uk ↗</a></p>
      <p class="prov">${T('示例数据，仅用于演示版式。', 'Sample data for layout demonstration only.')}</p></div>`;
    return { html };
  };

  /* ---------- EVENTS ---------- */
  V.events = ([sub]) => {
    const u = UKX.ui, tab = u.tab || (sub === 'mine' ? 'mine' : 'all');
    const mine = D.events.filter((e) => reg(e));
    const list = tab === 'mine' ? mine : D.events;
    const html = `<header class="tophead"><span class="eyebrow">${T('伦敦活动', 'London events')}</span><h1>${T('活动与雅集', 'What’s on')}</h1>
      <div class="tabs"><button class="${tab === 'all' ? 'on' : ''}" data-act="evTab" data-arg="all">${T('全部活动', 'All events')}</button><button class="${tab === 'mine' ? 'on' : ''}" data-act="evTab" data-arg="mine">${T('我的活动', 'My events')}${mine.length ? ` <em>${mine.length}</em>` : ''}</button></div></header>
      ${list.length ? `<div class="stack pad">${list.map(evCard).join('')}</div>` : UKX.empty('calendar', T('还没有报名活动', 'No bookings yet'), T('报名后可在这里查看凭证与状态', 'Your bookings and vouchers will appear here'), `<button class="btn" data-act="evTab" data-arg="all">${T('浏览活动', 'Browse events')}</button>`)}`;
    return { html, tab: 'events' };
  };
  A.evTab = (t) => { UKX.ui.tab = t; UKX.rerender(); };

  const journey = (e, r) => {
    const steps = e.mode === 'reg' ? [T('报名', 'Book'), T('现场打卡', 'Check in'), T('领取凭证', 'Voucher'), T('核销领取', 'Collect')] : [T('到场', 'Arrive'), T('扫码打卡', 'Check in'), T('领取凭证', 'Voucher'), T('核销领取', 'Collect')];
    const at = !r ? 0 : r.status === 'registered' || r.status === 'review' ? 1 : r.status === 'voucher' || r.status === 'expired' ? 3 : 4;
    return `<ol class="journey">${steps.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><i>${i < at ? icon('check') : i + 1}</i><span>${s}</span></li>`).join('')}</ol>`;
  };

  V.event = ([id, sub], q) => {
    const e = D.find('events', id);
    if (!e) return V.notfound();
    if (sub === 'register') return viewRegister(e);
    if (sub === 'checkin') return viewCheckin(e);
    if (sub === 'voucher') return viewVoucher(e);
    const { r, taken, giftLeft } = UKX.evInfo(e), fav = S.favs.includes('ev:' + e.id);
    let cta;
    if (e.status === 'cancelled') cta = `<button class="btn block" disabled>${T('活动已取消', 'Event cancelled')}</button>`;
    else if (r && r.status === 'redeemed') cta = `<a class="btn block ghost" href="${L(`/event/${e.id}/voucher`)}">${icon('check')}${T('已完成领取 · 查看记录', 'Collected · view record')}</a>`;
    else if (r && (r.status === 'voucher' || r.status === 'expired')) cta = `<a class="btn block red" href="${L(`/event/${e.id}/voucher`)}">${icon('ticket')}${T('查看我的凭证', 'View my voucher')}</a>`;
    else if (r && r.status === 'review') cta = `<a class="btn block" href="${L(`/event/${e.id}/checkin`)}">${T('人工复核中 · 查看', 'Under manual review · view')}</a>`;
    else if (r || e.mode === 'walkin') cta = `<a class="btn block red" href="${L(`/event/${e.id}/checkin`)}">${icon('scan')}${T('现场扫码打卡', 'Check in on site')}</a>${r ? `<a class="btn ghost" href="${L(`/event/${e.id}/register`)}">${T('报名信息', 'Booking')}</a>` : ''}`;
    else if (e.status === 'full') cta = `<button class="btn block ghost" data-act="waitlist">${icon('bell')}${T('名额已满 · 有名额时提醒我', 'Fully booked · notify me')}</button>`;
    else cta = `<a class="btn block red" href="${L(`/event/${e.id}/register`)}">${T('免费报名', 'Book free')}</a>`;

    const html = `<div class="detail-hero"><div class="art">${art(e.art)}</div>
        <div class="hero-nav"><button class="iconbtn glass" data-act="back" data-arg="/events" aria-label="back">${icon('back')}</button><span></span>
        <button class="iconbtn glass ${fav ? 'on' : ''}" data-act="fav" data-arg="ev:${e.id}" aria-label="save">${icon('heart')}</button>
        <button class="iconbtn glass" data-act="share" data-arg="${esc(C(e.name))}" aria-label="share">${icon('share')}</button></div>${dateBlock(e)}</div>
      <article class="detail">
        ${q.src ? `<div class="notice brass slim">${icon('qr')}<div>${T('通过海报二维码进入 · 无需安装或登录即可浏览', 'Opened from a poster QR code · no install or sign-in needed')}<small>${T('渠道来源已记录：', 'Channel recorded: ')}${esc(q.src)}</small></div></div>` : ''}
        <div class="chips">${evChip(e)}${missTag(e.name)}</div>
        <h1>${esc(C(e.name))}</h1><p class="lede">${esc(C(e.blurb))}</p>
        ${e.status !== 'cancelled' ? journey(e, r) : `<div class="notice bad">${icon('alert')}<div><b>${T('活动已取消', 'This event is cancelled')}</b><p>${T('报名与核销已关闭，库存已释放，受影响用户已收到通知。', 'Booking and redemption are closed, stock released and guests notified.')}</p></div></div>`}
        <div class="facts">
          <div><i>${icon('calendar')}</i><span><small>${T('时间（伦敦时间）', 'When (London time)')}</small>${evWhen(e)}</span></div>
          <div><i>${icon('pin')}</i><span><small>${T('地点', 'Where')}</small>${esc(C(e.venue))}<br><em>${e.addr}</em></span></div>
          <div><i>${icon('building')}</i><span><small>${T('主办方', 'Hosted by')}</small>${esc(C(e.host))}</span></div>
          ${e.gift ? `<div><i>${icon('gift')}</i><span><small>${T('到场礼品', 'Gift')}</small>${esc(C(e.gift))} · ${T(`剩余 ${giftLeft}/${e.giftTotal}`, `${giftLeft}/${e.giftTotal} left`)}</span></div>` : ''}
        </div>
        ${e.quota ? `<div class="quota"><div><span>${T('报名名额', 'Places')}</span><b>${taken} / ${e.quota}</b></div><div class="bar"><i style="width:${Math.min(100, (taken / e.quota) * 100)}%"></i></div></div>` : `<div class="notice slim">${icon('info')}<div>${T('本活动无需报名，到场扫码即可参与。', 'No registration needed — just scan on arrival.')}</div></div>`}
        <div class="rule"></div>
        <p class="body">${esc(C(e.desc))}</p>
        ${e.note ? `<p class="prov">${icon('info')}${C(e.note)}</p>` : ''}
        ${e.rules.length ? `<h2 class="h-sub">${T('活动规则', 'Rules')}</h2><ol class="rules">${e.rules.map((x) => `<li>${esc(C(x))}</li>`).join('')}</ol>` : ''}
        <h2 class="h-sub">${T('交通与位置', 'Getting there')}</h2>
        <div class="card tubes">${tubeRows(e.tube)}</div>${miniMap(e.x, e.y)}
        <h2 class="h-sub">${T('联系主办方', 'Contact')}</h2>
        <a class="linkrow" href="mailto:${e.contact}">${icon('mail')}<span>${e.contact}</span>${icon('chev')}</a>
      </article>`;
    return { html, foot: `<div class="cta">${cta}</div>` };
  };
  A.waitlist = () => UKX.toast(T('已登记候补提醒（演示）', 'We’ll let you know (demo)'), 'ok');

  /* ---------- REGISTRATION (EVT-01) ---------- */
  function viewRegister(e) {
    const r = reg(e), back = '/event/' + e.id;
    if (r) {
      return { html: `${UKX.nav(T('报名确认', 'Booking confirmed'), { back })}
        <div class="pad center"><div class="seal ok">${icon('check')}</div><h2 class="serif">${T('报名成功', 'You’re booked')}</h2>
        <p class="muted">${T('确认邮件已发送至', 'Confirmation sent to')} <b>${esc(r.email)}</b></p>
        <div class="card kv"><div><span>${T('活动', 'Event')}</span><b>${esc(C(e.name))}</b></div><div><span>${T('时间', 'When')}</span><b>${evWhen(e)}</b></div><div><span>${T('地点', 'Where')}</span><b>${esc(C(e.venue))}</b></div><div><span>${T('报名人', 'Name')}</span><b>${esc(r.name)}</b></div><div><span>${T('报名编号', 'Reference')}</span><b class="mono">${r.ref}</b></div></div>
        <div class="notice slim">${icon('info')}<div>${T('活动当天请到现场扫描动态二维码打卡，领取礼品凭证。重复提交报名将返回本次结果。', 'On the day, scan the rotating QR code on site to check in and get your gift voucher. Repeat submissions return this same booking.')}</div></div>
        <button class="btn ghost block" data-act="addCal">${icon('calendar')}${T('加入日历', 'Add to calendar')}</button>
        ${!S.user ? `<a class="linkrow" href="${L('/login')}">${icon('user')}<span>${T('创建账户以保存活动记录（可选）', 'Create an account to keep your record (optional)')}</span>${icon('chev')}</a>` : ''}
        <button class="linkrow danger" data-act="cancelReg" data-arg="${e.id}">${icon('x')}<span>${T('取消报名', 'Cancel booking')}</span></button></div>`,
        foot: `<div class="cta"><a class="btn block red" href="${L(`/event/${e.id}/checkin`)}">${icon('scan')}${T('演示：我已到达现场，去打卡', 'Demo: I’ve arrived — check in')}</a></div>` };
    }
    if (e.status !== 'open') return { html: `${UKX.nav(T('活动报名', 'Book'), { back })}${UKX.empty('alert', e.status === 'full' ? T('名额已满', 'Fully booked') : T('报名已关闭', 'Booking closed'), T('该活动当前无法报名。', 'This event can’t be booked right now.'))}` };
    const u = S.user || {};
    return { html: `${UKX.nav(T('活动报名', 'Book your place'), { back })}
      <div class="pad"><div class="mini-ev"><div class="art">${art(e.art)}</div><div><b>${esc(C(e.name))}</b><small>${evWhen(e)}</small><small>${esc(C(e.venue))}</small></div></div>
      <form data-form="register" data-id="${e.id}" novalidate>
        <label class="field"><span>${T('姓名', 'Full name')} *</span><input name="name" autocomplete="name" value="${esc(u.name || '')}" placeholder="${T('与证件一致，便于现场核对', 'As on your ID, for on-site checks')}"><em class="err"></em></label>
        <label class="field"><span>${T('邮箱', 'Email')} *</span><input name="email" type="email" inputmode="email" autocomplete="email" value="${esc(u.email || '')}" placeholder="name@example.com"><em class="err"></em></label>
        <label class="field"><span>${T('您是', 'You are')}</span><select name="who"><option value="visitor">${T('来英游客', 'Visiting the UK')}</option><option value="resident">${T('本地居民 / 在英华人', 'Living in the UK')}</option></select></label>
        <label class="check"><input type="checkbox" name="agree"><span>${T('我已阅读并同意活动规则与', 'I accept the event rules and ')}<a href="${L('/me/settings')}">${T('隐私政策', 'Privacy Policy')}</a> *</span></label>
        <label class="check"><input type="checkbox" name="mkt"><span>${T('通过邮件接收后续活动资讯（可选，可随时退订）', 'Email me about future events (optional, unsubscribe any time)')}</span></label>
        <p class="muted xs">${icon('lock')}${T('仅收集报名所需的最少信息；无需注册账户或安装应用。', 'We collect only what’s needed. No account or app install required.')}</p>
        <button class="btn block red" type="submit">${T('确认报名', 'Confirm booking')}</button>
      </form></div>` };
  }
  F.register = (d, form) => {
    const e = D.find('events', form.dataset.id);
    let ok = true;
    const err = (n, m) => { const f = form.querySelector(`[name=${n}]`).closest('label'); f.classList.toggle('bad', !!m); const em = f.querySelector('.err'); if (em) em.textContent = m || ''; if (m) ok = false; };
    err('name', d.name.trim().length < 2 ? T('请输入姓名', 'Please enter your name') : '');
    err('email', /^\S+@\S+\.\S+$/.test(d.email) ? '' : T('请输入有效的邮箱地址', 'Please enter a valid email'));
    if (!d.agree) { ok = false; form.querySelector('[name=agree]').closest('label').classList.add('bad'); UKX.toast(T('请先同意活动规则与隐私政策', 'Please accept the rules and privacy policy'), 'bad'); }
    if (!ok) return;
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.classList.add('loading');
    UKX.later(() => {
      if (UKX.isOffline()) { btn.disabled = false; btn.classList.remove('loading'); return UKX.toast(T('网络不可用，报名尚未提交，请重试', 'You’re offline — booking NOT submitted. Please retry.'), 'bad'); }
      S.regs[e.id] = { name: d.name.trim(), email: d.email.trim(), who: d.who, status: 'registered', ref: 'R-' + Math.random().toString(36).slice(2, 8).toUpperCase(), at: Date.now() };
      UKX.save(); UKX.render();
    }, 800);
  };
  A.addCal = () => UKX.toast(T('已生成日历文件（演示）', 'Calendar file created (demo)'), 'ok');
  A.cancelReg = (id) => UKX.sheet(`<h3>${T('确定取消报名？', 'Cancel this booking?')}</h3><p>${T('名额将释放给其他用户，未使用的凭证同时作废。', 'Your place is released and any unused voucher is voided.')}</p>
    <div class="dialog-btns"><button data-act="closeSheet">${T('再想想', 'Keep it')}</button><button class="strong danger" data-act="cancelRegOk" data-arg="${id}">${T('取消报名', 'Cancel booking')}</button></div>`, { dialog: true });
  A.cancelRegOk = (id) => { delete S.regs[id]; UKX.save(); UKX.closeSheet(); UKX.toast(T('报名已取消', 'Booking cancelled')); UKX.go('/event/' + id); };

  /* ---------- CHECK-IN (EVT-02) ---------- */
  function viewCheckin(e) {
    const u = UKX.ui, r = reg(e), back = '/event/' + e.id, title = T('现场打卡', 'On-site check-in');
    if (r && (r.status === 'voucher' || r.status === 'redeemed')) return viewVoucher(e);
    if (e.mode === 'reg' && !r) return { html: `${UKX.nav(title, { back })}${UKX.empty('ticket', T('请先完成报名', 'Please book first'), T('本活动需报名后方可打卡领取礼品。', 'This event requires a booking before check-in.'), `<a class="btn red" href="${L(`/event/${e.id}/register`)}">${T('去报名', 'Book now')}</a>`)}` };
    if (r && r.status === 'review') u.ci = u.ci || 'review';

    if (u.ci === 'scanning') {
      UKX.later(() => UKX.askPerm('location', () => { u.loc = 'ok'; u.ci = 'verifying'; UKX.rerender(); }, () => { u.loc = 'denied'; u.ci = 'verifying'; UKX.rerender(); }), 1900);
      return { cls: 'darkview', html: `${UKX.nav(T('扫描现场二维码', 'Scan the on-site code'), { back, dark: true })}
        <div class="scanner"><div class="vf"><i></i><i></i><i></i><i></i><div class="laser"></div><div class="vf-qr">${UKX.qr('live-' + e.id)}</div></div>
        <p>${T('将取景框对准礼品台的动态二维码', 'Point at the rotating QR code at the gift desk')}</p><small>${T('二维码每 60 秒刷新，截图转发无效', 'Codes refresh every 60 seconds — screenshots won’t work')}</small>
        <button class="btn ghost light" data-act="ciSet" data-arg="manual">${T('扫不了？手动输入口令', 'Can’t scan? Enter a code')}</button></div>` };
    }
    if (u.ci === 'verifying') {
      const checks = [T('活动有效', 'Event is live'), T('动态令牌有效（60 秒内）', 'Token valid (within 60s)'), T('处于打卡时间窗口', 'Within check-in window'), e.mode === 'reg' ? T('报名资格已确认', 'Booking confirmed') : T('参与资格已确认', 'Eligibility confirmed'), T('未重复领取', 'No previous claim'), T('礼品库存已锁定', 'Gift stock reserved')];
      const fail = UKX.isOffline() ? 'net' : S.flags.nostock ? 'stock' : null;
      const stopAt = fail === 'net' ? 1 : fail === 'stock' ? 5 : 6;
      for (let i = 1; i <= stopAt; i++) UKX.later(() => { const li = UKX.$(`.checks li:nth-child(${i})`); if (li) li.className = 'done'; const nx = UKX.$(`.checks li:nth-child(${i + 1})`); if (nx && i < stopAt) nx.className = 'now'; }, 380 * i);
      UKX.later(() => {
        if (fail) { u.ci = 'fail'; u.fail = fail; return UKX.rerender(); }
        S.regs[e.id] = Object.assign(S.regs[e.id] || { name: T('现场访客', 'Walk-in guest'), email: '', ref: 'W-' + Math.random().toString(36).slice(2, 8).toUpperCase() },
          { status: 'voucher', code: 'UKX-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.floor(10 + Math.random() * 89), exp: Date.now() + 15 * 60000, checkedAt: Date.now(), via: u.via || 'qr' });
        UKX.save(); UKX.toast(T('打卡成功', 'Checked in'), 'ok'); location.replace(L(`/event/${e.id}/voucher`));
      }, 380 * stopAt + 500);
      return { html: `${UKX.nav(title, { back })}<div class="pad center"><div class="seal spin">${icon('refresh')}</div><h2 class="serif">${T('正在验证…', 'Verifying…')}</h2>
        <ul class="checks">${checks.map((c, i) => `<li class="${i === 0 ? 'now' : ''}"><i>${icon('check')}</i>${c}</li>`).join('')}</ul>
        <p class="muted xs">${u.loc === 'ok' ? T('位置辅助：您在活动场地附近 ✓', 'Location assist: you’re near the venue ✓') : u.loc === 'denied' ? T('未授权定位 — 不影响打卡，GPS 仅作辅助', 'Location not shared — that’s fine, GPS is only an aid') : T('已通过人工方式验证', 'Verified manually')}</p>
        <p class="muted xs">${T('请勿关闭页面，验证完成前不会发放礼品。', 'Keep this page open. Nothing is issued until verification completes.')}</p></div>` };
    }
    if (u.ci === 'fail') {
      const net = u.fail === 'net';
      return { html: `${UKX.nav(title, { back })}<div class="pad center"><div class="seal bad">${icon(net ? 'wifioff' : 'gift')}</div>
        <h2 class="serif">${net ? T('打卡尚未确认', 'Check-in not confirmed') : T('礼品已领完', 'Gifts have run out')}</h2>
        <p class="muted">${net ? T('网络连接不稳定，服务器未返回结果。您的打卡未被记录，也未发放凭证。', 'The connection dropped before the server replied. No check-in was recorded and no voucher issued.') : T('很抱歉，本场礼品库存已全部锁定或领取。您仍可继续参与现场活动。', 'Sorry — all gifts are reserved or collected. You’re still welcome to enjoy the event.')}</p>
        ${net ? `<button class="btn block red" data-act="ciSet" data-arg="verifying">${icon('refresh')}${T('重试', 'Try again')}</button><button class="btn block ghost" data-act="ciAssist" data-arg="${e.id}">${T('请工作人员协助', 'Ask staff for help')}</button>` : `<a class="btn block" href="${L(back)}">${T('返回活动', 'Back to event')}</a>`}
        <p class="muted xs">${T('演示提示：可在右侧“演示”面板关闭该模拟状态。', 'Demo tip: switch this simulation off in the Demo panel.')}</p></div>` };
    }
    if (u.ci === 'manual') {
      return { html: `${UKX.nav(T('手动输入口令', 'Enter the desk code'), { back })}<div class="pad">
        ${u.denied ? `<div class="notice warn">${icon('camera')}<div><b>${T('未获得相机权限', 'Camera access not granted')}</b><p>${T('没关系，您可以输入礼品台展示的 4 位口令，或请工作人员协助。', 'No problem — enter the 4-digit code shown at the gift desk, or ask staff.')}</p></div></div>` : ''}
        <form data-form="ciCode" data-id="${e.id}"><label class="field big"><span>${T('现场 4 位动态口令', '4-digit desk code')}</span><input name="code" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="• • • •" autocomplete="one-time-code"><em class="err"></em></label>
        <p class="muted xs">${T('口令与二维码同步刷新。演示口令：', 'Refreshes with the QR code. Demo code: ')}<b class="mono">2027</b></p>
        <button class="btn block red" type="submit">${T('验证', 'Verify')}</button></form>
        <button class="btn block ghost" data-act="ciAssist" data-arg="${e.id}">${icon('user')}${T('请工作人员协助', 'Ask staff for help')}</button>
        <button class="linkrow" data-act="ciScan">${icon('scan')}<span>${T('重新尝试扫码', 'Try scanning again')}</span>${icon('chev')}</button></div>` };
    }
    if (u.ci === 'review') {
      return { html: `${UKX.nav(T('人工复核', 'Manual review'), { back })}<div class="pad center"><div class="seal brass">${icon('user')}</div><h2 class="serif">${T('等待工作人员复核', 'Waiting for staff review')}</h2>
        <p class="muted">${T('请向礼品台工作人员出示本页面与报名邮箱。复核通过后将为您生成凭证。', 'Show this screen and your booking email to staff at the gift desk. A voucher is issued once approved.')}</p>
        <div class="card kv"><div><span>${T('复核编号', 'Review no.')}</span><b class="mono">${(r && r.ref) || 'W-REVIEW'}</b></div><div><span>${T('原因', 'Reason')}</span><b>${T('扫码 / 定位不可用', 'Scan / location unavailable')}</b></div><div><span>${T('状态', 'Status')}</span><b>${T('排队中', 'In queue')}</b></div></div>
        <button class="btn block red" data-act="ciApprove" data-arg="${e.id}">${T('演示：工作人员通过复核', 'Demo: staff approves')}</button></div>` };
    }
    return { html: `${UKX.nav(title, { back })}<div class="pad">
      <div class="poster"><div class="poster-in"><span class="eyebrow">${T('现场海报示意', 'On-site poster')}</span><b>${esc(C(e.name))}</b>${UKX.qr('live-' + e.id)}<small>SCAN TO CHECK IN · ${T('扫码打卡', '扫码打卡')}</small></div></div>
      <ol class="steps"><li>${T('到达', 'Go to')} <b>${esc(C(e.venue))}</b></li><li>${T('扫描礼品台的动态二维码', 'Scan the rotating QR code at the gift desk')}</li><li>${T('获得一次性凭证，出示给工作人员核销', 'Get a one-time voucher and show it to staff')}</li></ol>
      <div class="notice slim">${icon('shield')}<div>${T('仅在扫码时申请相机权限；定位仅用于辅助确认，可拒绝。', 'Camera is requested only when you scan. Location is an optional aid — you may decline.')}</div></div>
      <p class="muted xs center">${T('演示模式：已忽略活动时间窗口限制', 'Demo mode: the event time window is not enforced')}</p></div>`,
      foot: `<div class="cta col"><button class="btn block red" data-act="ciScan">${icon('scan')}${T('扫描现场二维码', 'Scan on-site QR code')}</button>
        <div class="cta-row"><button class="btn ghost" data-act="ciSet" data-arg="manual">${T('手动输入口令', 'Enter code')}</button><button class="btn ghost" data-act="ciAssist" data-arg="${e.id}">${T('工作人员协助', 'Staff help')}</button></div></div>` };
  }
  A.ciSet = (s) => { UKX.ui.ci = s; if (s === 'manual') UKX.ui.via = 'code'; UKX.closeSheet(); UKX.rerender(); };
  A.ciScan = () => UKX.askPerm('camera', () => { UKX.ui.ci = 'scanning'; UKX.ui.via = 'qr'; UKX.rerender(); }, () => { UKX.ui.ci = 'manual'; UKX.ui.denied = true; UKX.ui.via = 'code'; UKX.rerender(); });
  A.ciAssist = (id) => {
    const e = D.find('events', id);
    S.regs[id] = Object.assign(S.regs[id] || { name: T('现场访客', 'Walk-in guest'), email: '', ref: 'W-' + Math.random().toString(36).slice(2, 8).toUpperCase() }, { status: 'review' });
    if (e) UKX.save();
    UKX.ui.ci = 'review'; UKX.rerender();
  };
  A.ciApprove = (id) => { S.regs[id].status = 'registered'; UKX.save(); UKX.ui.ci = 'verifying'; UKX.ui.via = 'staff'; UKX.ui.loc = null; UKX.rerender(); };
  F.ciCode = (d, form) => {
    if (d.code !== '2027') { const f = form.querySelector('.field'); f.classList.add('bad'); f.querySelector('.err').textContent = T('口令不正确或已过期，请查看礼品台最新口令', 'Code incorrect or expired — check the latest code at the desk'); return; }
    UKX.ui.ci = 'verifying'; UKX.ui.loc = null; UKX.rerender();
  };

  /* ---------- VOUCHER (EVT-03) ---------- */
  const left = (r) => Math.max(0, r.exp - Date.now());
  const mmss = (ms) => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function viewVoucher(e) {
    const r = reg(e), back = '/event/' + e.id;
    if (!r || !r.code) return { html: `${UKX.nav(T('礼品凭证', 'Gift voucher'), { back })}${UKX.empty('ticket', T('暂无凭证', 'No voucher yet'), T('完成现场打卡后将在此生成凭证。', 'Your voucher appears here after check-in.'), `<a class="btn red" href="${L(`/event/${e.id}/checkin`)}">${T('去打卡', 'Check in')}</a>`)}` };
    if (r.status === 'voucher' && left(r) <= 0) { r.status = 'expired'; UKX.save(); }
    const st = r.status;
    if (st === 'voucher') UKX.every(() => {
      const el = UKX.$('#vc-left');
      if (left(r) <= 0) { r.status = 'expired'; UKX.save(); return UKX.rerender(); }
      if (reg(e).status !== 'voucher') return UKX.rerender();
      if (el) { el.textContent = mmss(left(r)); el.parentNode.classList.toggle('soon', left(r) < 120000); }
    }, 1000);
    const html = `${UKX.nav(T('礼品凭证', 'Gift voucher'), { back, dark: true })}
      <div class="vc-wrap">
        ${UKX.isOffline() && st === 'voucher' ? `<div class="notice warn">${icon('wifioff')}<div>${T('当前离线：凭证需联网核销，状态以服务器确认为准。', 'You’re offline: redemption needs a connection and is only final once the server confirms.')}</div></div>` : ''}
        <div class="ticket ${st}">
          <div class="tk-head"><span class="eyebrow light">UK City Experience · ${T('一次性凭证', 'One-time voucher')}</span><h2>${esc(C(e.gift) || C(e.name))}</h2><p>${esc(C(e.name))}</p></div>
          <div class="tk-perf"></div>
          <div class="tk-body">
            <div class="tk-qr">${UKX.qr(r.code)}${st === 'redeemed' ? `<div class="stampmark ok"><b>${T('已领取', 'COLLECTED')}</b><span>${UKX.fmtDT(new Date(r.redeemedAt).toISOString())}</span></div>` : st === 'expired' ? `<div class="stampmark bad"><b>${T('已过期', 'EXPIRED')}</b><span>${T('库存已释放', 'Stock released')}</span></div>` : ''}</div>
            <div class="tk-code mono">${r.code}</div>
            ${st === 'voucher' ? `<div class="tk-timer">${icon('clock')}${T('有效期剩余', 'Valid for')} <b id="vc-left">${mmss(left(r))}</b></div><p class="tk-hint">${T('请向礼品台工作人员出示此二维码', 'Show this code to staff at the gift desk')}</p>`
              : st === 'redeemed' ? `<p class="tk-hint">${T('核销人员', 'Redeemed by')}: ${esc(r.operator)} · ${T('感谢参与！', 'Thank you for joining!')}</p>`
              : `<p class="tk-hint">${T('凭证已超过 15 分钟有效期，礼品库存已释放给其他参与者。', 'This voucher passed its 15-minute validity and the gift was released.')}</p>`}
          </div>
          <div class="tk-foot"><div><small>${T('持有人', 'Holder')}</small><b>${esc(r.name)}</b></div><div><small>${T('打卡时间', 'Checked in')}</small><b>${UKX.fmtTime(new Date(r.checkedAt).toISOString())}</b></div><div><small>${T('地点', 'Desk')}</small><b>${T('北露台', 'N. Terrace')}</b></div></div>
        </div>
        ${st === 'voucher' ? `<a class="btn block brass" href="${L('/staff')}">${icon('scan')}${T('演示：切换到工作人员核销台', 'Demo: switch to staff redemption desk')}</a><button class="btn block ghost light" data-act="expireNow" data-arg="${e.id}">${T('演示：让凭证立即过期', 'Demo: expire this voucher now')}</button>`
          : st === 'expired' ? `<button class="btn block brass" data-act="recheck" data-arg="${e.id}">${T('重新打卡获取凭证', 'Check in again')}</button>`
          : `<a class="btn block brass" href="${L('/quest')}">${icon('trophy')}${T('继续探索：收集城市印记', 'Keep exploring: collect London Stamps')}</a>${!S.user ? `<a class="btn block ghost light" href="${L('/login')}">${T('注册账户保存记录（可选）', 'Create an account to keep this (optional)')}</a>` : ''}${S.flags.shop ? `<a class="btn block ghost light" href="${L('/shop')}">${T('逛逛文创商城', 'Visit the City Shop')}</a>` : ''}`}
        <p class="vc-note">${T('凭证仅可核销一次；重复扫码将返回原结果。', 'Single use only. Scanning again returns the original result.')}</p>
      </div>`;
    return { html, cls: 'darkview' };
  }
  A.expireNow = (id) => { S.regs[id].exp = Date.now() - 1; S.regs[id].status = 'expired'; UKX.save(); UKX.rerender(); UKX.toast(T('凭证已过期，库存已释放', 'Voucher expired, stock released')); };
  A.recheck = (id) => { const r = S.regs[id]; r.status = 'registered'; delete r.code; UKX.save(); UKX.go(`/event/${id}/checkin`); };

  V.notfound = () => ({ html: `${UKX.nav(T('页面未找到', 'Page not found'))}${UKX.empty('compass', T('我们似乎迷路了', 'We seem to be lost'), T('该页面不存在或已下线。', 'This page doesn’t exist or was unpublished.'), `<a class="btn" href="${L('/')}">${T('返回首页', 'Back to Home')}</a>`)}` });
  UKX.evCard = evCard; UKX.evWhen = evWhen; UKX.artOf = art;
})();
