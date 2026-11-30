/* UK City Experience 管理后台（PC 端原型）。纯前端演示：数据保存在浏览器 localStorage，不连接后端。 */
(function () {
  'use strict';
  const KEY = 'ukx-admin-v1', TZ = 'Europe/London', LOW = 10, PAGE = 15;
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dtf = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const fmt = (ms) => (ms ? dtf.format(new Date(ms)) : '—');
  const nowL = () => fmt(Date.now()).replace(' ', 'T');
  const dt = (s) => (s ? s.replace('T', ' ') : '—');
  const gbp = (n) => '£' + Number(n || 0).toFixed(2);

  /* ---------- state ---------- */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.events) S = window.ADMIN_SEED();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const nextId = (p) => p + '-' + ++S.seq[p];
  const stamp = () => ({ updatedAt: Date.now(), updatedBy: S.user.name });
  const log = (module, action, target) => { S.logs.unshift({ at: Date.now(), by: S.user.name, module, action, target }); S.logs = S.logs.slice(0, 300); };
  const UI = {};
  const ui = (k) => UI[k] || (UI[k] = { f: {}, page: 1 });

  /* ---------- dictionaries ---------- */
  const EV_ST = { draft: ['草稿', 'gray'], published: ['已发布', 'green'], offline: ['已下线', 'gray'], cancelled: ['已取消', 'red'] };
  const AT_ST = { draft: ['草稿', 'gray'], review: ['待审核', 'orange'], published: ['已发布', 'green'], offline: ['已下线', 'gray'] };
  const CK_ST = { pending: ['待复核', 'orange'], issued: ['待核销', 'blue'], redeemed: ['已核销', 'green'], expired: ['已过期', 'gray'], rejected: ['已驳回', 'red'], void: ['已作废', 'gray'] };
  const METHOD = { qr: '扫码', code: '口令', staff: '人工' };
  const CATS = [['landmark', '地标'], ['museum', '博物馆'], ['royal', '皇室'], ['market', '市集'], ['park', '公园']];
  const COPY = [['own', '自有内容'], ['licensed', '已获授权'], ['public', '公共领域'], ['tbc', '待确认']];
  const label = (list, v) => (list.find((x) => x[0] === v) || ['', '—'])[1];
  const tag = (p) => `<span class="tag ${p[1]}">${p[0]}</span>`;
  const opts = (dict) => [['', '全部']].concat(Object.keys(dict).map((k) => [k, dict[k][0]]));

  /* ---------- domain helpers ---------- */
  const ev = (id) => S.events.find((e) => e.id === id);
  const evName = (e) => (e ? e.nameZh || e.nameEn : '（活动已删除）');
  const booked = (e) => S.regs.filter((r) => r.eventId === e.id && r.status === 'booked').length;
  const cst = (c) => (c.status === 'issued' && c.expAt < Date.now() ? 'expired' : c.status);
  const stock = (e) => {
    const cs = S.checkins.filter((c) => c.eventId === e.id), locked = cs.filter((c) => cst(c) === 'issued').length, red = cs.filter((c) => c.status === 'redeemed').length;
    return { total: e.giftTotal || 0, locked, red, left: Math.max(0, (e.giftTotal || 0) - locked - red) };
  };
  const stage = (e) => { const n = nowL(); return n < e.start ? ['未开始', 'blue'] : n > e.end ? ['已结束', 'gray'] : ['进行中', 'green']; };
  const evStatus = (e) => tag(EV_ST[e.status]) + (e.status === 'published' ? ' ' + tag(stage(e)) : '');
  const wrap = (h) => `<div class="w">${h}</div>`;
  const nameCell = (o) => `<div class="w">${o.nameZh ? esc(o.nameZh) : '<span class="tag orange">缺中文</span>'}<div class="sub">${o.nameEn ? esc(o.nameEn) : '<span class="tag orange">缺英文</span>'}</div></div>`;
  const stockTag = (p) => (p.stock <= 0 ? tag(['售罄', 'red']) : p.stock <= LOW ? tag(['库存预警', 'orange']) : '');
  const newCode = () => { const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = 'UKX-' + [0, 0, 0, 0].map(() => ch[Math.floor(Math.random() * ch.length)]).join('') + '-' + (10 + Math.floor(Math.random() * 89)); } while (S.checkins.some((x) => x.voucher === c)); return c; };

  /* ---------- UI helpers ---------- */
  const table = (heads, rows, empty) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${heads.length}" class="empty">${empty || '暂无数据'}</td></tr>`}</tbody></table></div>`;
  const paged = (key, list) => {
    const st = ui(key), pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.page > pages) st.page = pages;
    const nav = pages > 1 ? `<button class="btn sm" data-act="page" data-key="${key}" data-p="${st.page - 1}" ${st.page <= 1 ? 'disabled' : ''}>上一页</button><span>第 ${st.page} / ${pages} 页</span><button class="btn sm" data-act="page" data-key="${key}" data-p="${st.page + 1}" ${st.page >= pages ? 'disabled' : ''}>下一页</button>` : '';
    return { rows: list.slice((st.page - 1) * PAGE, st.page * PAGE), html: `<div class="pager"><span>共 ${list.length} 条</span>${nav}</div>` };
  };
  const filters = (key, items) => {
    const f = ui(key).f;
    return `<form class="filters" data-form="filter" data-key="${key}">${items.map((it) => `<label>${it.label}${it.opts
      ? `<select name="${it.k}">${it.opts.map(([v, t]) => `<option value="${esc(v)}" ${(f[it.k] || '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`
      : `<input name="${it.k}" value="${esc(f[it.k] || '')}" placeholder="${it.ph || ''}">`}</label>`).join('')}
      <button class="btn primary" type="submit">查询</button><button class="btn" type="button" data-act="resetFilter" data-key="${key}">重置</button></form>`;
  };
  const has = (q, ...vals) => !q || vals.join(' ').toLowerCase().includes(q.trim().toLowerCase());
  const act = (name, id, text, cls) => `<button class="lnk ${cls || ''}" data-act="${name}" data-id="${id}">${text}</button>`;
  const link = (href, text) => `<a class="lnk" href="${href}">${text}</a>`;
  const kv = (pairs) => `<dl class="kv">${pairs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;

  let toastTimer;
  const toast = (msg, bad) => { const t = $('#toast'); t.textContent = msg; t.className = bad ? 'bad' : ''; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2800); };

  let M = null;
  const modal = (o) => {
    M = o;
    $('#modal').innerHTML = `<div class="mask"></div><form class="dlg" data-form="modal" novalidate><h3>${o.title}</h3><div class="dlg-b">${o.body || ''}</div><p class="err" id="m-err"></p>
      <div class="dlg-f"><button type="button" class="btn" data-act="closeModal">取消</button><button class="btn ${o.danger ? 'danger' : 'primary'}" type="submit">${o.okText || '确定'}</button></div></form>`;
    $('#modal').hidden = false;
    const first = $('#modal input, #modal textarea, #modal select') || $('#modal button[type=submit]');
    first.focus();
  };
  const closeModal = () => { M = null; $('#modal').hidden = true; $('#modal').innerHTML = ''; };
  const csv = (file, head, rows) => {
    const q = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [head].concat(rows).map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = file; document.body.appendChild(a); a.click(); a.remove();
    toast(`已导出 ${rows.length} 条记录`);
  };

  /* ---------- generic form ---------- */
  const fieldHtml = (f, v) => {
    const val = v == null ? '' : v, id = 'f-' + f.k;
    let c;
    if (f.type === 'textarea') c = `<textarea id="${id}" name="${f.k}" rows="${f.rows || 3}">${esc(val)}</textarea>`;
    else if (f.type === 'select') c = `<select id="${id}" name="${f.k}">${f.opts.map(([a, b]) => `<option value="${a}" ${String(val) === String(a) ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
    else if (f.type === 'checkbox') c = `<label class="ck"><input id="${id}" type="checkbox" name="${f.k}" value="1" ${val ? 'checked' : ''}> ${f.text}</label>`;
    else if (f.type === 'static') c = `<div class="static">${esc(val)}</div>`;
    else c = `<input id="${id}" name="${f.k}" type="${f.type || 'text'}" value="${esc(val)}" ${f.type === 'number' ? `min="0" step="${f.int ? 1 : '0.01'}"` : ''} placeholder="${f.ph || ''}">`;
    return `<div class="fld ${f.full ? 'full' : ''}" data-k="${f.k}"><label for="${id}">${f.label}${f.req ? '<b class="req">*</b>' : ''}</label>${c}${f.hint ? `<p class="hint">${f.hint}</p>` : ''}<p class="err"></p></div>`;
  };
  const formHtml = (name, id, sections, obj, back) => `<form class="form" data-form="${name}" data-id="${id || ''}" novalidate>
    ${sections.map(([t, fs]) => `<fieldset><legend>${t}</legend><div class="grid">${fs.map((f) => fieldHtml(f, obj[f.k])).join('')}</div></fieldset>`).join('')}
    <div class="form-f"><button class="btn primary" type="submit">保存</button><a class="btn" href="${back}">取消</a><span class="hint">带 <b class="req">*</b> 为必填项</span></div></form>`;
  const readForm = (sections, form) => {
    const fd = new FormData(form), data = {}, errs = {};
    sections.forEach(([, fs]) => fs.forEach((f) => {
      if (f.type === 'static') return;
      if (f.type === 'checkbox') { data[f.k] = !!fd.get(f.k); return; }
      const raw = String(fd.get(f.k) || '').trim();
      if (f.req && !raw) { errs[f.k] = '此项必填'; data[f.k] = f.type === 'number' ? null : ''; return; }
      if (f.type === 'number') {
        if (!raw) { data[f.k] = null; return; }
        const n = Number(raw);
        if (!isFinite(n) || n < 0) errs[f.k] = '请输入不小于 0 的数字';
        else if (f.int && !Number.isInteger(n)) errs[f.k] = '请输入整数';
        data[f.k] = n;
      } else data[f.k] = raw;
    }));
    return { data, errs };
  };
  const showErrs = (form, errs) => {
    form.querySelectorAll('.fld').forEach((el) => { const m = errs[el.dataset.k]; el.classList.toggle('bad', !!m); el.querySelector('.err').textContent = m || ''; });
    const first = form.querySelector('.fld.bad'); if (first) first.scrollIntoView({ block: 'center' });
    toast('请检查标红的字段', true);
  };

  /* ---------- views ---------- */
  const V = {}, A = {}, F = {};

  V.dashboard = () => {
    const pub = S.events.filter((e) => e.status === 'published'), live = pub.filter((e) => stage(e)[0] === '进行中');
    const pend = S.checkins.filter((c) => cst(c) === 'pending'), rev = S.attractions.filter((a) => a.status === 'review');
    const low = S.products.filter((p) => p.status === 'on' && p.stock <= LOW), drafts = S.events.filter((e) => e.status === 'draft');
    const noZh = S.events.filter((e) => e.status === 'published' && !e.nameZh).length + S.attractions.filter((a) => a.status === 'published' && !a.nameZh).length;
    const todo = [
      [pend.length, '条打卡记录等待人工复核', '#/checkins?tab=review'], [rev.length, '个景点等待审核发布', '#/attractions'], [low.length, '个在售商品库存预警或售罄', '#/products'],
      [drafts.length, '个活动仍为草稿', '#/events'], [noZh, '条已发布内容缺少中文翻译', '#/events']
    ].filter((t) => t[0]);
    const up = pub.filter((e) => stage(e)[0] !== '已结束').sort((a, b) => (a.start < b.start ? -1 : 1)).slice(0, 6);
    return { title: '工作台', body: `
      <div class="cards">
        <a class="card" href="#/events"><span>进行中的活动</span><b>${live.length}</b><small>已发布 ${pub.length} 个</small></a>
        <a class="card" href="#/checkins?tab=review"><span>待人工复核</span><b class="${pend.length ? 'warn' : ''}">${pend.length}</b><small>打卡核销</small></a>
        <a class="card" href="#/attractions"><span>待审核景点</span><b class="${rev.length ? 'warn' : ''}">${rev.length}</b><small>共 ${S.attractions.length} 个景点</small></a>
        <a class="card" href="#/products"><span>库存预警商品</span><b class="${low.length ? 'warn' : ''}">${low.length}</b><small>在售 ${S.products.filter((p) => p.status === 'on').length} 个</small></a>
      </div>
      <section class="panel"><h2>待办事项</h2>${todo.length ? `<ul class="todo">${todo.map((t) => `<li><b>${t[0]}</b> ${t[1]}<a class="lnk" href="${t[2]}">去处理</a></li>`).join('')}</ul>` : '<p class="muted">暂无待办事项。</p>'}</section>
      <section class="panel"><h2>进行中与即将开始的活动</h2>${table(['编号', '活动名称', '时间（伦敦）', '状态', '报名 / 名额', '礼品剩余', '操作'], up.map((e) => { const st = stock(e); return [e.id, nameCell(e), `${dt(e.start)}<div class="sub">至 ${dt(e.end)}</div>`, tag(stage(e)), e.mode === 'reg' ? `${booked(e)} / ${e.quota || '不限'}` : '无需报名', e.giftTotal ? `${st.left} / ${st.total}` : '—', act('goCheckins', e.id, '打卡记录')]; }))}</section>` };
  };

  /* ----- 活动管理 ----- */
  const EV_FORM = [
    ['基本信息', [{ k: 'nameZh', label: '活动名称（中文）' }, { k: 'nameEn', label: '活动名称（English）', req: 1 }, { k: 'descZh', label: '活动介绍（中文）', type: 'textarea' }, { k: 'descEn', label: '活动介绍（English）', type: 'textarea' }]],
    ['时间与地点', [{ k: 'start', label: '开始时间', type: 'datetime-local', req: 1, hint: '按伦敦时间（Europe/London）填写' }, { k: 'end', label: '结束时间', type: 'datetime-local', req: 1 }, { k: 'venueZh', label: '地点（中文）' }, { k: 'venueEn', label: '地点（English）', req: 1 }, { k: 'addr', label: '详细地址' }, { k: 'coord', label: '坐标', ph: '51.5080, -0.1281', hint: '纬度, 经度；用于地图展示与打卡辅助定位' }]],
    ['主办方与联系方式', [{ k: 'host', label: '主办方' }, { k: 'contact', label: '联系邮箱' }]],
    ['报名设置', [{ k: 'mode', label: '参与方式', type: 'select', opts: [['reg', '需报名'], ['walkin', '无需报名（到场扫码）']] }, { k: 'quota', label: '报名名额', type: 'number', int: 1, hint: '仅“需报名”时生效；填 0 或留空表示不限' }]],
    ['礼品与凭证', [{ k: 'giftName', label: '礼品名称', hint: '留空表示本活动不发放礼品' }, { k: 'giftTotal', label: '礼品总量', type: 'number', int: 1 }, { k: 'voucherMins', label: '凭证有效期（分钟）', type: 'number', int: 1, hint: '默认 15 分钟；超时未核销自动过期并释放库存' }]],
    ['活动规则', [{ k: 'rules', label: '规则说明', type: 'textarea', rows: 4, full: 1, hint: '每行一条，前台按条目展示' }]]
  ];
  V.events = (args) => {
    if (args[0] === 'new') return { title: '新建活动', crumb: ['活动管理', '#/events'], body: formHtml('event', '', EV_FORM, { mode: 'reg', voucherMins: 15 }, '#/events') };
    const e = args[0] && ev(args[0]);
    if (args[0] && !e) return V.notfound();
    if (e && args[1] === 'edit') return { title: '编辑活动 ' + e.id, crumb: ['活动管理', '#/events'], body: (e.status === 'published' ? '<p class="note">该活动已发布，保存后修改立即对前台生效。</p>' : '') + formHtml('event', e.id, EV_FORM, e, '#/events') };
    if (e && args[1] === 'regs') return regsView(e);
    const f = ui('events').f;
    const list = S.events.filter((x) => has(f.kw, x.id, x.nameZh, x.nameEn, x.venueZh, x.venueEn) && (!f.status || x.status === f.status) && (!f.mode || x.mode === f.mode));
    const pg = paged('events', list);
    return { title: '活动管理', actions: '<a class="btn primary" href="#/events/new">新建活动</a>', body:
      filters('events', [{ k: 'kw', label: '关键词', ph: '名称 / 编号 / 地点' }, { k: 'status', label: '状态', opts: opts(EV_ST) }, { k: 'mode', label: '参与方式', opts: [['', '全部'], ['reg', '需报名'], ['walkin', '无需报名']] }]) +
      table(['编号', '活动名称', '时间（伦敦）', '参与方式', '报名 / 名额', '礼品 已发 / 总量', '状态', '操作'], pg.rows.map((x) => {
        const st = stock(x), ops = [];
        if (x.status !== 'cancelled') ops.push(link(`#/events/${x.id}/edit`, '编辑'));
        if (x.mode === 'reg' && x.status !== 'draft') ops.push(link(`#/events/${x.id}/regs`, '报名名单'));
        if (x.status === 'published' || x.status === 'cancelled') ops.push(act('goCheckins', x.id, '打卡记录'));
        if (x.status === 'draft' || x.status === 'offline') ops.push(act('evPublish', x.id, '发布'));
        if (x.status === 'published') ops.push(act('evOffline', x.id, '下线'));
        if (x.status === 'published' || x.status === 'offline') ops.push(act('evCancel', x.id, '取消活动', 'danger'));
        if (x.status === 'draft') ops.push(act('evDelete', x.id, '删除', 'danger'));
        return [x.id, nameCell(x), `${dt(x.start)}<div class="sub">至 ${dt(x.end)}</div>`, x.mode === 'reg' ? '需报名' : '无需报名', x.mode === 'reg' ? `${booked(x)} / ${x.quota || '不限'}` : '—', x.giftTotal ? `${st.locked + st.red} / ${st.total}` : '—', evStatus(x), `<div class="ops">${ops.join('')}</div>`];
      })) + pg.html };
  };
  function regsView(e) {
    const key = 'regs:' + e.id, f = ui(key).f;
    const list = S.regs.filter((r) => r.eventId === e.id && has(f.kw, r.id, r.name, r.email) && (!f.status || r.status === f.status));
    const pg = paged(key, list), checked = (r) => S.checkins.some((c) => c.eventId === e.id && c.email === r.email);
    return { title: '报名名单', crumb: ['活动管理', '#/events'], actions: `<button class="btn" data-act="regExport" data-id="${e.id}">导出 CSV</button>`, body:
      `<div class="summary"><div><span>活动</span><b>${esc(evName(e))}</b></div><div><span>时间</span><b>${dt(e.start)}</b></div><div><span>已报名 / 名额</span><b>${booked(e)} / ${e.quota || '不限'}</b></div><div><span>状态</span><b>${evStatus(e)}</b></div></div>` +
      filters(key, [{ k: 'kw', label: '关键词', ph: '姓名 / 邮箱 / 报名编号' }, { k: 'status', label: '状态', opts: [['', '全部'], ['booked', '已报名'], ['cancelled', '已取消']] }]) +
      table(['报名编号', '姓名', '邮箱', '身份', '报名时间', '状态', '是否打卡', '操作'], pg.rows.map((r) => [r.id, esc(r.name), esc(r.email), r.type, fmt(r.at), tag(r.status === 'booked' ? ['已报名', 'green'] : ['已取消', 'gray']), checked(r) ? '是' : '否', r.status === 'booked' && e.status !== 'cancelled' ? act('regCancel', r.id, '取消报名', 'danger') : '—'])) + pg.html };
  }
  F.event = (d, form) => {
    const old = form.dataset.id && ev(form.dataset.id), { data, errs } = readForm(EV_FORM, form);
    if (data.start && data.end && data.end <= data.start) errs.end = '结束时间必须晚于开始时间';
    if (data.contact && !/^\S+@\S+\.\S+$/.test(data.contact)) errs.contact = '邮箱格式不正确';
    if (data.giftName && !data.giftTotal) errs.giftTotal = errs.giftTotal || '已填写礼品名称，请填写礼品总量';
    if (data.voucherMins === 0) errs.voucherMins = '有效期至少 1 分钟';
    if (old) {
      const st = stock(old);
      if ((data.giftTotal || 0) < st.locked + st.red) errs.giftTotal = `不能小于已发放数量（${st.locked + st.red}）`;
      if (data.mode === 'reg' && data.quota && data.quota < booked(old)) errs.quota = `不能小于已报名人数（${booked(old)}）`;
    }
    if (Object.keys(errs).length) return showErrs(form, errs);
    data.quota = data.quota || 0; data.giftTotal = data.giftTotal || 0; data.voucherMins = data.voucherMins || 15;
    let e = old;
    if (old) Object.assign(old, data, stamp()); else { e = Object.assign({ id: nextId('E'), status: 'draft' }, data, stamp()); S.events.unshift(e); }
    log('活动管理', old ? '编辑活动' : '新建活动（草稿）', `${e.id} ${evName(e)}`); save(); toast(old ? '已保存' : '已保存为草稿'); location.hash = '#/events';
  };
  const evSet = (e, status, action, extra) => { Object.assign(e, { status }, extra, stamp()); log('活动管理', action, `${e.id} ${evName(e)}`); save(); };
  A.evPublish = (d) => {
    const e = ev(d.id), miss = [!e.nameZh && '中文名称', !e.descZh && '中文介绍', !e.descEn && '英文介绍'].filter(Boolean);
    modal({ title: '发布活动', okText: '发布', body: `<p>发布后“${esc(evName(e))}”将在前台可见${e.mode === 'reg' ? '并开放报名' : ''}。</p>${miss.length ? `<p class="note warn">缺少：${miss.join('、')}。前台对应语言将回退显示另一语言并标记“暂无翻译”。</p>` : ''}`, onOk: () => { evSet(e, 'published', '发布活动'); toast('活动已发布'); } });
  };
  A.evOffline = (d) => { const e = ev(d.id); modal({ title: '下线活动', okText: '下线', body: `<p>下线后“${esc(evName(e))}”在前台不可见，报名与打卡暂停；已有报名和凭证记录保留，可重新发布。</p>`, onOk: () => { evSet(e, 'offline', '下线活动'); toast('活动已下线'); } }); };
  A.evCancel = (d) => {
    const e = ev(d.id), open = S.checkins.filter((c) => c.eventId === e.id && ['pending', 'issued'].includes(cst(c)));
    modal({ title: '取消活动', okText: '确认取消活动', danger: 1, body: `<p>取消后不可恢复：关闭报名与核销，作废 ${open.length} 张未核销凭证并释放礼品库存，通知 ${booked(e)} 位已报名用户。</p><div class="fld"><label for="m-reason">取消原因<b class="req">*</b></label><textarea id="m-reason" name="reason" rows="2"></textarea></div>`,
      onOk: (fd) => { const r = (fd.reason || '').trim(); if (!r) return '请填写取消原因'; open.forEach((c) => { c.status = 'void'; c.note = '活动取消'; }); evSet(e, 'cancelled', `取消活动（${r}）`, { cancelReason: r }); toast('活动已取消'); } });
  };
  A.evDelete = (d) => { const e = ev(d.id); modal({ title: '删除草稿', okText: '删除', danger: 1, body: `<p>确定删除草稿“${esc(evName(e))}”？删除后不可恢复。</p>`, onOk: () => { S.events = S.events.filter((x) => x !== e); log('活动管理', '删除草稿', `${e.id} ${evName(e)}`); save(); toast('已删除'); } }); };
  A.regCancel = (d) => { const r = S.regs.find((x) => x.id === d.id); modal({ title: '取消报名', okText: '取消报名', danger: 1, body: `<p>确定取消 ${esc(r.name)}（${esc(r.email)}）的报名？名额将释放。</p>`, onOk: () => { r.status = 'cancelled'; log('活动管理', '取消报名', `${r.id} ${r.name}`); save(); toast('报名已取消'); } }); };
  A.regExport = (d) => { const e = ev(d.id); csv(`报名名单_${e.id}.csv`, ['报名编号', '姓名', '邮箱', '身份', '报名时间', '状态'], S.regs.filter((r) => r.eventId === e.id).map((r) => [r.id, r.name, r.email, r.type, fmt(r.at), r.status === 'booked' ? '已报名' : '已取消'])); log('活动管理', '导出报名名单', `${e.id} ${evName(e)}`); save(); };
  A.goCheckins = (d) => { UI.checkins = { f: { event: d.id }, page: 1 }; location.hash = '#/checkins'; };

  /* ----- 景点管理 ----- */
  const AT_FORM = [
    ['基本信息', [{ k: 'nameZh', label: '景点名称（中文）' }, { k: 'nameEn', label: '景点名称（English）', req: 1 }, { k: 'cat', label: '分类', type: 'select', opts: CATS }, { k: 'site', label: '官方网站', ph: 'example.org' }, { k: 'areaZh', label: '所在区域（中文）' }, { k: 'areaEn', label: '所在区域（English）' }, { k: 'descZh', label: '景点介绍（中文）', type: 'textarea' }, { k: 'descEn', label: '景点介绍（English）', type: 'textarea' }]],
    ['开放时间与票价', [{ k: 'hoursZh', label: '开放时间（中文）' }, { k: 'hoursEn', label: '开放时间（English）' }, { k: 'priceZh', label: '票价（中文）', hint: '留空时前台提示“票价信息暂缺，请以官方网站为准”' }, { k: 'priceEn', label: '票价（English）' }]],
    ['交通与位置', [{ k: 'tube', label: '最近地铁站', ph: '多个站点用逗号分隔' }, { k: 'coord', label: '坐标', ph: '51.5194, -0.1270', hint: '纬度, 经度' }]],
    ['内容来源', [{ k: 'source', label: '信息来源' }, { k: 'copyright', label: '版权状态', type: 'select', opts: COPY }]]
  ];
  V.attractions = (args) => {
    if (args[0] === 'new') return { title: '新建景点', crumb: ['景点管理', '#/attractions'], body: formHtml('attraction', '', AT_FORM, { cat: 'landmark', copyright: 'tbc' }, '#/attractions') };
    const a = args[0] && S.attractions.find((x) => x.id === args[0]);
    if (args[0] && (!a || args[1] !== 'edit')) return V.notfound();
    if (a) return { title: '编辑景点 ' + a.id, crumb: ['景点管理', '#/attractions'], body: (a.status === 'published' ? '<p class="note">该景点已发布，保存后修改立即对前台生效。</p>' : '') + formHtml('attraction', a.id, AT_FORM, a, '#/attractions') };
    const f = ui('attractions').f;
    const list = S.attractions.filter((x) => has(f.kw, x.id, x.nameZh, x.nameEn, x.areaZh, x.areaEn) && (!f.cat || x.cat === f.cat) && (!f.status || x.status === f.status));
    const pg = paged('attractions', list), yn = (b, t) => `<span class="${b ? 'yes' : 'no'}">${t}${b ? '✓' : '✗'}</span>`;
    return { title: '景点管理', actions: '<a class="btn primary" href="#/attractions/new">新建景点</a>', body:
      filters('attractions', [{ k: 'kw', label: '关键词', ph: '名称 / 编号 / 区域' }, { k: 'cat', label: '分类', opts: [['', '全部']].concat(CATS) }, { k: 'status', label: '状态', opts: opts(AT_ST) }]) +
      table(['编号', '景点名称', '分类', '区域', '开放时间', '票价', '翻译', '状态', '最后更新', '操作'], pg.rows.map((x) => {
        const ops = [link(`#/attractions/${x.id}/edit`, '编辑')];
        if (x.status === 'draft') ops.push(act('atSet', x.id + ':review', '提交审核'), act('atDelete', x.id, '删除', 'danger'));
        if (x.status === 'review') ops.push(act('atSet', x.id + ':published', '通过并发布'), act('atSet', x.id + ':draft', '退回'));
        if (x.status === 'published') ops.push(act('atSet', x.id + ':offline', '下线'));
        if (x.status === 'offline') ops.push(act('atSet', x.id + ':published', '重新发布'));
        return [x.id, nameCell(x), label(CATS, x.cat), esc(x.areaZh || x.areaEn || '—'), wrap(esc(x.hoursZh || x.hoursEn) || '<span class="tag orange">缺开放时间</span>'), wrap(esc(x.priceZh || x.priceEn) || '<span class="tag orange">缺票价</span>'), yn(x.nameZh && x.descZh, '中') + ' ' + yn(x.nameEn && x.descEn, 'EN'), tag(AT_ST[x.status]), `${fmt(x.updatedAt)}<div class="sub">${esc(x.updatedBy)}</div>`, `<div class="ops">${ops.join('')}</div>`];
      })) + pg.html };
  };
  F.attraction = (d, form) => {
    const old = form.dataset.id && S.attractions.find((x) => x.id === form.dataset.id), { data, errs } = readForm(AT_FORM, form);
    if (data.coord && !/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(data.coord)) errs.coord = '格式应为：纬度, 经度';
    if (Object.keys(errs).length) return showErrs(form, errs);
    let a = old;
    if (old) Object.assign(old, data, stamp()); else { a = Object.assign({ id: nextId('A'), status: 'draft', reviewer: '' }, data, stamp()); S.attractions.unshift(a); }
    log('景点管理', old ? '编辑景点' : '新建景点（草稿）', `${a.id} ${a.nameZh || a.nameEn}`); save(); toast(old ? '已保存' : '已保存为草稿'); location.hash = '#/attractions';
  };
  A.atSet = (d) => {
    const [id, to] = d.id.split(':'), a = S.attractions.find((x) => x.id === id), nm = a.nameZh || a.nameEn;
    const cfg = { review: ['提交审核', '提交后由审核人确认开放时间、票价与版权状态。'], published: [a.status === 'review' ? '通过并发布' : '重新发布', '发布后该景点在前台可见。'], draft: ['退回修改', '退回后状态变为草稿，由编辑修改后重新提交。'], offline: ['下线景点', '下线后前台不可见，用户收藏中显示为“已下线”。'] }[to];
    const miss = to === 'published' ? [!a.nameZh && '中文名称', !a.descZh && '中文介绍', !(a.priceZh || a.priceEn) && '票价', !(a.hoursZh || a.hoursEn) && '开放时间', a.copyright === 'tbc' && '版权状态待确认'].filter(Boolean) : [];
    modal({ title: cfg[0], okText: cfg[0], body: `<p>“${esc(nm)}”：${cfg[1]}</p>${miss.length ? `<p class="note warn">注意：${miss.join('、')}。缺失信息在前台会明确提示。</p>` : ''}`,
      onOk: () => { Object.assign(a, { status: to }, to === 'published' ? { reviewer: S.user.name } : {}, stamp()); log('景点管理', cfg[0], `${a.id} ${nm}`); save(); toast('操作成功'); } });
  };
  A.atDelete = (d) => { const a = S.attractions.find((x) => x.id === d.id); modal({ title: '删除草稿', okText: '删除', danger: 1, body: `<p>确定删除草稿“${esc(a.nameZh || a.nameEn)}”？删除后不可恢复。</p>`, onOk: () => { S.attractions = S.attractions.filter((x) => x !== a); log('景点管理', '删除草稿', `${a.id} ${a.nameZh || a.nameEn}`); save(); toast('已删除'); } }); };

  /* ----- 打卡核销 ----- */
  const ckFilter = () => { const f = ui('checkins').f; return S.checkins.filter((c) => (!f.event || c.eventId === f.event) && (!f.status || cst(c) === f.status) && has(f.kw, c.id, c.name, c.email, c.voucher)); };
  const ckOps = (c) => { const s = cst(c); return s === 'pending' ? act('ckApprove', c.id, '通过') + act('ckReject', c.id, '驳回', 'danger') : s === 'issued' ? act('ckRedeem', c.id, '核销') : '—'; };
  const ckDetail = (c) => kv([['活动', esc(evName(ev(c.eventId)))], ['礼品', esc((ev(c.eventId) || {}).giftName || '—')], ['参与者', `${esc(c.name)}（${esc(c.email)}）`], ['凭证号', `<code>${esc(c.voucher || '—')}</code>`], ['打卡时间', fmt(c.at)], ['凭证有效期至', fmt(c.expAt)]]);
  V.checkins = (args, q) => {
    const tab = ['review', 'redeem'].includes(q.tab) ? q.tab : 'records', st = ui('checkins'), f = st.f;
    const pendN = S.checkins.filter((c) => cst(c) === 'pending').length;
    const evOpts = [['', '全部活动']].concat(S.events.filter((e) => e.status !== 'draft').map((e) => [e.id, `${e.id} ${evName(e)}`]));
    const tabs = `<div class="tabs">${[['records', '打卡记录'], ['review', `人工复核${pendN ? `（${pendN}）` : ''}`], ['redeem', '凭证核销']].map(([k, t]) => `<a class="${tab === k ? 'on' : ''}" href="#/checkins${k === 'records' ? '' : '?tab=' + k}">${t}</a>`).join('')}</div>`;
    let body;
    if (tab === 'redeem') {
      const code = (st.code || '').trim(), c = code && S.checkins.find((x) => x.voucher && x.voucher.toUpperCase() === code.toUpperCase());
      let res = '';
      if (code && !c) res = `<div class="result bad"><h3>未找到该凭证</h3><p>请核对凭证号“${esc(code)}”是否输入正确。请勿发放礼品。</p></div>`;
      else if (c) {
        const s = cst(c);
        const msg = { issued: ['ok', '凭证有效', '请核对参与者身份后确认核销。核销后不可撤销。', `<button class="btn primary" data-act="ckRedeem" data-id="${c.id}">确认核销并发放礼品</button>`],
          redeemed: ['info', st.fresh === c.id ? '核销成功，请发放礼品' : '该凭证已核销，请勿重复发放', `核销时间 ${fmt(c.redeemedAt)} · 核销人 ${esc(c.operator)}${st.fresh === c.id ? '' : '（重复查询返回原核销结果）'}`, ''],
          expired: ['bad', '凭证已过期，请勿发放礼品', '已超过有效期，礼品库存已释放。请引导用户重新打卡。', ''],
          void: ['bad', '凭证已作废，请勿发放礼品', esc(c.note || '活动已取消'), ''] }[s] || ['bad', '该记录尚未生成凭证', '请先在“人工复核”中处理。', ''];
        res = `<div class="result ${msg[0]}"><h3>${msg[1]}</h3><p>${msg[2]}</p>${ckDetail(c)}${msg[3]}</div>`;
      }
      body = `<section class="panel narrow"><h2>按凭证号核销</h2><p class="muted">用于现场扫码设备不可用时，由工作人员在后台手动核销。每张凭证仅可核销一次。</p>
        <form class="lookup" data-form="lookup"><input name="code" value="${esc(code)}" placeholder="输入凭证号，例如 UKX-AB12-34" autocomplete="off" aria-label="凭证号"><button class="btn primary" type="submit">查询</button></form>${res}</section>`;
    } else {
      const review = tab === 'review', list = review ? S.checkins.filter((c) => cst(c) === 'pending' && (!f.event || c.eventId === f.event)) : ckFilter();
      const pg = paged('checkins', list), e = f.event && ev(f.event), s = e && stock(e);
      const sum = e ? `<div class="summary"><div><span>活动</span><b>${esc(evName(e))}</b></div><div><span>礼品总量</span><b>${s.total}</b></div><div><span>已锁定（待核销）</span><b>${s.locked}</b></div><div><span>已核销</span><b>${s.red}</b></div><div><span>剩余可发</span><b class="${s.left ? '' : 'warn'}">${s.left}</b></div></div>` : '';
      const heads = review ? ['记录编号', '活动', '参与者', '申请时间', '复核原因', '操作'] : ['记录编号', '活动', '参与者', '打卡时间 / 方式', '状态', '凭证号 / 有效期至', '核销时间 / 核销人', '操作'];
      const who = (c) => `${esc(c.name)}<div class="sub">${esc(c.email)}</div>`;
      const rows = pg.rows.map((c) => review ? [c.id, wrap(esc(evName(ev(c.eventId)))), who(c), fmt(c.at), wrap(esc(c.reason || '—')), `<div class="ops">${ckOps(c)}</div>`]
        : [c.id, wrap(esc(evName(ev(c.eventId)))), who(c), `${fmt(c.at)}<div class="sub">${METHOD[c.method] || '—'}</div>`, tag(CK_ST[cst(c)]) + (c.note ? `<div class="sub">${esc(c.note)}</div>` : ''), c.voucher ? `<code>${esc(c.voucher)}</code><div class="sub">至 ${fmt(c.expAt)}</div>` : '—', c.redeemedAt ? `${fmt(c.redeemedAt)}<div class="sub">${esc(c.operator)}</div>` : '—', `<div class="ops">${ckOps(c)}</div>`]);
      body = (review ? filters('checkins', [{ k: 'event', label: '活动', opts: evOpts }]) + '<p class="muted">用户扫码失败、定位偏差或拒绝授权时进入人工复核。通过后生成一次性凭证并锁定一份礼品库存。</p>'
        : filters('checkins', [{ k: 'event', label: '活动', opts: evOpts }, { k: 'status', label: '状态', opts: opts(CK_ST) }, { k: 'kw', label: '关键词', ph: '姓名 / 邮箱 / 凭证号' }])) + sum + table(heads, rows, review ? '暂无待复核记录' : '暂无数据') + pg.html;
    }
    return { title: '打卡核销', actions: tab === 'records' ? '<button class="btn" data-act="ckExport">导出 CSV</button>' : '', body: tabs + body };
  };
  F.lookup = (d) => { const st = ui('checkins'); st.code = d.code; st.fresh = null; render(); };
  A.ckExport = () => { csv('打卡核销记录.csv', ['记录编号', '活动', '姓名', '邮箱', '打卡时间', '方式', '状态', '凭证号', '有效期至', '核销时间', '核销人', '备注'], ckFilter().map((c) => [c.id, evName(ev(c.eventId)), c.name, c.email, fmt(c.at), METHOD[c.method], CK_ST[cst(c)][0], c.voucher, c.expAt ? fmt(c.expAt) : '', c.redeemedAt ? fmt(c.redeemedAt) : '', c.operator, c.note || c.reason])); log('打卡核销', '导出打卡记录', '按当前筛选条件'); save(); };
  A.ckApprove = (d) => {
    const c = S.checkins.find((x) => x.id === d.id), e = ev(c.eventId);
    if (cst(c) !== 'pending') return toast('该记录已被处理', true);
    if (!e || e.status === 'cancelled') return toast('活动已取消，无法通过复核', true);
    if (e.giftTotal && stock(e).left <= 0) return toast('礼品库存不足，无法发放凭证', true);
    modal({ title: '通过人工复核', okText: '通过并生成凭证', body: `<p>确认 ${esc(c.name)} 符合“${esc(evName(e))}”的参与资格？通过后生成一次性凭证（${e.voucherMins} 分钟内有效）并锁定一份礼品库存。</p>`,
      onOk: () => { if (cst(c) !== 'pending') return '该记录已被处理'; Object.assign(c, { status: 'issued', voucher: newCode(), expAt: Date.now() + e.voucherMins * 60000, note: '人工复核通过 · ' + S.user.name }); log('打卡核销', '人工复核通过', `${c.id} ${c.name}`); save(); toast('已通过，凭证号 ' + c.voucher); } });
  };
  A.ckReject = (d) => {
    const c = S.checkins.find((x) => x.id === d.id);
    modal({ title: '驳回人工复核', okText: '驳回', danger: 1, body: `<p>驳回 ${esc(c.name)} 的打卡申请，不生成凭证。</p><div class="fld"><label for="m-reason">驳回原因<b class="req">*</b></label><textarea id="m-reason" name="reason" rows="2" placeholder="例如：不在活动现场 / 已领取过礼品"></textarea></div>`,
      onOk: (fd) => { const r = (fd.reason || '').trim(); if (!r) return '请填写驳回原因'; if (cst(c) !== 'pending') return '该记录已被处理'; Object.assign(c, { status: 'rejected', note: r }); log('打卡核销', `人工复核驳回（${r}）`, `${c.id} ${c.name}`); save(); toast('已驳回'); } });
  };
  A.ckRedeem = (d) => {
    const c = S.checkins.find((x) => x.id === d.id), s = cst(c);
    if (s !== 'issued') return toast(s === 'redeemed' ? '该凭证已核销，请勿重复发放' : '凭证' + CK_ST[s][0] + '，无法核销', true);
    modal({ title: '确认核销', okText: '确认核销', body: `<p>核销后不可撤销，请确认已核对参与者身份。</p>${ckDetail(c)}`,
      onOk: () => { const now = cst(c); if (now === 'redeemed') return '该凭证已核销（返回原结果），请勿重复发放'; if (now !== 'issued') return '凭证' + CK_ST[now][0] + '，无法核销'; Object.assign(c, { status: 'redeemed', redeemedAt: Date.now(), operator: S.user.name }); ui('checkins').fresh = c.id; log('打卡核销', '核销凭证 ' + c.voucher, `${c.id} ${c.name}`); save(); toast('核销成功，请发放礼品'); } });
  };

  /* ----- 商品管理 ----- */
  const PR_FORM = (isNew) => [
    ['基本信息', [{ k: 'nameZh', label: '商品名称（中文）' }, { k: 'nameEn', label: '商品名称（English）', req: 1 }, { k: 'sku', label: 'SKU 编码', req: 1, ph: 'UKX-XXX-001' }, { k: 'price', label: '售价（GBP，含 VAT）', type: 'number', req: 1 }, { k: 'descZh', label: '商品描述（中文）', type: 'textarea' }, { k: 'descEn', label: '商品描述（English）', type: 'textarea' }]],
    ['规格与库存', [{ k: 'variants', label: '规格', ph: '多个规格用逗号分隔', hint: '例如：海军蓝, 赛车绿' }, { k: 'weight', label: '重量', ph: '例如 260g' }, isNew ? { k: 'stock', label: '初始库存', type: 'number', int: 1, req: 1 } : { k: 'stock', label: '当前库存', type: 'static', hint: '库存请在商品列表通过“调整库存”修改，以保留变更记录' }]],
    ['销售设置', [{ k: 'tag', label: '活动限定', type: 'checkbox', text: '标记为“活动限定”商品' }, { k: 'pickup', label: '履约方式', type: 'checkbox', text: '支持活动现场领取（免运费）' }]]
  ];
  V.products = (args) => {
    if (args[0] === 'new') return { title: '新建商品', crumb: ['商品管理', '#/products'], body: formHtml('product', '', PR_FORM(true), {}, '#/products') };
    const p = args[0] && S.products.find((x) => x.id === args[0]);
    if (args[0] && (!p || args[1] !== 'edit')) return V.notfound();
    if (p) return { title: '编辑商品 ' + p.id, crumb: ['商品管理', '#/products'], body: formHtml('product', p.id, PR_FORM(false), p, '#/products') };
    const f = ui('products').f;
    const list = S.products.filter((x) => has(f.kw, x.id, x.sku, x.nameZh, x.nameEn) && (!f.status || x.status === f.status) && (!f.stock || (f.stock === 'out' ? x.stock <= 0 : x.stock > 0 && x.stock <= LOW)));
    const pg = paged('products', list);
    return { title: '商品管理', actions: '<a class="btn primary" href="#/products/new">新建商品</a>', body:
      filters('products', [{ k: 'kw', label: '关键词', ph: '名称 / SKU / 编号' }, { k: 'status', label: '状态', opts: [['', '全部'], ['on', '上架'], ['off', '下架']] }, { k: 'stock', label: '库存', opts: [['', '全部'], ['low', `预警（≤ ${LOW}）`], ['out', '售罄']] }]) +
      table(['编号', '商品名称', 'SKU', '售价', '库存', '规格', '状态', '最后更新', '操作'], pg.rows.map((x) => [x.id, nameCell(x) + (x.tag ? '<span class="tag blue">活动限定</span>' : ''), `<code>${esc(x.sku)}</code>`, gbp(x.price), `${x.stock} ${stockTag(x)}`, wrap(esc(x.variants || '—')), tag(x.status === 'on' ? ['上架', 'green'] : ['下架', 'gray']), `${fmt(x.updatedAt)}<div class="sub">${esc(x.updatedBy)}</div>`,
        `<div class="ops">${link(`#/products/${x.id}/edit`, '编辑')}${act('prStock', x.id, '调整库存')}${act('prToggle', x.id, x.status === 'on' ? '下架' : '上架')}${x.status === 'off' ? act('prDelete', x.id, '删除', 'danger') : ''}</div>`])) + pg.html };
  };
  F.product = (d, form) => {
    const old = form.dataset.id && S.products.find((x) => x.id === form.dataset.id), { data, errs } = readForm(PR_FORM(!old), form);
    if (data.price === 0) errs.price = '售价必须大于 0';
    if (data.sku && S.products.some((x) => x !== old && x.sku.toUpperCase() === data.sku.toUpperCase())) errs.sku = 'SKU 已存在';
    if (Object.keys(errs).length) return showErrs(form, errs);
    let p = old;
    if (old) Object.assign(old, data, stamp()); else { p = Object.assign({ id: nextId('P'), status: 'off' }, data, stamp()); S.products.unshift(p); }
    log('商品管理', old ? '编辑商品' : '新建商品（下架）', `${p.sku} ${p.nameZh || p.nameEn}`); save(); toast(old ? '已保存' : '已保存，商品默认为下架状态'); location.hash = '#/products';
  };
  A.prToggle = (d) => {
    const p = S.products.find((x) => x.id === d.id), on = p.status !== 'on', nm = p.nameZh || p.nameEn;
    modal({ title: on ? '上架商品' : '下架商品', okText: on ? '上架' : '下架', body: `<p>${on ? `上架后“${esc(nm)}”在前台商城可见并可购买。` : `下架后“${esc(nm)}”在前台商城不可见；已支付订单不受影响。`}</p>${on && p.stock <= 0 ? '<p class="note warn">当前库存为 0，上架后前台显示“暂时售罄”。</p>' : ''}${on && !p.nameZh ? '<p class="note warn">缺少中文名称，前台中文页面将回退显示英文。</p>' : ''}`,
      onOk: () => { Object.assign(p, { status: on ? 'on' : 'off' }, stamp()); log('商品管理', on ? '上架商品' : '下架商品', `${p.sku} ${nm}`); save(); toast(on ? '已上架' : '已下架'); } });
  };
  A.prStock = (d) => {
    const p = S.products.find((x) => x.id === d.id);
    modal({ title: '调整库存', okText: '确认调整', body: `<p>${esc(p.nameZh || p.nameEn)}（<code>${esc(p.sku)}</code>）当前库存：<b>${p.stock}</b></p>
      <div class="fld"><label for="m-dir">调整方式</label><select id="m-dir" name="dir"><option value="in">入库（增加）</option><option value="out">出库（减少）</option></select></div>
      <div class="fld"><label for="m-qty">数量<b class="req">*</b></label><input id="m-qty" name="qty" type="number" min="1" step="1"></div>
      <div class="fld"><label for="m-why">原因<b class="req">*</b></label><input id="m-why" name="why" placeholder="例如：到货入库 / 盘点差异 / 破损"></div>`,
      onOk: (fd) => { const n = Number(fd.qty), why = (fd.why || '').trim(); if (!Number.isInteger(n) || n < 1) return '请输入大于 0 的整数数量'; if (!why) return '请填写调整原因'; if (fd.dir === 'out' && n > p.stock) return `出库数量不能大于当前库存（${p.stock}）`;
        p.stock += fd.dir === 'out' ? -n : n; Object.assign(p, stamp()); log('商品管理', `调整库存 ${fd.dir === 'out' ? '−' : '+'}${n}（${why}），调整后 ${p.stock}`, `${p.sku} ${p.nameZh || p.nameEn}`); save(); toast('库存已更新为 ' + p.stock); } });
  };
  A.prDelete = (d) => { const p = S.products.find((x) => x.id === d.id); modal({ title: '删除商品', okText: '删除', danger: 1, body: `<p>确定删除已下架商品“${esc(p.nameZh || p.nameEn)}”？删除后不可恢复。</p>`, onOk: () => { S.products = S.products.filter((x) => x !== p); log('商品管理', '删除商品', `${p.sku} ${p.nameZh || p.nameEn}`); save(); toast('已删除'); } }); };

  /* ----- 操作日志 ----- */
  V.logs = () => {
    const f = ui('logs').f, mods = ['活动管理', '景点管理', '打卡核销', '商品管理', '系统'];
    const list = S.logs.filter((l) => (!f.module || l.module === f.module) && has(f.kw, l.by, l.action, l.target)), pg = paged('logs', list);
    return { title: '操作日志', body: filters('logs', [{ k: 'module', label: '模块', opts: [['', '全部']].concat(mods.map((m) => [m, m])) }, { k: 'kw', label: '关键词', ph: '操作人 / 操作 / 对象' }]) + table(['时间（伦敦）', '操作人', '模块', '操作', '对象'], pg.rows.map((l) => [fmt(l.at), esc(l.by), l.module, wrap(esc(l.action)), wrap(esc(l.target))])) + pg.html };
  };
  V.notfound = () => ({ title: '页面不存在', body: '<section class="panel"><p>该页面不存在或记录已被删除。</p><p><a class="lnk" href="#/dashboard">返回工作台</a></p></section>' });

  /* ---------- shell / routing ---------- */
  const NAV = [['dashboard', '工作台'], ['events', '活动管理'], ['attractions', '景点管理'], ['checkins', '打卡核销'], ['products', '商品管理'], ['logs', '操作日志']];
  const parse = () => {
    let h = location.hash.replace(/^#\/?/, ''); const q = {}, i = h.indexOf('?');
    if (i >= 0) { new URLSearchParams(h.slice(i + 1)).forEach((v, k) => (q[k] = v)); h = h.slice(0, i); }
    const parts = h.split('/').filter(Boolean).map(decodeURIComponent);
    return { name: parts[0] || '', args: parts.slice(1), q };
  };
  let lastHash = null;
  function render() {
    const r = parse(), app = $('#app');
    if (!S.user) {
      if (r.name !== 'login') return location.replace('#/login');
      app.innerHTML = `<div class="login"><form data-form="login" novalidate><h1>UK City Experience</h1><p class="muted">管理后台</p>
        <div class="fld"><label for="l-acc">账号（工作邮箱）</label><input id="l-acc" name="acc" type="email" value="li.jun@ukcityexperience.example" autocomplete="username"></div>
        <div class="fld"><label for="l-pwd">密码</label><input id="l-pwd" name="pwd" type="password" value="demo-password" autocomplete="current-password"></div>
        <p class="err" id="l-err"></p><button class="btn primary block" type="submit">登录</button>
        <p class="hint">原型演示：已预填演示账号，直接点击“登录”即可。正式版管理员须启用多因素认证（MFA）。</p></form></div>`;
      return;
    }
    if (!r.name || r.name === 'login') return location.replace('#/dashboard');
    const v = (V[r.name] || V.notfound)(r.args, r.q), pend = S.checkins.filter((c) => cst(c) === 'pending').length;
    app.innerHTML = `<div class="shell"><aside class="side"><div class="brand">UK City Experience<small>管理后台</small></div>
        <nav>${NAV.map(([k, t]) => `<a href="#/${k}" class="${r.name === k ? 'on' : ''}">${t}${k === 'checkins' && pend ? `<em>${pend}</em>` : ''}</a>`).join('')}</nav>
        <div class="side-foot"><button class="lnk" data-act="reset">重置演示数据</button><span>原型演示 · 示例数据</span></div></aside>
      <div class="main"><header class="top"><span>伦敦 · ${fmt(Date.now())}（Europe/London）</span><span class="sp"></span><span>${esc(S.user.name)} · ${S.user.role}</span><button class="lnk" data-act="logout">退出登录</button></header>
        <div class="content"><div class="page-h"><div>${v.crumb ? `<a class="crumb" href="${v.crumb[1]}">‹ 返回${v.crumb[0]}</a>` : ''}<h1>${v.title}</h1></div><div class="page-act">${v.actions || ''}</div></div>${v.body}</div></div></div>`;
    if (location.hash !== lastHash) { window.scrollTo(0, 0); lastHash = location.hash; }
  }
  F.login = (d) => {
    if (!/^\S+@\S+\.\S+$/.test(d.acc || '') || !d.pwd) { $('#l-err').textContent = '请输入有效的账号和密码'; return; }
    S.user = { account: d.acc, name: 'Li Jun', role: '超级管理员' }; log('系统', '登录', d.acc); save(); location.hash = '#/dashboard';
  };
  A.logout = () => { log('系统', '退出登录', S.user.account); S.user = null; save(); location.hash = '#/login'; };
  A.reset = () => modal({ title: '重置演示数据', okText: '重置', danger: 1, body: '<p>将清除本浏览器中对演示数据的全部修改，并恢复为初始示例数据。</p>', onOk: () => { const u = S.user; S = window.ADMIN_SEED(); S.user = u; Object.keys(UI).forEach((k) => delete UI[k]); save(); toast('已恢复初始示例数据'); } });
  A.closeModal = closeModal;
  A.page = (d) => { ui(d.key).page = +d.p; render(); window.scrollTo(0, 0); };
  A.resetFilter = (d) => { UI[d.key] = { f: {}, page: 1 }; render(); };
  F.filter = (d, form) => { const st = ui(form.dataset.key); st.f = d; st.page = 1; render(); };
  F.modal = (d) => { if (!M) return; const err = M.onOk(d); if (err) { $('#m-err').textContent = err; return; } closeModal(); render(); };

  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const fn = A[el.dataset.act]; if (fn) { e.preventDefault(); fn(el.dataset, el); } });
  document.addEventListener('submit', (e) => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const fn = F[f.dataset.form]; if (fn) fn(Object.fromEntries(new FormData(f)), f); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && M) closeModal(); });
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  render();
})();
