/* Boot: chrome (offline bar, consent, demo controls, desktop aside), PWA registration */
(function () {
  const UKX = window.UKX, { T, icon, L, S } = UKX, A = UKX.actions, $ = UKX.$;

  UKX.chrome = () => {
    const r = UKX.route(), off = UKX.isOffline(), internal = /^(staff|admin)/.test(r.key);
    const nb = $('#netbar');
    nb.hidden = !off;
    if (off) nb.innerHTML = `${icon('wifioff')}<span>${T('当前离线 · 显示缓存内容，提交类操作需联网', 'You’re offline · showing cached content; submissions need a connection')}</span><button data-act="retryNet">${T('重试', 'Retry')}</button>`;
    $('#demo-fab').textContent = T('演示', 'DEMO');
    const c = $('#consent');
    c.hidden = S.consent !== null || internal || r.name !== 'home';
    if (!c.hidden) c.innerHTML = `<b>${T('关于 Cookie', 'A word about cookies')}</b><p>${T('我们使用必要 Cookie 保障网站运行。经您同意后，才会启用匿名统计以改进体验。', 'We use essential cookies to make this site work. With your consent we’ll also use anonymous analytics to improve it.')}</p>
      <div><button class="btn sm ghost light" data-act="consent" data-arg="0">${T('仅必要', 'Essential only')}</button><button class="btn sm brass" data-act="consent" data-arg="1">${T('接受统计', 'Accept analytics')}</button></div>`;
    $('#aside').innerHTML = `<div class="as-brand">${UKX.crest('#d9bd85')}<div><h1>UK City Experience</h1><p class="as-sub">${T('英国城市文旅生活平台 · 可点击原型', 'UK city culture & travel · clickable prototype')}</p></div></div>
      <p class="as-intro">${T('本原型以手机竖屏为主要体验，覆盖 PRD V2.0 的 P0 / P1 / P2 用户流程。所有数据均为本地模拟，不涉及后端。点击下列条目可直达对应流程。', 'A portrait-mobile prototype covering the P0 / P1 / P2 journeys in PRD V2.0. All data is simulated locally with no back end. Pick any item to jump straight in.')}</p>
      ${UKX.guideHtml()}
      <div class="as-ctl"><button class="btn sm brass" data-act="demoPanel">${icon('sliders')}${T('演示控制面板', 'Demo controls')}</button><button class="btn sm ghost" data-act="setLang" data-arg="${S.lang === 'zh' ? 'en' : 'zh'}">${icon('globe')}${S.lang === 'zh' ? 'English' : '中文'}</button></div>
      <p class="as-note">${T('提示：用手机打开同一链接可获得最佳体验。原型状态保存在浏览器本地，可在控制面板中重置。', 'Tip: open the same link on a phone for the best experience. State is kept in your browser and can be reset from the controls.')}</p>`;
  };

  A.consent = (v) => { S.consent = { analytics: v === '1' }; UKX.save(); UKX.chrome(); };
  A.retryNet = () => { if (UKX.isOffline()) UKX.toast(T('仍未连接，请稍后再试', 'Still offline — please try again shortly'), 'bad'); else UKX.render(true); };
  A.flag = (k) => {
    S.flags[k] = !S.flags[k]; UKX.save();
    const open = !$('#sheet').hidden && $('.demo-links');
    UKX.render(true);
    if (open) A.demoPanel();
    if (k === 'offline') UKX.toast(S.flags.offline ? T('已模拟断网', 'Simulating offline') : T('网络已恢复', 'Back online'), S.flags.offline ? 'bad' : 'ok');
  };

  A.demoPanel = () => {
    const row = (k, ic, t, s) => `<div class="row"><i>${icon(ic)}</i><span><b>${t}</b><small>${s}</small></span>${UKX.sw(S.flags[k], 'flag', k)}</div>`;
    UKX.sheet(`<h3 class="sheet-title">${T('演示控制面板', 'Demo controls')}</h3><p class="muted sm">${T('用于向客户展示各种状态，不属于正式产品界面。', 'For walking clients through each state — not part of the real product UI.')}</p>
      <div class="demo-h">${T('模拟状态', 'Simulate')}</div>
      <div class="list">${row('offline', 'wifioff', T('断网 / 弱网', 'Offline / weak signal'), T('提交、核销、支付将显示“未确认”', 'Submissions, redemption and payment show “not confirmed”'))}
        ${row('nostock', 'gift', T('礼品库存耗尽', 'Gifts out of stock'), T('打卡时最后一步锁定库存失败', 'Stock reservation fails at check-in'))}
        ${row('shop', 'bag', T('启用商城入口', 'Shop enabled'), T('关闭后隐藏底部导航与首页商城', 'When off, the shop is hidden from tabs and Home'))}</div>
      <div class="demo-h">${T('快速进入', 'Jump to')}</div>
      <div class="demo-links">
        <a href="${L('/event/trafalgar?src=poster-qr')}">${icon('qr')}${T('扫海报二维码进入', 'Poster QR entry')}</a>
        <a href="${L('/staff')}">${icon('scan')}${T('工作人员核销台', 'Staff desk')}</a>
        <a href="${L('/admin')}">${icon('chart')}${T('管理后台', 'Admin console')}</a>
        <a href="${L('/guide')}">${icon('flag')}${T('演示导览', 'Demo guide')}</a>
        <button data-act="demoUpdate">${icon('refresh')}${T('模拟新版本', 'New version')}</button>
        <button data-act="demoPush">${icon('bell')}${T('模拟推送', 'Send a push')}</button>
      </div>
      <button class="btn block ghost" data-act="demoReset">${icon('trash')}${T('重置全部演示数据', 'Reset all demo data')}</button>`);
  };
  A.demoReset = () => UKX.reset();
  A.demoPush = () => { UKX.closeSheet(); UKX.notify(T('凭证即将过期', 'Your voucher expires soon'), T('您的礼品凭证将在 3 分钟后失效，请尽快前往礼品台。', 'Your gift voucher expires in 3 minutes — please head to the gift desk.')); };
  A.demoUpdate = () => { UKX.closeSheet(); UKX.showUpdate(); };

  /* PWA-03: prompt to refresh, never force it mid-operation */
  UKX.showUpdate = () => {
    if (/checkin|^pay|^staff|register/.test(UKX.route().key)) return UKX.toast(T('有新版本 · 将在当前操作完成后提示刷新', 'Update available — we’ll prompt once you’ve finished'));
    if ($('.update')) return;
    const el = document.createElement('div'); el.className = 'update';
    el.innerHTML = `${icon('refresh')}<span>${T('新版本已就绪', 'A new version is ready')}</span><button data-act="updLater">${T('稍后', 'Later')}</button><button data-act="updNow">${T('刷新', 'Refresh')}</button>`;
    $('#toasts').appendChild(el);
  };
  A.updLater = () => { const e = $('.update'); e && e.remove(); };
  A.updNow = () => { A.updLater(); UKX.render(); UKX.toast(T('已更新至最新版本 · 旧缓存已清理', 'Updated — old caches cleared'), 'ok'); };

  window.addEventListener('online', () => { UKX.render(true); UKX.toast(T('网络已恢复', 'Back online'), 'ok'); });
  window.addEventListener('offline', () => { UKX.render(true); UKX.toast(T('网络已断开', 'Connection lost'), 'bad'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden && !$('.dialog')) UKX.closeSheet(); });

  if (!location.hash || location.hash === '#') history.replaceState(null, '', `#/${S.lang}/`);
  UKX.render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
