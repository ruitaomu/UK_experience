/* Account (WEB-04), favourites, orders, coupons, settings, partnership (BIZ-01) */
(function () {
  const UKX = window.UKX, { T, C, esc, icon, L, S, D } = UKX, V = UKX.views, A = UKX.actions, F = UKX.forms;
  const row = (href, ic, label, sub, right) => `<a class="row" href="${L(href)}"><i>${icon(ic)}</i><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span>${right || ''}${icon('chev')}</a>`;
  const myEvents = () => D.events.filter((e) => S.regs[e.id]);

  V.me = ([sub]) => {
    if (sub === 'favourites') return favs();
    if (sub === 'orders') return orders();
    if (sub === 'coupons') return coupons();
    if (sub === 'settings') return settings();
    const u = S.user, nf = S.favs.length, ne = myEvents().length;
    const html = `<header class="me-head">${u ? `<div class="avatar">${esc(u.name.slice(0, 1).toUpperCase())}</div><div><h1>${esc(u.name)}</h1><p>${esc(u.email)}</p></div>`
        : `<div class="avatar ghost">${icon('user')}</div><div><h1>${T('欢迎，访客', 'Welcome, guest')}</h1><p>${T('无需登录即可浏览与报名', 'Browse and book without signing in')}</p></div>`}
      ${u ? '' : `<a class="btn brass sm" href="${L('/login')}">${T('登录 / 注册', 'Sign in')}</a>`}</header>
      <div class="tiles"><a href="${L('/events/mine')}"><b>${ne}</b><span>${T('活动', 'Events')}</span></a><a href="${L('/me/favourites')}"><b>${nf}</b><span>${T('收藏', 'Saved')}</span></a><a href="${L('/quest')}"><b>${S.stamps.length}</b><span>${T('印记', 'Stamps')}</span></a><a href="${L('/me/coupons')}"><b>${S.coupons.length}</b><span>${T('优惠券', 'Coupons')}</span></a></div>
      <div class="pad">
      ${!u && (ne || nf) ? `<div class="notice brass slim">${icon('info')}<div>${T('当前记录仅保存在本机。登录后可跨设备同步并长期保存。', 'Your records live on this device only. Sign in to sync and keep them.')}</div></div>` : ''}
      <div class="list card">
        ${row('/events/mine', 'calendar', T('我的活动', 'My events'), T('报名、凭证与核销记录', 'Bookings, vouchers and records'))}
        ${row('/me/favourites', 'heart', T('我的收藏', 'Saved places'))}
        ${S.flags.shop ? row('/me/orders', 'bag', T('我的订单', 'My orders'), S.orders.length ? T(`${S.orders.length} 笔订单`, `${S.orders.length} order(s)`) : '') : ''}
      </div>
      <div class="list card">
        ${row('/me/coupons', 'coupon', T('优惠券', 'Coupons'), '', UKX.ptag('P2'))}
        ${row('/quest', 'trophy', T('城市印记', 'London Stamps'), T('游戏化探索', 'Gamified discovery'), UKX.ptag('P2'))}
        ${row('/offline', 'download', T('离线内容', 'Offline packs'), '', UKX.ptag('P2'))}
        ${row('/ai', 'spark', T('AI 识别与讲解', 'AI recognition & guide'), '', UKX.ptag('P2'))}
      </div>
      <div class="list card">
        ${row('/services', 'train', T('城市服务', 'City services'), T('天气与 TfL 交通', 'Weather & TfL'))}
        ${row('/partner', 'building', T('商务合作', 'Partnerships'), T('机构、酒店与商家', 'Institutions, hotels & merchants'))}
        ${row('/me/settings', 'sliders', T('设置与隐私', 'Settings & privacy'), T('语言、通知、数据', 'Language, notifications, data'))}
        ${row('/guide', 'flag', T('演示导览', 'Demo guide'), T('按 P0 / P1 / P2 浏览全部流程', 'Every flow by P0 / P1 / P2'))}
      </div>
      ${u ? `<button class="btn block ghost" data-act="logout">${icon('logout')}${T('退出登录', 'Sign out')}</button>` : ''}
      <p class="prov center">v0.1 prototype · Europe/London · GBP</p></div>`;
    return { html, tab: 'me' };
  };
  A.logout = () => { S.user = null; UKX.save(); UKX.rerender(); UKX.toast(T('已退出，敏感本地数据已清理', 'Signed out — sensitive local data cleared'), 'ok'); };

  /* ----- login: email + one-time code ----- */
  V.login = () => {
    const u = UKX.ui;
    if (S.user) return V.me([]);
    if (u.step === 2) return { html: `${UKX.nav(T('输入验证码', 'Enter your code'), { back: '/me' })}<div class="pad center"><div class="seal brass">${icon('mail')}</div>
      <h2 class="serif">${T('请查收邮件', 'Check your inbox')}</h2><p class="muted">${T('6 位验证码已发送至', 'We sent a 6-digit code to')} <b>${esc(u.email)}</b></p>
      <form data-form="loginCode"><label class="field big"><input name="code" inputmode="numeric" maxlength="6" placeholder="• • • • • •" autocomplete="one-time-code" aria-label="code"><em class="err"></em></label>
      <p class="muted xs">${T('演示：输入任意 6 位数字即可', 'Demo: any 6 digits will do')}</p><button class="btn block red" type="submit">${T('验证并登录', 'Verify & sign in')}</button></form>
      <button class="linkrow" data-act="loginBack">${icon('refresh')}<span>${T('更换邮箱或重新发送', 'Use another email or resend')}</span></button></div>` };
    return { html: `${UKX.nav(T('登录 / 注册', 'Sign in'), { back: '/me' })}<div class="pad">
      <div class="login-hero">${UKX.crest('#13233f')}<h2 class="serif">${T('一个邮箱，即可开始', 'All you need is an email')}</h2><p class="muted">${T('无需密码。我们会向您发送一次性验证码。', 'No password. We’ll email you a one-time code.')}</p></div>
      <form data-form="loginEmail" novalidate><label class="field"><span>${T('邮箱', 'Email')}</span><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com"><em class="err"></em></label>
      <button class="btn block red" type="submit">${T('发送验证码', 'Email me a code')}</button></form>
      <div class="st-or"><span>${T('其他方式', 'Other options')}</span></div>
      <div class="alt-login">${[[T('手机号', 'Phone'), 'user'], ['Google', 'globe'], ['Apple', 'lock'], [T('微信', 'WeChat'), 'qr']].map((x) => `<button disabled>${icon(x[1])}<span>${x[0]}</span><em>${T('待评估', 'TBC')}</em></button>`).join('')}</div>
      <p class="muted xs center">${T('登录即表示同意服务条款与隐私政策。匿名用户仍可浏览全部公开内容。', 'By signing in you accept the Terms and Privacy Policy. Guests can still browse all public content.')}</p></div>` };
  };
  F.loginEmail = (d, form) => {
    if (!/^\S+@\S+\.\S+$/.test(d.email)) { const f = form.querySelector('.field'); f.classList.add('bad'); f.querySelector('.err').textContent = T('请输入有效的邮箱地址', 'Please enter a valid email'); return; }
    UKX.ui.email = d.email.trim(); UKX.ui.step = 2; UKX.rerender();
  };
  A.loginBack = () => { UKX.ui.step = 1; UKX.rerender(); };
  F.loginCode = (d, form) => {
    if (!/^\d{6}$/.test(d.code)) { const f = form.querySelector('.field'); f.classList.add('bad'); f.querySelector('.err').textContent = T('请输入 6 位数字验证码', 'Enter the 6-digit code'); return; }
    const email = UKX.ui.email, nm = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    S.user = { email, name: nm }; UKX.save(); UKX.toast(T('登录成功，欢迎回来', 'Signed in — welcome'), 'ok'); UKX.actions.back('/me');
  };

  function favs() {
    const at = D.attractions.filter((a) => S.favs.includes(a.id)), ev = D.events.filter((e) => S.favs.includes('ev:' + e.id));
    return { html: `${UKX.nav(T('我的收藏', 'Saved'), { back: '/me' })}${at.length + ev.length ? `<div class="pad stack">
      ${at.map((a) => `<a class="mini-ev link" href="${L('/attraction/' + a.id)}"><div class="art">${UKX.artOf(a.art)}</div><div><b>${esc(C(a.name))}</b><small>${C(a.area)}</small><small>${esc(C(a.hours))}</small></div>${icon('chev')}</a>`).join('')}
      ${ev.map((e) => `<a class="mini-ev link" href="${L('/event/' + e.id)}"><div class="art">${UKX.artOf(e.art)}</div><div><b>${esc(C(e.name))}</b><small>${UKX.evWhen(e)}</small><small>${esc(C(e.venue))}</small></div>${icon('chev')}</a>`).join('')}</div>`
      : UKX.empty('heart', T('还没有收藏', 'Nothing saved yet'), T('在景点或活动页点击 ♡ 即可收藏。', 'Tap ♡ on any sight or event to save it.'), `<a class="btn" href="${L('/explore')}">${T('去探索', 'Explore')}</a>`)}` };
  }
  function orders() {
    return { html: `${UKX.nav(T('我的订单', 'My orders'), { back: '/me' })}${S.orders.length ? `<div class="pad stack">${S.orders.map((o) => { const st = UKX.ordStatus(o), p = D.find('products', o.items[0].id); return `<a class="mini-ev link" href="${L('/order/' + o.id)}"><div class="art">${UKX.pArt(p)}</div><div><b>${esc(C(p.name))}${o.items.length > 1 ? T(` 等 ${o.items.length} 件`, ` +${o.items.length - 1} more`) : ''}</b><small class="mono">${o.id} · ${UKX.gbp(o.t.total)}</small><small><span class="chip ${st[1]} sm">${st[0]}</span></small></div>${icon('chev')}</a>`; }).join('')}</div>`
      : UKX.empty('bag', T('暂无订单', 'No orders yet'), '', `<a class="btn" href="${L('/shop')}">${T('去逛逛', 'Browse the shop')}</a>`)}` };
  }
  function coupons() {
    const all = Object.keys(D.couponDefs);
    return { html: `${UKX.nav(T('优惠券', 'Coupons') + ' ' + UKX.ptag('P2'), { back: '/me' })}<div class="pad stack">
      ${all.map((k) => { const c = D.couponDefs[k], has = S.coupons.includes(k), locked = k === 'STAMPS3' && !has; return `<div class="coupon ${has ? '' : 'dim'}"><div class="cp-l"><b>${C(c.off)}</b></div><div class="cp-r"><span class="eyebrow">${k}</span><b>${C(c.title)}</b><small>${T('有效期至', 'Valid to')} ${c.exp}${c.partner ? ' · ' + T('到店出示', 'show in store') : ''}</small>
        ${has ? `<a class="btn sm" href="${L(c.partner ? '/explore' : '/shop')}">${T('去使用', 'Use')}</a>` : locked ? `<a class="btn sm ghost" href="${L('/quest')}">${T('集 3 枚印记解锁', 'Collect 3 stamps')}</a>` : `<button class="btn sm red" data-act="claim" data-arg="${k}">${T('领取', 'Claim')}</button>`}</div></div>`; }).join('')}
      <p class="prov">${T('优惠券为 P2 增强功能：支持活动奖励、新人礼与合作商家券。', 'Coupons are a P2 enhancement: event rewards, welcome offers and partner vouchers.')}</p></div>` };
  }

  const sw = (on, act, arg) => `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-act="${act}" data-arg="${arg || ''}"><i></i></button>`;
  UKX.sw = sw;
  function settings() {
    const c = S.consent || {};
    return { html: `${UKX.nav(T('设置与隐私', 'Settings & privacy'), { back: '/me' })}<div class="pad">
      <h2 class="h-sub first">${T('语言', 'Language')}</h2>
      <div class="seg wide"><button class="${S.lang === 'zh' ? 'on' : ''}" data-act="setLang" data-arg="zh">简体中文</button><button class="${S.lang === 'en' ? 'on' : ''}" data-act="setLang" data-arg="en">English</button></div>
      <p class="muted xs">${T('中英文拥有独立链接；时间按伦敦时间显示，货币为英镑。', 'Each language has its own URL. Times are shown in London time, prices in GBP.')}</p>
      <h2 class="h-sub">${T('通知', 'Notifications')} ${UKX.ptag('P2')}</h2>
      <div class="list card"><div class="row"><i>${icon('bell')}</i><span><b>${T('推送通知', 'Push notifications')}</b><small>${T('活动提醒、凭证即将过期', 'Event reminders, expiring vouchers')}</small></span>${sw(S.push === true, 'togglePush')}</div>
        <div class="row"><i>${icon('mail')}</i><span><b>${T('邮件提醒', 'Email reminders')}</b><small>${T('不支持推送时的替代方式', 'The fallback where push isn’t supported')}</small></span>${sw(S.mail !== false, 'toggleSet', 'mail')}</div></div>
      <p class="muted xs">${T('iOS 需先“添加到主屏幕”后才可接收 Web 推送。', 'On iOS, Web Push requires adding the app to your Home Screen first.')}</p>
      <h2 class="h-sub">${T('隐私', 'Privacy')}</h2>
      <div class="list card"><div class="row"><i>${icon('shield')}</i><span><b>${T('必要 Cookie', 'Essential cookies')}</b><small>${T('保障登录、报名与核销', 'Needed for sign-in, booking and redemption')}</small></span><em class="always">${T('始终开启', 'Always on')}</em></div>
        <div class="row"><i>${icon('chart')}</i><span><b>${T('统计分析', 'Analytics')}</b><small>${T('匿名访问统计，帮助我们改进', 'Anonymous usage statistics')}</small></span>${sw(c.analytics, 'toggleConsent')}</div>
        <div class="row"><i>${icon('pin')}</i><span><b>${T('位置信息', 'Location')}</b><small>${T('仅在打卡时单次使用，不持续采集', 'Used once at check-in, never tracked')}</small></span><em class="always">${T('按需询问', 'Ask each time')}</em></div></div>
      <h2 class="h-sub">${T('我的数据', 'My data')}</h2>
      <div class="list card"><button class="row" data-act="exportData"><i>${icon('download')}</i><span><b>${T('导出我的数据', 'Export my data')}</b></span>${icon('chev')}</button>
        <button class="row" data-act="clearCache"><i>${icon('refresh')}</i><span><b>${T('清除本地缓存', 'Clear local cache')}</b><small>${T('离线包与缓存内容', 'Offline packs and cached content')}</small></span>${icon('chev')}</button>
        <button class="row danger" data-act="delAcct"><i>${icon('trash')}</i><span><b>${S.user ? T('注销账户', 'Delete my account') : T('清除本机全部记录', 'Erase all records on this device')}</b><small>${T('删除个人资料、收藏与活动记录', 'Removes profile, saved items and event history')}</small></span>${icon('chev')}</button></div>
      <h2 class="h-sub">${T('关于', 'About')}</h2>
      <div class="list card"><button class="row" data-act="checkUpdate"><i>${icon('info')}</i><span><b>${T('版本', 'Version')} 0.1.0</b><small>${T('点击检查更新', 'Tap to check for updates')}</small></span>${icon('chev')}</button></div>
      <p class="prov">${T('依据 UK GDPR / PECR：非必要追踪需事先取得同意。', 'Under UK GDPR / PECR, non-essential tracking needs prior consent.')}</p></div>` };
  }
  A.toggleSet = (k) => { S[k] = S[k] === false; UKX.save(); UKX.rerender(); };
  A.toggleConsent = () => { S.consent = { analytics: !(S.consent && S.consent.analytics) }; UKX.save(); UKX.rerender(); };
  A.togglePush = () => {
    if (S.push === true) { S.push = false; UKX.save(); return UKX.rerender(); }
    UKX.askPerm('push', () => { S.push = true; UKX.save(); UKX.rerender(); UKX.later(() => UKX.notify(T('活动提醒', 'Event reminder'), T('特拉法加广场新春城市探索日将于明天 11:00 开始。', 'Trafalgar Square Discovery Day starts tomorrow at 11:00.')), 900); },
      () => { S.push = 'denied'; S.mail = true; UKX.save(); UKX.rerender(); UKX.toast(T('未开启推送 · 已改为邮件提醒', 'Push is off — we’ll email reminders instead')); });
  };
  UKX.notify = (title, body) => {
    const el = document.createElement('div'); el.className = 'push';
    el.innerHTML = `<i>${UKX.crest('#f6f1e6')}</i><div><small>UK CITY EXPERIENCE · ${T('现在', 'now')}</small><b>${title}</b><span>${body}</span></div>`;
    UKX.$('#toasts').appendChild(el); setTimeout(() => el.classList.add('out'), 4200); setTimeout(() => el.remove(), 4700);
  };
  A.exportData = () => UKX.toast(T('导出请求已提交，将通过邮件发送（演示）', 'Export requested — we’ll email it to you (demo)'), 'ok');
  A.clearCache = () => { S.packs = {}; UKX.save(); UKX.toast(T('本地缓存已清除', 'Local cache cleared'), 'ok'); };
  A.checkUpdate = () => UKX.showUpdate && UKX.showUpdate();
  A.delAcct = () => UKX.sheet(`<h3>${T('确定删除？', 'Are you sure?')}</h3><p>${T('您的资料、收藏、报名与凭证记录将被永久删除，且无法恢复。未完成的订单仍会按法规要求保留必要记录。', 'Your profile, saved items, bookings and vouchers will be permanently deleted. Records required by law for open orders are retained.')}</p>
    <div class="dialog-btns"><button data-act="closeSheet">${T('取消', 'Cancel')}</button><button class="strong danger" data-act="delAcctOk">${T('永久删除', 'Delete forever')}</button></div>`, { dialog: true });
  A.delAcctOk = () => { UKX.closeSheet(); UKX.reset(); };

  /* ----- partnership (BIZ-01) ----- */
  V.partner = () => {
    const u = UKX.ui;
    if (u.done) return { html: `${UKX.nav(T('商务合作', 'Partnerships'), { back: '/me' })}<div class="pad center"><div class="seal ok">${icon('check')}</div><h2 class="serif">${T('申请已提交', 'Application received')}</h2>
      <p class="muted">${T('我们的商务团队将在 3 个工作日内与您联系。', 'Our partnerships team will be in touch within 3 working days.')}</p>
      <div class="card kv"><div><span>${T('申请编号', 'Reference')}</span><b class="mono">${u.done.ref}</b></div><div><span>${T('公司', 'Company')}</span><b>${esc(u.done.company)}</b></div><div><span>${T('状态', 'Status')}</span><b><span class="chip brass sm">${T('待审核', 'Pending review')}</span></b></div></div>
      <a class="btn block" href="${L('/')}">${T('返回首页', 'Back to Home')}</a><a class="linkrow" href="${L('/admin')}">${icon('chart')}<span>${T('演示：在管理后台查看该线索', 'Demo: see this lead in the admin console')}</span>${icon('chev')}</a></div>` };
    const cats = [[T('文化机构 / 博物馆', 'Cultural institution / museum'), 'culture'], [T('酒店与住宿', 'Hotel & accommodation'), 'hotel'], [T('餐饮与零售商家', 'Food, drink & retail'), 'merchant'], [T('活动主办方', 'Event organiser'), 'event'], [T('其他', 'Other'), 'other']];
    return { html: `${UKX.nav(T('商务合作', 'Partnerships'), { back: '/me' })}
      <div class="biz-hero"><div class="art">${UKX.art('dome', 'dusk', ['shard', 'bus'])}</div><div><span class="eyebrow light">${T('携手合作', 'Work with us')}</span><h2>${T('让更多旅人，遇见您的伦敦', 'Bring more visitors to your London')}</h2></div></div>
      <div class="pad"><div class="props"><div>${icon('calendar')}<b>${T('活动联办', 'Co-hosted events')}</b><small>${T('报名、打卡、核销一站式', 'Booking to redemption, end-to-end')}</small></div><div>${icon('globe')}<b>${T('双语触达', 'Bilingual reach')}</b><small>${T('在英华人与赴英游客', 'UK-based Chinese & visitors')}</small></div><div>${icon('chart')}<b>${T('数据回传', 'Clear reporting')}</b><small>${T('渠道与转化可衡量', 'Measurable channels')}</small></div></div>
      <h2 class="h-sub">${T('合作申请', 'Apply to partner')}</h2>
      <form data-form="partner" novalidate>
        <label class="field"><span>${T('公司 / 机构名称', 'Company / organisation')} *</span><input name="company" autocomplete="organization"><em class="err"></em></label>
        <div class="field-row"><label class="field"><span>${T('联系人', 'Contact name')} *</span><input name="contact" autocomplete="name"><em class="err"></em></label><label class="field"><span>${T('电话', 'Phone')}</span><input name="phone" type="tel" inputmode="tel" placeholder="+44"></label></div>
        <label class="field"><span>${T('工作邮箱', 'Work email')} *</span><input name="email" type="email" inputmode="email" autocomplete="email"><em class="err"></em></label>
        <label class="field"><span>${T('网站', 'Website')}</span><input name="site" type="url" inputmode="url" placeholder="https://"></label>
        <div class="field-row"><label class="field"><span>${T('城市', 'City')}</span><select name="city">${D.cities.map((c) => `<option>${C(c.name)}</option>`).join('')}</select></label>
          <label class="field"><span>${T('合作类别', 'Category')}</span><select name="cat">${cats.map((c) => `<option value="${c[1]}">${c[0]}</option>`).join('')}</select></label></div>
        <label class="field"><span>${T('需求说明', 'Tell us what you have in mind')} *</span><textarea name="msg" rows="4" placeholder="${T('例如：希望在春节期间联合举办一场城市探索活动…', 'e.g. We’d like to co-host a city trail over the Lunar New Year…')}"></textarea><em class="err"></em></label>
        <label class="field file"><span>${T('附件（可选）', 'Attachment (optional)')}</span><input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png" data-input="fileCheck"><small>${T('支持 PDF / JPG / PNG，不超过 10MB；上传后将进行安全检查。', 'PDF, JPG or PNG up to 10 MB. Files are security-scanned.')}</small><em class="err"></em></label>
        <label class="check"><input type="checkbox" name="agree"><span>${T('我同意为处理本次申请之目的使用以上信息。', 'I agree to my details being used to handle this enquiry.')} *</span></label>
        <button class="btn block red" type="submit">${T('提交申请', 'Submit application')}</button>
      </form></div>` };
  };
  A.fileCheck = (v, el) => {
    const f = el.files[0], lab = el.closest('label'); let m = '';
    if (f && !/\.(pdf|jpe?g|png)$/i.test(f.name)) m = T('文件类型不支持', 'Unsupported file type');
    else if (f && f.size > 10 * 1024 * 1024) m = T('文件超过 10MB', 'File is larger than 10 MB');
    lab.classList.toggle('bad', !!m); lab.querySelector('.err').textContent = m; if (m) el.value = '';
  };
  F.partner = (d, form) => {
    let ok = true, first;
    const err = (n, m) => { const f = form.querySelector(`[name=${n}]`).closest('label'); f.classList.toggle('bad', !!m); f.querySelector('.err').textContent = m || ''; if (m) { ok = false; first = first || f; } };
    err('company', d.company.trim() ? '' : T('请填写公司名称', 'Please enter a company name'));
    err('contact', d.contact.trim() ? '' : T('请填写联系人', 'Please enter a contact name'));
    err('email', /^\S+@\S+\.\S+$/.test(d.email) ? '' : T('请输入有效的邮箱地址', 'Please enter a valid email'));
    err('msg', d.msg.trim().length >= 10 ? '' : T('请至少填写 10 个字的需求说明', 'Please tell us a little more (10+ characters)'));
    if (ok && !d.agree) { form.querySelector('[name=agree]').closest('label').classList.add('bad'); return UKX.toast(T('请勾选同意条款', 'Please tick the consent box'), 'bad'); }
    if (!ok) return first.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (UKX.isOffline()) return UKX.toast(T('网络不可用，申请尚未提交', 'You’re offline — application NOT submitted'), 'bad');
    const lead = { ref: 'BIZ-' + String(Date.now()).slice(-5), company: d.company.trim(), contact: d.contact.trim(), email: d.email, cat: d.cat, city: d.city, msg: d.msg.trim(), at: Date.now() };
    S.leads.unshift(lead); UKX.save(); UKX.ui.done = lead; UKX.render();
  };
})();
