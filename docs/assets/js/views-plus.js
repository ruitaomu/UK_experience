/* P2 previews (stamps, AI guide, offline packs) + staff desk, admin console, demo guide */
(function () {
  const UKX = window.UKX, { T, C, esc, icon, L, S, D } = UKX, V = UKX.views, A = UKX.actions, F = UKX.forms;
  const p2 = (zh, en) => `<div class="p2strip">${UKX.ptag('P2')}<span>${T(zh, en)}</span></div>`;

  /* ---------- QUEST: London Stamps ---------- */
  V.quest = () => {
    const n = S.stamps.length, tot = D.attractions.length;
    const lv = n >= 8 ? [T('荣誉伦敦人', 'Honorary Londoner'), 3] : n >= 5 ? [T('城市行家', 'City Connoisseur'), 2] : n >= 3 ? [T('探索者', 'Explorer'), 1] : [T('初来乍到', 'New Arrival'), 0];
    const ev = S.regs.trafalgar, tasks = [
      [T('在特拉法加广场活动完成核销', 'Collect your gift at Trafalgar Square'), ev && ev.status === 'redeemed', '/event/trafalgar'],
      [T('收藏 3 个景点', 'Save 3 sights'), S.favs.filter((f) => !f.startsWith('ev:')).length >= 3, '/explore'],
      [T('下载一个离线包', 'Download an offline pack'), Object.values(S.packs).includes('done'), '/offline'],
      [T('用 AI 识别一件展品', 'Identify an exhibit with AI'), !!S.aiUsed, '/ai']];
    const rewards = [[3, T('£5 商城优惠券', '£5 shop coupon'), 'coupon'], [5, T('限定数字徽章', 'Limited digital badge'), 'shield'], [8, T('“荣誉伦敦人”证书 + 抽奖资格', '“Honorary Londoner” certificate + prize draw'), 'trophy']];
    const html = `${UKX.nav(T('城市印记', 'London Stamps'), { back: '/', dark: true })}
      <div class="passport"><div class="pp-cover">${UKX.crest('#d9bd85')}<span class="eyebrow light">London Stamps · ${T('探索护照', 'Discovery Passport')}</span>
        <h2>${lv[0]}</h2><div class="pp-prog"><div class="bar gold"><i style="width:${(n / tot) * 100}%"></i></div><b>${n} / ${tot}</b></div>
        <p>${n >= tot ? T('您已集齐全部印记，了不起！', 'Every stamp collected. Splendid!') : T(`再收集 ${(n < 3 ? 3 : n < 5 ? 5 : 8) - n} 枚即可解锁下一份奖励`, `${(n < 3 ? 3 : n < 5 ? 5 : 8) - n} more to unlock your next reward`)}</p></div></div>
      <div class="pad">${p2('游戏化探索：到访景点即可盖章，集章换奖励。', 'Gamified discovery: collect a stamp at each sight and earn rewards.')}
      <div class="stamps">${D.attractions.map((a, i) => { const got = S.stamps.includes(a.id); return `<a class="stamp ${got ? 'got' : ''}" href="${L('/attraction/' + a.id)}" style="--r:${(i * 37) % 14 - 7}deg"><div class="st-in"><div class="art">${UKX.artOf(a.art)}</div>${got ? `<div class="postmark"><span>LONDON</span><b>${String(i + 1).padStart(2, '0')}</b><span>COLLECTED</span></div>` : `<div class="st-lock">${icon('pin')}</div>`}</div><small>${esc(C(a.name))}</small></a>`; }).join('')}</div>
      <h2 class="h-sub">${T('奖励阶梯', 'Rewards')}</h2>
      <div class="list card">${rewards.map((r) => `<div class="row ${n >= r[0] ? 'ok' : ''}"><i>${icon(r[2])}</i><span><b>${r[1]}</b><small>${T(`集满 ${r[0]} 枚印记`, `${r[0]} stamps`)}</small></span>${n >= r[0] ? `<span class="chip ok sm">${T('已解锁', 'Unlocked')}</span>` : `<span class="chip muted sm">${n}/${r[0]}</span>`}</div>`).join('')}</div>
      <h2 class="h-sub">${T('探索任务', 'Side quests')}</h2>
      <div class="list card">${tasks.map((t) => `<a class="row ${t[1] ? 'ok' : ''}" href="${L(t[2])}"><i>${icon(t[1] ? 'check' : 'flag')}</i><span><b>${t[0]}</b></span>${t[1] ? `<span class="chip ok sm">${T('完成', 'Done')}</span>` : icon('chev')}</a>`).join('')}</div>
      <p class="prov">${T('演示中在景点页点击“到此盖章”即可；正式版将结合现场二维码或定位验证。', 'In this demo, tap “Collect stamp” on a sight page. The live version verifies by on-site QR code or location.')}</p></div>`;
    return { html };
  };

  /* ---------- AI recognition & guide ---------- */
  const exhibit = (s) => {
    const body = { rosetta: `<path d="M62 150l8-96 30-18 34 8 12 30-6 80z" fill="#2c2a28"/><g stroke="#8d877d" stroke-width="1.4">${Array.from({ length: 13 }, (_, i) => `<path d="M${74 - i * 0.4} ${58 + i * 7}h${56 + (i % 3) * 5}" stroke-dasharray="${3 + (i % 4)} 2"/>`).join('')}</g>`,
      lewis: `<path d="M78 158h44l-4-22q10-10 6-30q8-4 4-18q-4-14-16-14q2-12-12-14q-14 2-12 14q-12 0-16 14q-4 14 4 18q-4 20 6 30z" fill="#efe2c4" stroke="#8a7550" stroke-width="2"/><path d="M90 84h20M94 96q6 5 12 0M92 76h3M105 76h3M86 126h28" stroke="#8a7550" stroke-width="2" fill="none"/>`,
      unknown: `<path d="M64 84h72l-6 50q-30 16-60 0zM70 84v-12h60v12M76 134l-6 26M124 134l6 26M100 142v20" fill="#4d6b5c" stroke="#27382f" stroke-width="3"/><path d="M76 100h48M80 112h40" stroke="#27382f" stroke-width="2" stroke-dasharray="6 3"/><path d="M64 88q-12 4-8 16M136 88q12 4 8 16" fill="none" stroke="#27382f" stroke-width="4"/>` }[s.id];
    return `<svg class="artsvg" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><rect width="200" height="200" fill="${s.art}"/><rect width="200" height="200" fill="#000" opacity=".25"/><ellipse cx="100" cy="100" rx="90" ry="80" fill="#fff" opacity=".12"/><rect x="40" y="160" width="120" height="8" fill="#000" opacity=".35"/>${body}</svg>`;
  };
  V.ai = () => {
    const u = UKX.ui, s = u.sid && D.aiSamples.find((x) => x.id === u.sid);
    let body;
    if (u.st === 'pick') body = `${u.denied ? `<div class="notice warn slim">${icon('camera')}<div>${T('未授权相机。您可以改为从相册上传照片。', 'Camera not allowed. You can upload a photo from your library instead.')}</div></div>` : ''}
      <p class="muted sm center">${u.denied ? T('演示：选择一张“相册照片”', 'Demo: choose a “library photo”') : T('演示：点击下方任一展品模拟拍照', 'Demo: tap an exhibit below to simulate taking a photo')}</p>
      <div class="ai-pick">${D.aiSamples.map((x) => `<button data-act="aiShoot" data-arg="${x.id}"><div class="art">${exhibit(x)}</div><span>${x.conf > 0.6 ? T('清晰照片', 'Clear shot') : T('模糊照片', 'Blurry shot')}</span></button>`).join('')}</div>`;
    else if (u.st === 'scan') {
      UKX.later(() => { u.st = 'res'; S.aiUsed = true; UKX.save(); UKX.rerender(); }, 1800);
      body = `<div class="ai-photo scan"><div class="art">${exhibit(s)}</div><div class="laser"></div></div><p class="center serif">${T('正在识别展品…', 'Identifying the exhibit…')}</p><p class="muted xs center">${T('提取视觉特征 · 匹配文物库', 'Extracting visual features · matching the collection')}</p>`;
    } else if (u.st === 'res' && s.conf > 0.6) body = `<div class="ai-photo"><div class="art">${exhibit(s)}</div><span class="conf ok">${T('置信度', 'Confidence')} ${Math.round(s.conf * 100)}%</span></div>
      <article class="ai-res"><span class="eyebrow">${C(s.meta)}</span><h2>${C(s.name)}</h2>
        <div class="player"><button class="play" data-act="aiPlay" aria-label="play">${icon(u.playing ? 'pause' : 'play')}</button><div><b>${T('语音讲解', 'Audio guide')} · 1:42</b><div class="bar"><i class="${u.playing ? 'playing' : ''}" style="width:${u.playing ? 100 : 8}%"></i></div></div>${icon('headphones')}</div>
        <p class="body">${C(s.text)}</p>
        <div class="cta-row"><button class="btn ghost" data-act="aiReset">${icon('camera')}${T('再拍一张', 'Scan another')}</button><button class="btn ghost" data-act="aiWrong">${T('识别有误？', 'Not right?')}</button></div></article>`;
    else if (u.st === 'res') body = `<div class="ai-photo"><div class="art">${exhibit(s)}</div><span class="conf bad">${T('置信度', 'Confidence')} ${Math.round(s.conf * 100)}%</span></div>
      <div class="notice warn">${icon('alert')}<div><b>${T('暂时无法确定这件展品', 'We’re not sure about this one')}</b><p>${T('照片可能过暗或角度偏斜。请重拍，或从下方选择最接近的一项。', 'The photo may be dark or at an angle. Retake it, or choose the closest match below.')}</p></div></div>
      <div class="list card">${s.alts.map((a) => `<button class="row" data-act="aiAlt">${icon('search')}<span><b>${C(a)}</b></span>${icon('chev')}</button>`).join('')}</div>
      <button class="btn block red" data-act="aiReset">${icon('camera')}${T('重新拍摄', 'Retake photo')}</button>`;
    else body = `<div class="ai-hero"><div class="ai-frame"><i></i><i></i><i></i><i></i>${icon('spark')}</div><h2 class="serif">${T('拍一拍，听展品讲故事', 'Snap an exhibit, hear its story')}</h2>
      <p class="muted">${T('对准博物馆中的展品拍照，AI 将识别并提供中英文讲解。', 'Photograph an exhibit and our AI will identify it and narrate its story in English or Chinese.')}</p></div>
      <button class="btn block red" data-act="aiCam">${icon('camera')}${T('拍照识别', 'Take a photo')}</button><button class="btn block ghost" data-act="aiUpload">${T('从相册上传', 'Upload from library')}</button>
      <p class="muted xs center">${icon('lock')}${T('照片仅用于本次识别，不会用于其他用途。', 'Photos are used for this identification only.')}</p>`;
    return { html: `${UKX.nav(T('AI 识别与讲解', 'AI guide'), { back: '/' })}<div class="pad">${p2('AI 识别为可选扩展：准确率、成本与照片保留策略需专项验证。', 'AI recognition is an optional extension: accuracy, cost and photo retention need dedicated validation.')}${body}</div>` };
  };
  A.aiCam = () => UKX.askPerm('camera', () => { UKX.ui.st = 'pick'; UKX.rerender(); }, () => { UKX.ui.st = 'pick'; UKX.ui.denied = true; UKX.rerender(); });
  A.aiUpload = () => { UKX.ui.st = 'pick'; UKX.ui.denied = true; UKX.rerender(); };
  A.aiShoot = (id) => { UKX.ui.sid = id; UKX.ui.st = 'scan'; UKX.rerender(); };
  A.aiReset = () => { UKX.ui = { st: 'pick' }; UKX.rerender(); };
  A.aiPlay = () => { UKX.ui.playing = !UKX.ui.playing; UKX.rerender(); };
  A.aiWrong = () => UKX.toast(T('感谢反馈，已记录（演示）', 'Thanks — feedback noted (demo)'), 'ok');
  A.aiAlt = () => UKX.toast(T('已记录您的选择，讲解内容筹备中（演示）', 'Selection noted — guide content coming soon (demo)'), 'ok');

  /* ---------- Offline packs ---------- */
  V.offline = () => {
    const used = D.packs.reduce((n, p) => n + (S.packs[p.id] === 'done' ? p.size : 0), 0), off = UKX.isOffline();
    return { html: `${UKX.nav(T('离线内容', 'Offline packs'), { back: '/me' })}<div class="pad">${p2('下载景点与任务包，弱网或无网时也能使用。', 'Download sight and task packs for use with poor or no signal.')}
      <div class="card storage"><div><span>${T('已用空间', 'Storage used')}</span><b>${used} MB</b></div><div class="bar"><i style="width:${Math.min(100, used * 2)}%"></i></div><small>${T('系统可能在空间不足时清除缓存，届时需重新下载。', 'Your device may clear cached data when space is low — you’d need to download again.')}</small></div>
      <div class="stack">${D.packs.map((p) => { const st = S.packs[p.id]; return `<div class="pack" id="pack-${p.id}"><div class="pk-ic">${icon(st === 'done' ? 'check' : 'download')}</div><div class="pk-b"><b>${C(p.name)}</b><small>${C(p.items)} · ${p.size} MB</small><div class="bar thin" ${st === 'done' || !st ? 'hidden' : ''}><i style="width:0%"></i></div></div>
        ${st === 'done' ? `<button class="btn sm ghost" data-act="packDel" data-arg="${p.id}">${T('删除', 'Remove')}</button>` : `<button class="btn sm" data-act="packGet" data-arg="${p.id}">${T('下载', 'Download')}</button>`}</div>`; }).join('')}</div>
      <h2 class="h-sub">${T('同步状态', 'Sync status')}</h2>
      <div class="list card"><div class="row"><i>${icon(off ? 'wifioff' : 'check')}</i><span><b>${off ? T('1 项任务进度待同步', '1 task update waiting to sync') : T('任务进度已全部同步', 'All progress is synced')}</b><small>${off ? T('联网后自动提交；在此之前不视为已完成', 'Will submit when back online — not counted as complete until then') : T('上次同步：刚刚', 'Last synced: just now')}</small></span></div></div>
      <p class="prov">${T('离线仅支持浏览与记录任务进度；报名、核销与支付必须联网完成。', 'Offline covers reading and task progress only. Booking, redemption and payment always need a connection.')}</p></div>` };
  };
  A.packGet = (id, btn) => {
    if (UKX.isOffline()) return UKX.toast(T('当前离线，无法下载', 'You’re offline — can’t download'), 'bad');
    const el = UKX.$('#pack-' + id), bar = el.querySelector('.bar'), fill = bar.querySelector('i'); let v = 0;
    bar.hidden = false; btn.disabled = true; btn.textContent = '0%';
    const iv = UKX.every(() => { v += 7 + Math.random() * 12; if (v >= 100) { clearInterval(iv); S.packs[id] = 'done'; UKX.save(); UKX.rerender(); return UKX.toast(T('离线包已就绪', 'Pack ready for offline use'), 'ok'); } fill.style.width = v + '%'; btn.textContent = Math.round(v) + '%'; }, 180);
  };
  A.packDel = (id) => { delete S.packs[id]; UKX.save(); UKX.rerender(); };

  /* ---------- STAFF redemption desk ---------- */
  const OP = 'Emma W. · #07';
  const findVoucher = (code) => {
    const ids = Object.keys(S.regs).filter((id) => S.regs[id].code && (!code || S.regs[id].code.toUpperCase() === code.toUpperCase()));
    return ids.sort((a, b) => (S.regs[a].status === 'voucher' ? -1 : 1) - (S.regs[b].status === 'voucher' ? -1 : 1))[0];
  };
  const logIt = (id, result) => { const r = S.regs[id] || {}; S.log.unshift({ at: Date.now(), ev: id, code: r.code || '—', name: r.name || '—', result, op: OP }); S.log = UKX.S.log = S.log.slice(0, 30); UKX.save(); };
  const resLabel = (k) => ({ ok: [T('核销成功', 'Redeemed'), 'ok'], dup: [T('重复扫码 · 返回原结果', 'Duplicate · original result'), 'navy'], expired: [T('凭证已过期', 'Expired'), 'bad'], unconfirmed: [T('未确认 · 未发放', 'Unconfirmed · not issued'), 'warn'], ledger: [T('人工台账 · 待对账', 'Manual ledger · to reconcile'), 'brass'] }[k]);
  V.staff = () => {
    const u = UKX.ui, id = u.ev, r = id && S.regs[id], e = id && D.find('events', id);
    if (r && r.status === 'voucher' && r.exp < Date.now()) { r.status = 'expired'; UKX.save(); }
    let panel;
    if (u.st === 'none') panel = `<div class="sf-res bad"><div class="seal bad">${icon('x')}</div><h2>${T('未找到有效凭证', 'No valid voucher found')}</h2><p>${T('演示提示：请先在用户端完成活动打卡生成凭证。', 'Demo tip: check in to an event on the visitor side first to create a voucher.')}</p><a class="btn brass" href="${L('/event/trafalgar')}">${T('前往用户端', 'Go to visitor side')}</a></div>`;
    else if (u.st === 'unconfirmed') panel = `<div class="sf-res warn"><div class="seal warn">${icon('wifioff')}</div><h2>${T('核销未确认', 'Redemption NOT confirmed')}</h2><p class="strong">${T('请勿发放礼品', 'Do NOT hand over the gift')}</p><p>${T('网络中断，服务器尚未返回结果。本地不会显示为“已核销”。', 'The connection dropped before the server replied. This is not shown as redeemed.')}</p>
      <button class="btn block brass" data-act="sfConfirm">${icon('refresh')}${T('重试', 'Retry')}</button><button class="btn block ghost light" data-act="sfLedger">${T('转人工台账（限额 · 事后对账）', 'Use manual ledger (capped · reconciled later)')}</button></div>`;
    else if (u.st === 'ledger') panel = `<div class="sf-res brass"><div class="seal brass">${icon('edit')}</div><h2>${T('已记入人工台账', 'Logged in manual ledger')}</h2><p>${T('本班次人工发放 1 / 20。恢复联网后需与系统对账。', 'Manual issues this shift: 1 / 20. Reconcile with the system once back online.')}</p><button class="btn block ghost light" data-act="sfNext">${T('下一位', 'Next guest')}</button></div>`;
    else if (r && u.st === 'found') {
      const kv = `<div class="card kv dark"><div><span>${T('活动', 'Event')}</span><b>${esc(C(e.name))}</b></div><div><span>${T('礼品', 'Gift')}</span><b>${esc(C(e.gift) || '—')}</b></div><div><span>${T('持有人', 'Holder')}</span><b>${esc(r.name)}</b></div><div><span>${T('凭证号', 'Voucher')}</span><b class="mono">${r.code}</b></div></div>`;
      if (r.status === 'voucher') panel = `<div class="sf-res ok"><span class="chip ok">${T('凭证有效', 'Valid voucher')}</span>${kv}<p>${T('请核对持有人后确认。确认后不可撤销。', 'Check the holder, then confirm. This cannot be undone.')}</p><button class="btn block red big" data-act="sfConfirm">${T('确认核销并发放礼品', 'Confirm & hand over gift')}</button><button class="btn block ghost light" data-act="sfNext">${T('取消', 'Cancel')}</button></div>`;
      else if (r.status === 'redeemed') panel = `<div class="sf-res navy"><div class="seal ${u.fresh ? 'ok' : 'navy'}">${icon('check')}</div><h2>${u.fresh ? T('核销成功', 'Redeemed') : T('该凭证已核销', 'Already redeemed')}</h2><p class="strong">${u.fresh ? T('请发放礼品', 'Please hand over the gift') : T('请勿重复发放', 'Do not issue again')}</p>${kv}
        <p>${u.fresh ? '' : T('重复请求返回原结果：', 'Repeat request returns the original result: ')}${UKX.fmtDT(new Date(r.redeemedAt).toISOString())} · ${esc(r.operator)}</p><button class="btn block brass" data-act="sfNext">${T('下一位', 'Next guest')}</button></div>`;
      else panel = `<div class="sf-res bad"><div class="seal bad">${icon('clock')}</div><h2>${T('凭证已过期', 'Voucher expired')}</h2><p class="strong">${T('请勿发放礼品', 'Do NOT hand over the gift')}</p>${kv}<p>${T('超过 15 分钟有效期，库存已释放。请引导用户重新打卡。', 'Past its 15-minute validity; stock was released. Ask the guest to check in again.')}</p><button class="btn block brass" data-act="sfNext">${T('下一位', 'Next guest')}</button></div>`;
    } else panel = `<button class="sf-scan" data-act="sfScan"><div class="vf small"><i></i><i></i><i></i><i></i>${icon('scan')}</div><b>${T('扫描用户凭证', 'Scan guest voucher')}</b><small>${T('演示：点击即模拟扫到用户当前凭证', 'Demo: tap to simulate scanning the guest’s voucher')}</small></button>
      <form class="sf-manual" data-form="sfCode"><input name="code" placeholder="${T('或手动输入凭证号 UKX-XXXX-00', 'or type voucher no. UKX-XXXX-00')}" autocapitalize="characters" aria-label="code"><button class="btn brass" type="submit">${T('查询', 'Look up')}</button></form>`;
    const done = S.log.filter((l) => l.result === 'ok').length;
    return { cls: 'darkview', html: `${UKX.nav(T('核销台', 'Redemption desk'), { back: '/', dark: true, right: `<span class="chip brass sm">STAFF</span>` })}
      <div class="sf"><div class="sf-op"><div class="avatar sm">E</div><div><b>${OP}</b><small>${T('角色：核销人员 · 仅可访问凭证核销', 'Role: redemption staff · voucher access only')}</small></div><span class="dot ${UKX.isOffline() ? 'off' : ''}"></span></div>
      <div class="sf-stats"><div><b>${198 + done}</b><span>${T('今日已核销', 'Redeemed today')}</span></div><div><b>${UKX.evInfo(D.find('events', 'trafalgar')).giftLeft}</b><span>${T('礼品剩余', 'Gifts left')}</span></div><div><b>${S.log.filter((l) => l.result !== 'ok').length}</b><span>${T('异常', 'Exceptions')}</span></div></div>
      ${panel}
      <h3 class="sf-h">${T('最近记录', 'Recent activity')}</h3>
      ${S.log.length ? `<div class="sf-log">${S.log.slice(0, 6).map((l) => { const rl = resLabel(l.result); return `<div><span class="mono">${l.code}</span><span class="chip ${rl[1]} sm">${rl[0]}</span><small>${UKX.fmtTime(new Date(l.at).toISOString())}</small></div>`; }).join('')}</div>` : `<p class="sf-empty">${T('暂无记录', 'Nothing yet')}</p>`}
      <a class="linkrow light" href="${L('/admin')}">${icon('chart')}<span>${T('演示：前往管理后台查看统计', 'Demo: open the admin console')}</span>${icon('chev')}</a></div>` };
  };
  const sfFind = (code) => { const id = findVoucher(code), u = UKX.ui; u.fresh = false; if (!id) { u.st = 'none'; return UKX.rerender(); } u.ev = id; u.st = 'found'; const r = S.regs[id]; if (r.status === 'redeemed') logIt(id, 'dup'); else if (r.status !== 'voucher' || r.exp < Date.now()) logIt(id, 'expired'); UKX.rerender(); };
  A.sfScan = () => sfFind();
  F.sfCode = (d) => sfFind(d.code.trim() || '∅');
  A.sfNext = () => { UKX.ui = {}; UKX.rerender(); };
  A.sfConfirm = (a, btn) => {
    btn.disabled = true; btn.classList.add('loading');
    UKX.later(() => {
      const u = UKX.ui, r = S.regs[u.ev];
      if (UKX.isOffline()) { u.st = 'unconfirmed'; logIt(u.ev, 'unconfirmed'); return UKX.rerender(); }
      if (r.status === 'voucher') { Object.assign(r, { status: 'redeemed', redeemedAt: Date.now(), operator: OP }); logIt(u.ev, 'ok'); u.fresh = true; }
      u.st = 'found'; UKX.save(); UKX.rerender();
    }, 700);
  };
  A.sfLedger = () => { logIt(UKX.ui.ev, 'ledger'); UKX.ui.st = 'ledger'; UKX.rerender(); };

  /* ---------- ADMIN console (basic CMS + stats) ---------- */
  V.admin = () => {
    const u = UKX.ui, tab = u.tab || 'stats';
    const myRegs = Object.values(S.regs), live = { reg: myRegs.filter((r) => r.ref && r.ref[0] === 'R').length, chk: myRegs.filter((r) => r.checkedAt).length, red: S.log.filter((l) => l.result === 'ok').length, fail: S.log.filter((l) => l.result !== 'ok' && l.result !== 'dup').length };
    const f = [[T('页面访问', 'Page visits'), 4820], [T('报名', 'Bookings'), 363 + live.reg], [T('现场打卡', 'Check-ins'), 211 + live.chk], [T('核销领取', 'Redemptions'), 198 + live.red]];
    const tabs = [['stats', T('统计', 'Stats')], ['events', T('活动', 'Events')], ['content', T('内容', 'Content')], ['leads', T('线索', 'Leads')], ['config', T('配置', 'Config')]];
    let body;
    if (tab === 'stats') body = `<div class="kpis"><div><small>${T('独立访客', 'Unique visitors')}</small><b>3,214</b><em class="up">+12%</em></div><div><small>${T('扫码进入率', 'QR entry rate')}</small><b>61%</b><em class="up">+4%</em></div><div><small>${T('注册转化', 'Sign-up rate')}</small><b>18.4%</b><em>—</em></div><div><small>${T('核销失败率', 'Redemption failures')}</small><b>${(1.9 + live.fail * 0.1).toFixed(1)}%</b><em class="down">${live.fail ? '+' + live.fail : '−0.3%'}</em></div></div>
      <h3>${T('活动漏斗 · 特拉法加广场', 'Event funnel · Trafalgar Square')}</h3>
      <div class="funnel">${f.map((x, i) => `<div><span>${x[0]}</span><div class="bar"><i style="width:${Math.max(6, (x[1] / f[0][1]) * 100)}%"></i></div><b>${x[1].toLocaleString('en-GB')}</b>${i ? `<em>${((x[1] / f[i - 1][1]) * 100).toFixed(0)}%</em>` : '<em></em>'}</div>`).join('')}</div>
      <h3>${T('渠道来源', 'Channels')}</h3>
      <table class="tbl"><thead><tr><th>${T('渠道', 'Channel')}</th><th>${T('访问', 'Visits')}</th><th>${T('报名', 'Bookings')}</th><th>${T('转化', 'Conv.')}</th></tr></thead><tbody>
        ${[[T('海报二维码', 'Poster QR'), 2940, 251], [T('微信分享', 'WeChat share'), 870, 62], [T('小红书', 'RED'), 520, 31], [T('搜索引擎', 'Search'), 310, 12], [T('合作伙伴', 'Partners'), 180, 7]].map((r) => `<tr><td>${r[0]}</td><td>${r[1].toLocaleString('en-GB')}</td><td>${r[2]}</td><td>${((r[2] / r[1]) * 100).toFixed(1)}%</td></tr>`).join('')}</tbody></table>
      <h3>${T('核销记录（实时）', 'Redemption log (live)')}</h3>
      ${S.log.length ? `<table class="tbl"><thead><tr><th>${T('时间', 'Time')}</th><th>${T('凭证', 'Voucher')}</th><th>${T('结果', 'Result')}</th><th>${T('操作员', 'Operator')}</th></tr></thead><tbody>${S.log.slice(0, 8).map((l) => { const rl = resLabel(l.result); return `<tr><td>${UKX.fmtTime(new Date(l.at).toISOString())}</td><td class="mono">${l.code}</td><td><span class="chip ${rl[1]} sm">${rl[0]}</span></td><td>${l.op.split(' · ')[1]}</td></tr>`; }).join('')}</tbody></table>` : `<p class="muted sm">${T('暂无记录。在核销台完成一次核销后将显示在此。', 'Nothing yet — redeem a voucher at the staff desk to see it here.')}</p>`}
      <p class="prov">${T('统计遵循数据最小化；基础数字为示例，报名/打卡/核销会随您的演示操作实时变化。', 'Analytics follow data minimisation. Base figures are samples; bookings, check-ins and redemptions update as you use the demo.')}</p>`;
    else if (tab === 'events') body = `<div class="adm-bar"><b>${D.events.length} ${T('个活动', 'events')}</b><button class="btn sm" data-act="admDemo">${icon('plus')}${T('新建活动', 'New event')}</button></div>
      ${D.events.map((e) => { const i = UKX.evInfo(e), st = e.status === 'cancelled' ? [T('已下线', 'Unpublished'), 'bad'] : [T('已发布', 'Published'), 'ok']; return `<div class="adm-card"><div class="ac-top"><b>${esc(e.name.zh || e.name.en)}</b><span class="chip ${st[1]} sm">${st[0]}</span></div>
        <small>${UKX.fmtDT(e.start)} · ${e.mode === 'reg' ? T('需报名', 'Booking required') : T('无需报名', 'Walk-in')}</small>
        <div class="ac-meta"><span>${T('报名', 'Booked')} <b>${e.quota ? i.taken + '/' + e.quota : '—'}</b></span><span>${T('礼品', 'Gifts')} <b>${e.giftTotal ? i.giftLeft + '/' + e.giftTotal : '—'}</b></span><span>${T('翻译', 'Lang')} <b class="${e.name.zh ? '' : 'warnc'}">${e.name.zh ? '中✓' : '中✗'} EN✓</b></span></div>
        <div class="ac-act"><button data-act="admDemo">${icon('edit')}${T('编辑', 'Edit')}</button><button data-act="admDemo">${icon('qr')}${T('渠道二维码', 'Channel QR')}</button><button data-act="admDemo">${icon('download')}${T('导出名单', 'Export')}</button></div></div>`; }).join('')}`;
    else if (tab === 'content') body = `<div class="adm-bar"><b>${T('景点内容', 'Attractions')}</b><span class="muted sm">${T('草稿 → 审核 → 发布 → 下线', 'Draft → Review → Published → Unpublished')}</span></div>
      <table class="tbl"><thead><tr><th>${T('景点', 'Attraction')}</th><th>${T('状态', 'Status')}</th><th>${T('翻译', 'Lang')}</th><th>${T('更新', 'Updated')}</th></tr></thead><tbody>
      ${D.attractions.map((a, i) => { const st = [[T('已发布', 'Published'), 'ok'], [T('审核中', 'In review'), 'warn'], [T('草稿', 'Draft'), 'muted']][i === 2 ? 1 : i === 6 ? 2 : 0]; return `<tr><td>${esc(a.name.zh || a.name.en)}${a.price === null ? `<br><small class="warnc">${T('缺：票价', 'Missing: price')}</small>` : ''}</td><td><span class="chip ${st[1]} sm">${st[0]}</span></td><td class="${a.name.zh ? '' : 'warnc'}">${a.name.zh ? '中✓' : '中✗'} EN✓</td><td>11-${String(24 - i).padStart(2, '0')}</td></tr>`; }).join('')}</tbody></table>
      <p class="prov">${T('每条内容记录来源、版权状态、审核人、更新时间与翻译状态。', 'Each record keeps its source, copyright status, reviewer, updated time and translation status.')}</p>`;
    else if (tab === 'leads') { const base = [{ ref: 'BIZ-20418', company: 'The Bloomsbury Hotel (sample)', cat: 'hotel', st: [T('洽谈中', 'In talks'), 'brass'], owner: 'Li' }, { ref: 'BIZ-20391', company: 'Covent Garden Tea Rooms (sample)', cat: 'merchant', st: [T('已签约', 'Signed'), 'ok'], owner: 'James' }];
      body = `<div class="adm-bar"><b>${S.leads.length + base.length} ${T('条合作线索', 'partnership leads')}</b><button class="btn sm ghost" data-act="admDemo">${icon('download')}${T('导出', 'Export')}</button></div>
      ${S.leads.map((l) => `<div class="adm-card new"><div class="ac-top"><b>${esc(l.company)}</b><span class="chip red sm">${T('新 · 待审核', 'New · to review')}</span></div><small class="mono">${l.ref} · ${esc(l.contact)} · ${esc(l.email)}</small><p>${esc(l.msg)}</p><div class="ac-act"><button data-act="admDemo">${icon('user')}${T('分配负责人', 'Assign owner')}</button><button data-act="admDemo">${icon('edit')}${T('沟通记录', 'Add note')}</button></div></div>`).join('')}
      ${base.map((l) => `<div class="adm-card"><div class="ac-top"><b>${l.company}</b><span class="chip ${l.st[1]} sm">${l.st[0]}</span></div><small class="mono">${l.ref} · ${T('负责人', 'Owner')}: ${l.owner}</small></div>`).join('')}
      ${S.leads.length ? '' : `<p class="muted sm">${T('提示：在用户端提交一份合作申请，它会出现在这里。', 'Tip: submit a partnership application on the visitor side and it appears here.')} <a href="${L('/partner')}">${T('去提交', 'Open form')} →</a></p>`}`; }
    else body = `<h3>${T('导航与模块', 'Navigation & modules')}</h3>
      <div class="list card"><div class="row"><i>${icon('bag')}</i><span><b>${T('商城入口', 'Shop entry')}</b><small>${T('关闭后底部导航与首页隐藏商城', 'When off, the shop is hidden from tabs and Home')}</small></span>${UKX.sw(S.flags.shop, 'flag', 'shop')}</div></div>
      <h3>${T('首页模块顺序', 'Home modules')}</h3>
      <div class="list card">${[T('主打活动', 'Featured event'), T('城市服务条', 'City services strip'), T('精选景点', 'Curated sights'), T('近期活动', 'What’s on'), T('优惠券横幅', 'Coupon banner'), T('商务合作入口', 'Partnership entry')].map((m) => `<div class="row"><i>${icon('list')}</i><span><b>${m}</b></span><span class="chip ok sm">${T('显示', 'Shown')}</span></div>`).join('')}</div>
      <h3>${T('角色与权限', 'Roles')}</h3>
      <div class="roles">${[T('超级管理员', 'Super admin'), T('内容编辑', 'Content editor'), T('城市运营', 'City ops'), T('活动运营', 'Event ops'), T('核销人员', 'Redemption staff'), T('商城运营', 'Shop ops'), T('商务', 'Partnerships'), T('财务', 'Finance'), T('客服', 'Support')].map((r, i) => `<span class="${i === 3 ? 'on' : ''}">${r}</span>`).join('')}</div>
      <p class="prov">${T('按角色与城市（city_id）控制数据范围；关键操作保留审计记录。', 'Data scope is controlled by role and city (city_id); sensitive actions are audit-logged.')}</p>`;
    return { cls: 'admin', html: `${UKX.nav(T('管理后台', 'Admin console'), { back: '/', right: `<span class="chip navy sm">${T('活动运营 · 伦敦', 'Event ops · London')}</span>` })}
      <div class="tabs scroll">${tabs.map((t) => `<button class="${tab === t[0] ? 'on' : ''}" data-act="admTab" data-arg="${t[0]}">${t[1]}</button>`).join('')}</div>
      <div class="pad adm">${body}<a class="linkrow" href="${L('/staff')}">${icon('scan')}<span>${T('打开核销台（工作人员视角）', 'Open the staff redemption desk')}</span>${icon('chev')}</a></div>` };
  };
  A.admTab = (t) => { UKX.ui.tab = t; UKX.rerender(); };
  A.admDemo = () => UKX.toast(T('后台编辑功能将在正式版提供（演示）', 'Editing arrives in the full build (demo)'));

  /* ---------- DEMO guide ---------- */
  UKX.guideData = () => [
    ['P0', T('活动验证', 'Event validation'), [
      [T('扫海报二维码进入活动（匿名、免安装）', 'Enter from a poster QR (anonymous, no install)'), '/event/trafalgar?src=poster-qr'],
      [T('活动报名', 'Book an event'), '/event/trafalgar/register'],
      [T('现场打卡：扫码 / 口令 / 人工复核', 'Check in: scan / code / manual review'), '/event/trafalgar/checkin'],
      [T('一次性凭证与倒计时', 'One-time voucher & countdown'), '/event/trafalgar/voucher'],
      [T('工作人员核销台', 'Staff redemption desk'), '/staff'],
      [T('无需报名的活动', 'Walk-in event'), '/event/southbank'],
      [T('异常状态：满员 / 取消', 'Edge cases: full / cancelled'), '/events'],
      [T('管理后台与统计', 'Admin console & stats'), '/admin']]],
    ['P1', T('城市体验', 'City experience'), [
      [T('景点探索与搜索', 'Explore & search sights'), '/explore'],
      [T('地图找景点', 'Sights on the map'), '/explore?view=map'],
      [T('景点详情（含缺失数据提示）', 'Sight detail (with missing-data notice)'), '/attraction/westminster'],
      [T('缺译回退并标记', 'Missing-translation fallback'), '/attraction/greenwich'],
      [T('天气与 TfL 交通', 'Weather & TfL status'), '/services'],
      [T('邮箱登录与账户', 'Email sign-in & account'), '/login'],
      [T('设置、隐私与注销', 'Settings, privacy & deletion'), '/me/settings'],
      [T('商务合作申请', 'Partnership application'), '/partner'],
      [T('文创商城 → 购物袋 → 支付 → 订单（待确认）', 'Shop → bag → pay → order (TBC)'), '/shop']]],
    ['P2', T('增强功能', 'Enhancements'), [
      [T('城市印记：游戏化探索', 'London Stamps: gamified discovery'), '/quest'],
      [T('AI 识别与讲解', 'AI recognition & guide'), '/ai'],
      [T('离线内容包', 'Offline packs'), '/offline'],
      [T('优惠券', 'Coupons'), '/me/coupons'],
      [T('推送通知（在设置中开启）', 'Push notifications (enable in Settings)'), '/me/settings']]]
  ];
  UKX.guideHtml = () => UKX.guideData().map((g) => `<section class="g-sec"><h3>${UKX.ptag(g[0])}<span>${g[1]}</span></h3><ol>${g[2].map((x) => `<li><a href="${L(x[1])}">${x[0]}</a></li>`).join('')}</ol></section>`).join('');
  V.guide = () => ({ html: `${UKX.nav(T('演示导览', 'Demo guide'), { back: '/me' })}<div class="pad guide">
    <p class="lede">${T('点击任一条目直达对应流程。右侧“演示”按钮可模拟断网、库存耗尽、版本更新等状态。', 'Tap any item to jump straight in. Use the “Demo” button to simulate offline, sold-out gifts, updates and more.')}</p>
    ${UKX.guideHtml()}<button class="btn block ghost" data-act="demoPanel">${icon('sliders')}${T('打开演示控制面板', 'Open the demo controls')}</button></div>` });
})();
