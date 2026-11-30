/* 管理后台演示数据。全部为示例数据；与手机端原型互不共享存储。 */
window.ADMIN_SEED = function () {
  const now = Date.now(), MIN = 60000, DAY = 86400000, BY = 'Li Jun';
  let s = 20261130;
  const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const f = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const L = (ms) => f.format(new Date(ms)).replace(' ', 'T');
  const day = (off, hm) => L(now + off * DAY).slice(0, 10) + 'T' + hm;
  const toMs = (str) => { const g = Date.parse(str + ':00Z'); return g + (g - Date.parse(L(g) + ':00Z')); };

  const GIVEN = ['Wei', 'Emma', 'Xiaoming', 'James', 'Li Na', 'Olivia', 'Chen Jie', 'Thomas', 'Yuki', 'Sophie', 'Hao', 'Charlotte', 'Min', 'George', 'Amelia', 'Jun', 'Harry', 'Ling', 'Oliver', 'Mei'];
  const SUR = ['Wang', 'Smith', 'Zhang', 'Jones', 'Li', 'Taylor', 'Chen', 'Brown', 'Liu', 'Wilson', 'Yang', 'Evans', 'Huang', 'Thomas', 'Zhao', 'Roberts', 'Wu', 'Walker', 'Zhou', 'Wright'];
  const person = (i) => { const name = GIVEN[i % 20] + ' ' + SUR[(i * 7 + Math.floor(i / 20)) % 20]; return { name, email: name.toLowerCase().replace(/\s+/g, '.') + (i + 1) + '@example.com' }; };
  const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.split('');
  const code = () => 'UKX-' + [0, 0, 0, 0].map(() => pick(CH)).join('') + '-' + (10 + Math.floor(rnd() * 89));
  const OPS = ['Emma W.', 'Li Jun', 'James T.'];

  const E = (o) => Object.assign({ nameZh: '', descZh: '', descEn: '', venueZh: '', addr: '', coord: '', host: 'UK City Experience', contact: 'events@ukcityexperience.example', mode: 'reg', quota: 0, giftName: '', giftTotal: 0, voucherMins: 15, rules: '', status: 'published', updatedAt: now - Math.floor(rnd() * 9 * DAY), updatedBy: BY }, o);
  const events = [
    E({ id: 'E-1006', nameZh: '国王十字冬季市集打卡周', nameEn: 'King’s Cross Winter Market Trail', descZh: '在运河市集完成扫码打卡，领取姜饼小礼盒。', descEn: 'Scan in at the canal-side market and collect a gingerbread gift box.', start: day(-1, '10:00'), end: day(2, '20:00'), venueZh: '国王十字 · 谷仓广场服务点', venueEn: 'King’s Cross · Granary Square service point', addr: 'Granary Sq, London N1C 4AA', coord: '51.5355, -0.1257', mode: 'walkin', giftName: '姜饼小礼盒', giftTotal: 120, rules: '无需报名，现场扫码即可。\n每人限领一份。' }),
    E({ id: 'E-1001', nameZh: '特拉法加广场新春城市探索日', nameEn: 'Trafalgar Square New Year City Discovery Day', descZh: '在特拉法加广场迎接农历新年：舞狮巡游、城市探索任务与文创市集。', descEn: 'Welcome the Lunar New Year in Trafalgar Square with lion dancing, a city trail and a makers’ market.', start: '2027-02-07T11:00', end: '2027-02-07T17:00', venueZh: '特拉法加广场 · 北露台礼品台', venueEn: 'Trafalgar Square · North Terrace gift desk', addr: 'Trafalgar Sq, London WC2N 5DN', coord: '51.5080, -0.1281', host: 'UK City Experience × 伦敦华埠商会（示例）', quota: 500, giftName: '限量珐琅徽章', giftTotal: 500, rules: '每人限报名一次、限领一份礼品。\n须在活动时段内于现场扫描动态二维码打卡。\n凭证生成后 15 分钟内有效，过期将释放库存。' }),
    E({ id: 'E-1002', nameZh: '南岸冬季灯光漫步', nameEn: 'South Bank Winter Lights Walk', descZh: '沿泰晤士河南岸欣赏冬季灯光装置。', descEn: 'Stroll the South Bank and enjoy the winter light installations.', start: '2026-12-12T16:00', end: '2026-12-12T20:00', venueZh: '南岸 · 朱比利花园服务点', venueEn: 'South Bank · Jubilee Gardens service point', addr: 'Belvedere Rd, London SE1 7PG', mode: 'walkin', giftName: '热饮兑换券', giftTotal: 300, rules: '无需报名，现场扫码即可。' }),
    E({ id: 'E-1003', nameZh: '博物馆之夜：中文导览专场', nameEn: 'Museum Late: Mandarin Guided Evening', descZh: '闭馆后的专属导览，参观十件镇馆之宝。', descEn: 'An after-hours tour of ten masterpieces.', start: '2026-12-18T18:30', end: '2026-12-18T20:30', venueZh: '大英博物馆 · 大中庭', venueEn: 'The British Museum · Great Court', addr: 'Great Russell St, London WC1B 3DG', host: '示例合作机构', quota: 40, rules: '须年满 12 岁。' }),
    E({ id: 'E-1004', nameEn: 'Notting Hill Antiquarian Book Fair', descEn: 'Rare books, antique maps and prints from thirty independent dealers.', start: '2027-01-16T10:00', end: '2027-01-16T16:00', venueEn: 'Portobello Road · Tabernacle Hall', addr: '34–35 Powis Sq, London W11 2AY', host: 'Sample partner', quota: 200, giftName: 'Letterpress bookmark', giftTotal: 200 }),
    E({ id: 'E-1005', nameZh: '格林尼治航海遗产徒步', nameEn: 'Greenwich Maritime Heritage Walk', descZh: '因天气预警取消。', descEn: 'Cancelled due to a weather warning.', start: '2026-12-05T10:00', end: '2026-12-05T13:00', venueZh: '卡蒂萨克号码头', venueEn: 'Cutty Sark Gardens', addr: 'King William Walk, London SE10 9HT', quota: 60, status: 'cancelled', cancelReason: '天气预警' }),
    E({ id: 'E-1007', nameZh: '考文特花园圣诞点灯夜', nameEn: 'Covent Garden Christmas Lights Switch-on', descZh: '点灯仪式与合唱表演，到场打卡领取纪念明信片。', descEn: 'The switch-on ceremony with carols; check in for a set of souvenir postcards.', start: day(-7, '16:00'), end: day(-7, '20:00'), venueZh: '考文特花园 · 广场东侧服务台', venueEn: 'Covent Garden · East Piazza desk', addr: 'The Piazza, London WC2E 8RF', quota: 80, giftName: '纪念明信片套装', giftTotal: 60, rules: '每人限领一份。' }),
    E({ id: 'E-1008', nameZh: '泰晤士河岸新年徒步', nameEn: 'Thames Path New Year Walk', descZh: '', descEn: 'A guided riverside walk from Westminster to Tower Bridge.', start: '2027-01-01T10:30', end: '2027-01-01T13:00', venueEn: 'Westminster Pier', quota: 50, status: 'draft' })
  ];

  let rn = 20000, cn = 10000, pi = 0;
  const regs = [], checkins = [];
  const addRegs = (eventId, n, base, cancelledEvery) => {
    const out = [];
    for (let i = 0; i < n; i++) { const p = person(pi++); const r = { id: 'R-' + ++rn, eventId, name: p.name, email: p.email, type: rnd() < 0.55 ? '游客' : '居民', at: base - Math.floor(rnd() * 12 * DAY) - MIN, status: cancelledEvery && i % cancelledEvery === cancelledEvery - 1 ? 'cancelled' : 'booked' }; regs.push(r); out.push(r); }
    return out;
  };
  addRegs('E-1001', 48, now, 16); addRegs('E-1003', 40, now); addRegs('E-1004', 15, now); addRegs('E-1005', 12, now);
  const cgStart = toMs(day(-7, '16:00'));
  addRegs('E-1007', 62, cgStart).slice(0, 45).forEach((r, i) => {
    const at = cgStart + Math.floor(rnd() * 210 * MIN), exp = i % 11 === 10;
    checkins.push({ id: 'C-' + ++cn, eventId: 'E-1007', name: r.name, email: r.email, at, method: i % 6 === 5 ? 'code' : 'qr', status: exp ? 'issued' : 'redeemed', voucher: code(), expAt: at + 15 * MIN, redeemedAt: exp ? null : at + Math.floor((2 + rnd() * 8) * MIN), operator: exp ? '' : pick(OPS), reason: '', note: '' });
  });
  const REASONS = ['扫码失败（二维码反光）', '定位偏差（室内）', '相机权限被拒绝', '动态口令已过期'];
  for (let i = 0; i < 34; i++) {
    const p = person(pi++), c = { id: 'C-' + ++cn, eventId: 'E-1006', name: p.name, email: p.email, method: i % 5 === 4 ? 'code' : 'qr', voucher: '', expAt: null, redeemedAt: null, operator: '', reason: '', note: '' };
    if (i < 4) Object.assign(c, { at: now - (2 + i * 3) * MIN, status: 'pending', method: 'staff', reason: REASONS[i] });
    else if (i < 9) { c.at = now - (1 + (i - 4) * 2) * MIN; Object.assign(c, { status: 'issued', voucher: code(), expAt: c.at + 15 * MIN }); }
    else if (i < 12) { c.at = now - (40 + i * 17) * MIN; Object.assign(c, { status: 'issued', voucher: code(), expAt: c.at + 15 * MIN }); }
    else { c.at = now - Math.floor((30 + rnd() * 1500) * MIN); Object.assign(c, { status: 'redeemed', voucher: code(), expAt: c.at + 15 * MIN, redeemedAt: c.at + Math.floor((2 + rnd() * 8) * MIN), operator: pick(OPS) }); }
    checkins.push(c);
  }
  checkins.sort((a, b) => b.at - a.at);
  regs.sort((a, b) => b.at - a.at);

  const A = (o) => Object.assign({ nameZh: '', areaZh: '', descZh: '', descEn: '', hoursZh: '', hoursEn: '', priceZh: '', priceEn: '', site: '', tube: '', coord: '', source: '官方公开信息', copyright: 'own', reviewer: 'Emma W.', status: 'published', updatedAt: now - Math.floor((1 + rnd() * 20) * DAY), updatedBy: BY }, o);
  const attractions = [
    A({ id: 'A-1001', nameZh: '大英博物馆', nameEn: 'The British Museum', cat: 'museum', areaZh: '布卢姆斯伯里', areaEn: 'Bloomsbury', descZh: '成立于 1753 年，馆藏涵盖罗塞塔石碑与帕特农神庙雕塑。', descEn: 'Founded in 1753; home to the Rosetta Stone and the Parthenon sculptures.', hoursZh: '每日 10:00–17:00（周五至 20:30）', hoursEn: 'Daily 10:00–17:00 (Fri until 20:30)', priceZh: '免费（特展另行收费）', priceEn: 'Free (charges for special exhibitions)', site: 'britishmuseum.org', tube: 'Tottenham Court Road, Holborn', coord: '51.5194, -0.1270' }),
    A({ id: 'A-1002', nameZh: '伦敦塔桥', nameEn: 'Tower Bridge', cat: 'landmark', areaZh: '塔丘', areaEn: 'Tower Hill', descZh: '建成于 1894 年，可登上高空玻璃步道。', descEn: 'Completed in 1894, with a high-level glass walkway.', hoursZh: '每日 09:30–18:00', hoursEn: 'Daily 09:30–18:00', priceZh: '成人 £13.40 起', priceEn: 'Adults from £13.40', site: 'towerbridge.org.uk', tube: 'Tower Hill, London Bridge', coord: '51.5055, -0.0754' }),
    A({ id: 'A-1003', nameZh: '大本钟与议会大厦', nameEn: 'Big Ben & Parliament', cat: 'landmark', areaZh: '威斯敏斯特', areaEn: 'Westminster', descZh: '伊丽莎白塔与威斯敏斯特宫，英国议会民主的象征。', descEn: 'Elizabeth Tower and the Palace of Westminster.', hoursZh: '外观全天可观赏；内部导览需预约', hoursEn: 'Exterior at all hours; interior tours by booking', site: 'parliament.uk/visiting', tube: 'Westminster', coord: '51.5007, -0.1246', status: 'review' }),
    A({ id: 'A-1004', nameZh: '圣保罗大教堂', nameEn: 'St Paul’s Cathedral', cat: 'landmark', areaZh: '伦敦金融城', areaEn: 'City of London', descZh: '雷恩爵士于 1710 年完成的巴洛克杰作。', descEn: 'Wren’s Baroque masterpiece, completed in 1710.', hoursZh: '周一至周六 08:30–16:30', hoursEn: 'Mon–Sat 08:30–16:30', priceZh: '成人 £26 起', priceEn: 'Adults from £26', site: 'stpauls.co.uk', tube: 'St Paul’s', coord: '51.5138, -0.0984' }),
    A({ id: 'A-1005', nameZh: '伦敦眼', nameEn: 'The London Eye', cat: 'landmark', areaZh: '南岸', areaEn: 'South Bank', descZh: '泰晤士河南岸的观景摩天轮，共 32 个观景舱。', descEn: 'An observation wheel on the South Bank with 32 capsules.', hoursZh: '每日 10:00–20:30（季节性调整）', hoursEn: 'Daily 10:00–20:30 (seasonal)', priceZh: '成人 £29 起（线上预订）', priceEn: 'Adults from £29 (online)', site: 'londoneye.com', tube: 'Waterloo', coord: '51.5033, -0.1196' }),
    A({ id: 'A-1006', nameZh: '白金汉宫', nameEn: 'Buckingham Palace', cat: 'royal', areaZh: '圣詹姆斯', areaEn: 'St James’s', descZh: '英国君主在伦敦的官邸，可观看卫兵换岗仪式。', descEn: 'The monarch’s London residence and the Changing of the Guard.', hoursZh: '换岗仪式：周一、三、五、日 11:00', hoursEn: 'Guard change: Mon, Wed, Fri, Sun 11:00', priceZh: '外观免费；国事厅 £32 起', priceEn: 'Exterior free; State Rooms from £32', site: 'rct.uk', tube: 'Green Park, Victoria', coord: '51.5014, -0.1419' }),
    A({ id: 'A-1007', nameZh: '博罗市场', nameEn: 'Borough Market', cat: 'market', areaZh: '萨瑟克', areaEn: 'Southwark', descZh: '伦敦最古老的食品市场之一。', descEn: 'One of London’s oldest food markets.', hoursZh: '周二至周六 10:00–17:00', hoursEn: 'Tue–Sat 10:00–17:00, Sun until 16:00', priceZh: '免费入场', priceEn: 'Free entry', site: 'boroughmarket.org.uk', tube: 'London Bridge', coord: '51.5055, -0.0910', status: 'draft', copyright: 'tbc' }),
    A({ id: 'A-1008', nameEn: 'Royal Observatory Greenwich', cat: 'park', areaZh: '格林尼治', areaEn: 'Greenwich', descEn: 'Home of Greenwich Mean Time and the Prime Meridian line.', hoursEn: 'Daily 10:00–17:00', priceEn: 'Adults from £20', site: 'rmg.co.uk', tube: 'Cutty Sark (DLR)', coord: '51.4769, -0.0005' })
  ];

  const P = (o) => Object.assign({ descZh: '', descEn: '', variants: '', weight: '', tag: false, pickup: false, status: 'on', updatedAt: now - Math.floor((1 + rnd() * 15) * DAY), updatedBy: BY }, o);
  const products = [
    P({ id: 'P-1001', sku: 'UKX-BDG-001', nameZh: '“伦敦印记”珐琅徽章', nameEn: '“London Stamps” Enamel Badge', price: 8.5, stock: 120, variants: '海军蓝, 赛车绿', weight: '18g', tag: true, pickup: true, descZh: '硬珐琅工艺，镀黄铜边，直径 30mm。', descEn: 'Hard enamel with brass plating, 30 mm.' }),
    P({ id: 'P-1002', sku: 'UKX-TEA-001', nameZh: '英式早餐茶 · 城市纪念罐', nameEn: 'English Breakfast Tea · City Caddy', price: 14, stock: 64, variants: '125g 散茶, 40 茶包', weight: '260g', descZh: '阿萨姆与锡兰拼配。', descEn: 'An Assam and Ceylon blend.' }),
    P({ id: 'P-1003', sku: 'UKX-TOT-001', nameZh: '地铁圆标帆布袋', nameEn: 'Roundel Canvas Tote', price: 16, stock: 80, variants: '原色', weight: '210g', descZh: '12oz 有机棉帆布。', descEn: '12 oz organic cotton canvas.' }),
    P({ id: 'P-1004', sku: 'UKX-MUG-001', nameZh: '邮筒红骨瓷马克杯', nameEn: 'Pillar-box Red Bone China Mug', price: 12.5, stock: 0, variants: '350ml', weight: '340g', descZh: '斯塔福德郡骨瓷。', descEn: 'Staffordshire bone china.' }),
    P({ id: 'P-1005', sku: 'UKX-UMB-001', nameZh: '绅士长柄雨伞', nameEn: 'The City Gent Umbrella', price: 28, stock: 8, variants: '海军蓝, 墨绿', weight: '480g', descZh: '防风伞骨，实木弯柄。', descEn: 'Wind-proof frame with a solid wood handle.' }),
    P({ id: 'P-1006', sku: 'UKX-PRT-001', nameZh: '泰晤士天际线版画 A3', nameEn: 'Thames Skyline Print, A3', price: 22, stock: 35, variants: '无框, 橡木框', weight: '120g', descZh: '限量编号 500 份。', descEn: 'Numbered edition of 500.' }),
    P({ id: 'P-1007', sku: 'UKX-SCF-001', nameZh: '伦敦地铁图丝巾', nameEn: 'Tube Map Silk Scarf', price: 35, stock: 12, variants: '90×90cm', weight: '60g', status: 'off', descZh: '样品阶段，暂未上架。', descEn: 'Sample stage; not yet listed.' })
  ];

  const logs = [
    { at: now - 35 * MIN, by: 'Emma W.', module: '打卡核销', action: '核销凭证', target: 'King’s Cross Winter Market Trail' },
    { at: now - 3 * 3600000, by: BY, module: '商品管理', action: '调整库存 −4（盘点差异）', target: 'UKX-UMB-001 绅士长柄雨伞' },
    { at: now - DAY, by: BY, module: '活动管理', action: '发布活动', target: 'E-1006 国王十字冬季市集打卡周' },
    { at: now - 2 * DAY, by: 'Emma W.', module: '景点管理', action: '提交审核', target: 'A-1003 大本钟与议会大厦' },
    { at: now - 4 * DAY, by: BY, module: '活动管理', action: '取消活动（天气预警）', target: 'E-1005 格林尼治航海遗产徒步' }
  ];

  return { user: null, events, regs, checkins, attractions, products, logs, seq: { E: 1008, A: 1008, P: 1007, C: cn, R: rn } };
};
