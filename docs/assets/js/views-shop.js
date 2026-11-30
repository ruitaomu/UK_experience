/* Shop (P1, scope TBC): catalogue, cart, checkout, simulated payment, orders */
(function () {
  const UKX = window.UKX, { T, C, esc, icon, L, S, D } = UKX, V = UKX.views, A = UKX.actions, F = UKX.forms;
  const pArt = (p) => UKX.partArt(p.art[0], p.art[1]);
  const priceOf = (p, v) => p.price + (p.vp ? p.vp[v] || 0 : 0);
  const cartCount = () => S.cart.reduce((n, l) => n + l.qty, 0);
  const cartBtn = () => `<a class="iconbtn badge-wrap" href="${L('/cart')}" aria-label="cart">${icon('bag')}${cartCount() ? `<em class="badge">${cartCount()}</em>` : ''}</a>`;
  const shopOff = () => ({ html: `${UKX.nav(T('文创商城', 'The City Shop'))}${UKX.empty('bag', T('商城暂未开放', 'The shop isn’t open yet'), T('商城入口已在后台关闭（首发范围待确认）。', 'The shop is switched off in the admin console (launch scope TBC).'), `<a class="btn" href="${L('/')}">${T('返回首页', 'Back to Home')}</a>`)}` });

  const totals = (pickup, code) => {
    const sub = S.cart.reduce((n, l) => n + priceOf(D.find('products', l.id), l.v) * l.qty, 0);
    const c = code && D.couponDefs[code];
    const disc = c ? Math.min(sub, c.pct ? Math.round(sub * c.pct) / 100 : c.amt || 0) : 0;
    const ship = pickup || sub === 0 ? 0 : sub - disc >= 40 ? 0 : 3.95;
    return { sub, disc, ship, total: Math.max(0, sub - disc) + ship };
  };

  V.shop = () => {
    if (!S.flags.shop) return shopOff();
    const html = `<header class="tophead"><div class="th-row"><div><span class="eyebrow">${T('自营文创', 'Our own goods')}</span><h1>${T('文创商城', 'The City Shop')}</h1></div>${cartBtn()}</div>
      <p class="th-sub">${T('英国设计 · 小批量制作 · 英镑结算', 'Designed in Britain · small batches · priced in GBP')}</p></header>
      <div class="pad"><div class="notice brass slim">${icon('gift')}<div>${T('活动限定商品支持“现场领取”，免运费。', 'Event exclusives can be collected on site — no delivery charge.')}</div></div>
      <div class="pgrid">${D.products.map((p) => `<a class="pcard ${p.stock ? '' : 'out'}" href="${L('/product/' + p.id)}"><div class="art">${pArt(p)}${p.tag ? `<span class="ribbon">${C(p.tag)}</span>` : ''}${p.stock ? '' : `<span class="soldout">${T('暂时售罄', 'Sold out')}</span>`}</div><b>${esc(C(p.name))}</b><span class="price">${UKX.gbp(p.price)}</span></a>`).join('')}</div>
      <p class="prov">${T('商城为 P1 待确认范围：配送区域、VAT、退换政策以项目方确认为准。', 'The shop is P1 (to be confirmed): delivery zones, VAT and returns policy are subject to sign-off.')}</p></div>`;
    return { html, tab: 'shop' };
  };

  V.product = ([id]) => {
    if (!S.flags.shop) return shopOff();
    const p = D.find('products', id);
    if (!p) return V.notfound();
    const u = UKX.ui; u.v = u.v || 0; u.qty = u.qty || 1;
    const html = `<div class="detail-hero sq"><div class="art">${pArt(p)}</div><div class="hero-nav"><button class="iconbtn glass" data-act="back" data-arg="/shop" aria-label="back">${icon('back')}</button><span></span>
        <button class="iconbtn glass" data-act="share" data-arg="${esc(C(p.name))}" aria-label="share">${icon('share')}</button><span class="glasswrap">${cartBtn()}</span></div></div>
      <article class="detail">
        <div class="chips">${p.tag ? `<span class="chip red">${C(p.tag)}</span>` : ''}${p.stock ? (p.stock < 30 ? `<span class="chip warn">${T(`仅剩 ${p.stock} 件`, `Only ${p.stock} left`)}</span>` : `<span class="chip ok">${T('有货', 'In stock')}</span>`) : `<span class="chip muted">${T('暂时售罄', 'Sold out')}</span>`}</div>
        <h1>${esc(C(p.name))}</h1><div class="bigprice">${UKX.gbp(priceOf(p, u.v))}<small>${T('含 VAT', 'incl. VAT')}</small></div>
        <p class="body">${esc(C(p.desc))}</p>
        <h2 class="h-sub">${T('规格', 'Options')}</h2>
        <div class="opts">${p.variants.map((v, i) => `<button class="${u.v === i ? 'on' : ''}" data-act="pVar" data-arg="${i}">${C(v)}</button>`).join('')}</div>
        <div class="qtyrow"><span>${T('数量', 'Quantity')}</span><div class="qty"><button data-act="pQty" data-arg="-1" aria-label="minus">${icon('minus')}</button><b>${u.qty}</b><button data-act="pQty" data-arg="1" aria-label="plus">${icon('plus')}</button></div></div>
        <div class="facts">
          <div><i>${icon('truck')}</i><span><small>${T('配送', 'Delivery')}</small>${T('英国境内 £3.95，满 £40 免运费，2–4 个工作日', 'UK £3.95, free over £40, 2–4 working days')}</span></div>
          <div><i>${icon('pin')}</i><span><small>${T('现场领取', 'Collect on site')}</small>${T('可在特拉法加广场活动礼品台领取', 'Collect at the Trafalgar Square event desk')}</span></div>
          <div><i>${icon('refresh')}</i><span><small>${T('退换', 'Returns')}</small>${T('签收后 14 天内可申请退换（政策待确认）', '14-day returns after delivery (policy TBC)')}</span></div>
          <div><i>${icon('info')}</i><span><small>${T('重量', 'Weight')}</small>${p.weight}</span></div>
        </div></article>`;
    const foot = p.stock ? `<div class="cta"><button class="btn ghost" data-act="addCart" data-arg="${p.id}">${T('加入购物袋', 'Add to bag')}</button><button class="btn block red" data-act="buyNow" data-arg="${p.id}">${T('立即购买', 'Buy now')}</button></div>`
      : `<div class="cta"><button class="btn block ghost" data-act="waitlist">${icon('bell')}${T('到货提醒', 'Notify me when back')}</button></div>`;
    return { html, foot };
  };
  A.pVar = (i) => { UKX.ui.v = +i; UKX.rerender(); };
  A.pQty = (d) => { UKX.ui.qty = Math.min(9, Math.max(1, (UKX.ui.qty || 1) + +d)); UKX.rerender(); };
  const add = (id) => {
    const v = UKX.ui.v || 0, l = S.cart.find((x) => x.id === id && x.v === v);
    if (l) l.qty = Math.min(9, l.qty + (UKX.ui.qty || 1)); else S.cart.push({ id, v, qty: UKX.ui.qty || 1 });
    UKX.save();
  };
  A.addCart = (id) => { add(id); UKX.rerender(); UKX.toast(T('已加入购物袋', 'Added to bag'), 'ok'); };
  A.buyNow = (id) => { add(id); UKX.go('/checkout'); };

  const lines = (ro) => S.cart.map((l, i) => { const p = D.find('products', l.id); return `<div class="cline"><div class="art">${pArt(p)}</div><div class="cl-b"><b>${esc(C(p.name))}</b><small>${C(p.variants[l.v])}</small><span class="price">${UKX.gbp(priceOf(p, l.v))}</span></div>
    ${ro ? `<span class="cl-q">×${l.qty}</span>` : `<div class="cl-r"><div class="qty sm"><button data-act="cQty" data-arg="${i}:-1" aria-label="minus">${icon(l.qty === 1 ? 'trash' : 'minus')}</button><b>${l.qty}</b><button data-act="cQty" data-arg="${i}:1" aria-label="plus">${icon('plus')}</button></div></div>`}</div>`; }).join('');
  const sumRows = (t, code) => `<div class="sum"><div><span>${T('商品小计', 'Subtotal')}</span><b>${UKX.gbp(t.sub)}</b></div>${t.disc ? `<div class="disc"><span>${T('优惠', 'Discount')} (${code})</span><b>−${UKX.gbp(t.disc)}</b></div>` : ''}<div><span>${T('运费', 'Delivery')}</span><b>${t.ship ? UKX.gbp(t.ship) : T('免费', 'Free')}</b></div><div class="tot"><span>${T('合计（含 VAT）', 'Total (incl. VAT)')}</span><b>${UKX.gbp(t.total)}</b></div></div>`;

  V.cart = () => {
    if (!S.flags.shop) return shopOff();
    if (!S.cart.length) return { html: `${UKX.nav(T('购物袋', 'Your bag'), { back: '/shop' })}${UKX.empty('bag', T('购物袋是空的', 'Your bag is empty'), T('去挑一件伦敦纪念品吧。', 'Find yourself a little piece of London.'), `<a class="btn" href="${L('/shop')}">${T('去逛逛', 'Browse the shop')}</a>`)}` };
    const t = totals(false, null);
    return { html: `${UKX.nav(T('购物袋', 'Your bag'), { back: '/shop' })}<div class="pad"><div class="card">${lines()}</div>
      ${t.sub < 40 ? `<div class="notice slim">${icon('truck')}<div>${T(`再买 ${UKX.gbp(40 - t.sub)} 即可免运费`, `Spend ${UKX.gbp(40 - t.sub)} more for free delivery`)}</div></div>` : `<div class="notice ok slim">${icon('check')}<div>${T('已享英国境内免运费', 'You’ve unlocked free UK delivery')}</div></div>`}
      ${sumRows(t)}</div>`, foot: `<div class="cta"><a class="btn block red" href="${L('/checkout')}">${T('去结算', 'Checkout')} · ${UKX.gbp(t.total)}</a></div>` };
  };
  A.cQty = (a) => { const [i, d] = a.split(':').map(Number); S.cart[i].qty += d; if (S.cart[i].qty < 1) S.cart.splice(i, 1); if (S.cart[i] && S.cart[i].qty > 9) S.cart[i].qty = 9; UKX.save(); UKX.rerender(); };

  V.checkout = () => {
    if (!S.flags.shop) return shopOff();
    if (!S.cart.length) return V.cart();
    const u = UKX.ui; u.ful = u.ful || 'ship';
    const usable = S.coupons.filter((c) => !D.couponDefs[c].partner);
    if (u.code === undefined) u.code = usable[0] || null;
    const t = totals(u.ful === 'pickup', u.code), usr = S.user || {};
    return { html: `${UKX.nav(T('结算', 'Checkout'), { back: '/cart' })}<form class="pad" id="co" data-form="checkout" novalidate>
      <h2 class="h-sub first">${T('收货方式', 'Fulfilment')}</h2>
      <div class="radios"><button type="button" class="${u.ful === 'ship' ? 'on' : ''}" data-act="coFul" data-arg="ship">${icon('truck')}<b>${T('英国境内配送', 'UK delivery')}</b><small>${T('2–4 个工作日 · 满 £40 免运费', '2–4 working days · free over £40')}</small></button>
        <button type="button" class="${u.ful === 'pickup' ? 'on' : ''}" data-act="coFul" data-arg="pickup">${icon('pin')}<b>${T('活动现场领取', 'Collect at event')}</b><small>${T('特拉法加广场 · 2 月 7 日 · 免运费', 'Trafalgar Square · 7 Feb · free')}</small></button></div>
      <h2 class="h-sub">${T('联系信息', 'Contact')}</h2>
      <label class="field"><span>${T('邮箱（接收订单确认）', 'Email (for your receipt)')} *</span><input name="email" type="email" inputmode="email" autocomplete="email" value="${esc(u.email || usr.email || '')}" placeholder="name@example.com"><em class="err"></em></label>
      <label class="field"><span>${T('收件人姓名', 'Full name')} *</span><input name="name" autocomplete="name" value="${esc(u.name || usr.name || '')}"><em class="err"></em></label>
      ${u.ful === 'ship' ? `<label class="field"><span>${T('地址', 'Address')} *</span><input name="addr" autocomplete="street-address" value="${esc(u.addr || '')}" placeholder="221B Baker Street"><em class="err"></em></label>
      <div class="field-row"><label class="field"><span>${T('城市', 'Town / city')}</span><input name="town" value="London"></label><label class="field"><span>${T('邮编', 'Postcode')} *</span><input name="pc" autocomplete="postal-code" value="${esc(u.pc || '')}" placeholder="NW1 6XE"><em class="err"></em></label></div>
      <p class="muted xs">${T('目前仅支持英国境内地址（配送区域待确认）。', 'UK addresses only for now (delivery zones TBC).')}</p>` : `<div class="notice slim">${icon('info')}<div>${T('付款后将生成取货码，活动当天在礼品台出示即可。', 'You’ll receive a collection code to show at the event desk.')}</div></div>`}
      <h2 class="h-sub">${T('优惠券', 'Coupon')} ${UKX.ptag('P2')}</h2>
      ${usable.length ? `<div class="opts">${usable.map((c) => `<button type="button" class="${u.code === c ? 'on' : ''}" data-act="coCode" data-arg="${c}">${C(D.couponDefs[c].off)}</button>`).join('')}<button type="button" class="${!u.code ? 'on' : ''}" data-act="coCode" data-arg="">${T('不使用', 'None')}</button></div>` : `<p class="muted sm">${T('暂无可用优惠券。可在首页领取新人券。', 'No coupons yet — claim the welcome offer on Home.')}</p>`}
      <h2 class="h-sub">${T('订单摘要', 'Order summary')}</h2><div class="card">${lines(true)}</div>${sumRows(t, u.code)}
      <p class="muted xs">${icon('lock')}${T('支付由 Stripe 安全处理，本站不保存银行卡信息。', 'Payments are handled securely by Stripe. We never store card details.')}</p></form>`,
      foot: `<div class="cta"><button class="btn block red" data-act="coSubmit">${icon('lock')}${T('前往安全支付', 'Pay securely')} · ${UKX.gbp(t.total)}</button></div>` };
  };
  const keep = () => { const f = UKX.$('#co'); if (f) Object.assign(UKX.ui, Object.fromEntries(new FormData(f))); };
  A.coFul = (v) => { keep(); UKX.ui.ful = v; UKX.rerender(); };
  A.coCode = (c) => { keep(); UKX.ui.code = c || null; UKX.rerender(); };
  A.coSubmit = () => {
    const form = UKX.$('#co'), d = Object.fromEntries(new FormData(form)), u = UKX.ui; let ok = true, first;
    const err = (n, m) => { const el = form.querySelector(`[name=${n}]`); if (!el) return; const f = el.closest('label'); f.classList.toggle('bad', !!m); f.querySelector('.err').textContent = m || ''; if (m) { ok = false; first = first || f; } };
    err('email', /^\S+@\S+\.\S+$/.test(d.email || '') ? '' : T('请输入有效的邮箱地址', 'Please enter a valid email'));
    err('name', (d.name || '').trim().length < 2 ? T('请输入收件人姓名', 'Please enter a name') : '');
    if (u.ful === 'ship') { err('addr', (d.addr || '').trim().length < 4 ? T('请输入地址', 'Please enter an address') : ''); err('pc', /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test((d.pc || '').trim()) ? '' : T('请输入有效的英国邮编', 'Please enter a valid UK postcode')); }
    if (!ok) { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const t = totals(u.ful === 'pickup', u.code);
    UKX.pending = { d, ful: u.ful, code: u.code, t, items: S.cart.map((l) => Object.assign({}, l)) };
    UKX.go('/pay');
  };

  V.pay = () => {
    const pd = UKX.pending;
    if (!pd) return V.cart();
    return { cls: 'stripe', html: `<div class="st-top"><button class="iconbtn" data-act="back" data-arg="/checkout" aria-label="back">${icon('back')}</button><b>UK City Experience Ltd</b><span class="chip warn sm">TEST MODE</span></div>
      <div class="st-amt"><small>${T('支付金额', 'Pay')}</small><b>${UKX.gbp(pd.t.total)}</b><span>${pd.items.reduce((n, l) => n + l.qty, 0)} ${T('件商品', 'item(s)')} · ${pd.ful === 'pickup' ? T('现场领取', 'Collect at event') : T('英国配送', 'UK delivery')}</span></div>
      <form class="st-form" data-form="pay">
        <div class="st-wallet"><button type="button" data-act="payWallet">Apple Pay</button><button type="button" data-act="payWallet">Google Pay</button></div><div class="st-or"><span>${T('或使用银行卡', 'Or pay with card')}</span></div>
        <label class="field"><span>${T('邮箱', 'Email')}</span><input value="${esc(pd.d.email)}" readonly></label>
        <label class="field"><span>${T('卡号', 'Card number')}</span><input value="4242 4242 4242 4242" inputmode="numeric" readonly></label>
        <div class="field-row"><label class="field"><span>${T('有效期', 'Expiry')}</span><input value="12 / 29" readonly></label><label class="field"><span>CVC</span><input value="123" readonly></label></div>
        <button class="btn block st-pay" type="submit">${T('支付', 'Pay')} ${UKX.gbp(pd.t.total)}</button>
        <p class="muted xs center">${T('演示页面 · 模拟 Stripe Checkout 托管支付页，不会产生真实扣款', 'Demo · simulated Stripe-hosted checkout. No real charge is made.')}</p>
      </form>` };
  };
  const doPay = (btn) => {
    btn.disabled = true; btn.classList.add('loading');
    UKX.later(() => {
      if (UKX.isOffline()) { btn.disabled = false; btn.classList.remove('loading'); return UKX.toast(T('支付未完成，未扣款。请检查网络后重试。', 'Payment not completed — you have not been charged. Check your connection and retry.'), 'bad'); }
      const pd = UKX.pending, id = 'UKX' + String(Date.now()).slice(-7);
      S.orders.unshift({ id, at: Date.now(), items: pd.items, t: pd.t, ful: pd.ful, code: pd.code, d: pd.d, status: 'paid', pickup: pd.ful === 'pickup' ? 'PK-' + Math.random().toString(36).slice(2, 7).toUpperCase() : null });
      if (pd.code) S.coupons = UKX.S.coupons = S.coupons.filter((c) => c !== pd.code);
      S.cart.length = 0; UKX.pending = null; UKX.save();
      location.replace(L('/order/' + id + '?new=1'));
    }, 1300);
  };
  F.pay = (d, form) => doPay(form.querySelector('button[type=submit]'));
  A.payWallet = () => doPay(UKX.$('.st-pay'));

  const ordStatus = (o) => ({ paid: [T('已支付 · 备货中', 'Paid · preparing'), 'ok'], cancel_req: [T('取消申请处理中', 'Cancellation requested'), 'warn'], refund_req: [T('退款申请处理中', 'Refund requested'), 'warn'] }[o.status]);
  V.order = ([id], q) => {
    const o = S.orders.find((x) => x.id === id);
    if (!o) return V.notfound();
    const st = ordStatus(o), steps = o.ful === 'pickup' ? [T('已支付', 'Paid'), T('已备货', 'Ready'), T('现场领取', 'Collected')] : [T('已支付', 'Paid'), T('备货中', 'Preparing'), T('已发货', 'Dispatched'), T('已签收', 'Delivered')];
    const saved = S.cart; S.cart = o.items; const ls = lines(true); S.cart = saved;
    return { html: `${UKX.nav(T('订单详情', 'Order'), { back: '/me/orders' })}<div class="pad">
      ${q.new ? `<div class="center"><div class="seal ok">${icon('check')}</div><h2 class="serif">${T('支付成功，谢谢惠顾', 'Payment received — thank you')}</h2><p class="muted">${T('订单确认已发送至', 'A receipt is on its way to')} <b>${esc(o.d.email)}</b></p></div>` : ''}
      <div class="card kv"><div><span>${T('订单号', 'Order no.')}</span><b class="mono">${o.id}</b></div><div><span>${T('下单时间', 'Placed')}</span><b>${UKX.fmtDT(new Date(o.at).toISOString())}</b></div><div><span>${T('状态', 'Status')}</span><b><span class="chip ${st[1]} sm">${st[0]}</span></b></div></div>
      <ol class="journey">${steps.map((s, i) => `<li class="${i < 1 ? 'done' : i === 1 ? 'now' : ''}"><i>${i < 1 ? icon('check') : i + 1}</i><span>${s}</span></li>`).join('')}</ol>
      ${o.pickup ? `<div class="pickup"><div>${UKX.qr(o.pickup)}</div><div><span class="eyebrow">${T('取货码', 'Collection code')}</span><b class="mono">${o.pickup}</b><small>${T('特拉法加广场 · 北露台礼品台 · 活动当日 11:00–17:00', 'Trafalgar Square · North Terrace desk · event day 11:00–17:00')}</small></div></div>` : `<div class="card kv"><div><span>${T('收件人', 'Deliver to')}</span><b>${esc(o.d.name)}</b></div><div><span>${T('地址', 'Address')}</span><b>${esc(o.d.addr)}, ${esc(o.d.town || 'London')} ${esc((o.d.pc || '').toUpperCase())}</b></div><div><span>${T('物流', 'Tracking')}</span><b>${T('发货后提供物流单号', 'Provided on dispatch')}</b></div></div>`}
      <div class="card">${ls}</div>${sumRows(o.t, o.code)}
      ${o.status === 'paid' ? `<button class="linkrow" data-act="ordReq" data-arg="${o.id}:cancel_req">${icon('x')}<span>${T('申请取消订单', 'Request cancellation')}</span>${icon('chev')}</button><button class="linkrow" data-act="ordReq" data-arg="${o.id}:refund_req">${icon('refresh')}<span>${T('申请退款 / 退换', 'Request a refund or return')}</span>${icon('chev')}</button>` : `<div class="notice warn slim">${icon('info')}<div>${T('申请已提交，客服将在 2 个工作日内通过邮件回复。', 'Request received — our team will reply by email within 2 working days.')}</div></div>`}
      <a class="linkrow" href="mailto:shop@ukcityexperience.example">${icon('mail')}<span>${T('联系客服', 'Contact support')}</span>${icon('chev')}</a></div>`,
      foot: q.new ? `<div class="cta"><a class="btn block" href="${L('/shop')}">${T('继续逛逛', 'Continue shopping')}</a></div>` : '' };
  };
  A.ordReq = (a) => { const [id, st] = a.split(':'); S.orders.find((o) => o.id === id).status = st; UKX.save(); UKX.rerender(); UKX.toast(T('申请已提交', 'Request submitted'), 'ok'); };
  UKX.ordStatus = ordStatus; UKX.pArt = pArt;
})();
