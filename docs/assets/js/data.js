/* Demo content. All figures are illustrative sample data, not verified facts. */
(function () {
  const UKX = window.UKX;
  const D = (UKX.D = {});

  D.cities = [
    { id: 'london', name: { zh: '伦敦', en: 'London' }, live: true },
    { id: 'edinburgh', name: { zh: '爱丁堡', en: 'Edinburgh' } },
    { id: 'manchester', name: { zh: '曼彻斯特', en: 'Manchester' } },
    { id: 'bath', name: { zh: '巴斯', en: 'Bath' } },
    { id: 'york', name: { zh: '约克', en: 'York' } }
  ];

  D.cats = [
    { id: 'all', name: { zh: '全部', en: 'All' } },
    { id: 'landmark', name: { zh: '地标', en: 'Landmarks' } },
    { id: 'museum', name: { zh: '博物馆', en: 'Museums' } },
    { id: 'royal', name: { zh: '皇室', en: 'Royal' } },
    { id: 'market', name: { zh: '市集', en: 'Markets' } },
    { id: 'park', name: { zh: '公园', en: 'Parks' } }
  ];

  D.lines = {
    bakerloo: ['Bakerloo', '#b36305'], central: ['Central', '#e32017'], circle: ['Circle', '#ffd300'], district: ['District', '#00782a'],
    elizabeth: ['Elizabeth', '#6950a1'], jubilee: ['Jubilee', '#a0a5a9'], northern: ['Northern', '#111'], piccadilly: ['Piccadilly', '#003688'],
    victoria: ['Victoria', '#0098d4'], dlr: ['DLR', '#00a4a7'], hammersmith: ['H’smith & City', '#f3a9bb'], metropolitan: ['Metropolitan', '#9b0056']
  };

  D.attractions = [
    { id: 'british-museum', cat: 'museum', art: ['portico', 'dawn'], x: 200, y: 135,
      name: { zh: '大英博物馆', en: 'The British Museum' }, area: { zh: '布卢姆斯伯里', en: 'Bloomsbury' },
      blurb: { zh: '两百万年的人类历史，一座殿堂尽览。', en: 'Two million years of human history under one roof.' },
      desc: { zh: '大英博物馆成立于 1753 年，是世界上最早向公众开放的国家博物馆之一。馆藏涵盖罗塞塔石碑、帕特农神庙雕塑与中国瓷器厅。建议预留至少半天，并从中庭的大英图书馆阅览室开始。', en: 'Founded in 1753, the British Museum was among the first national museums open to the public. Highlights include the Rosetta Stone, the Parthenon sculptures and the Chinese ceramics gallery. Allow at least half a day and start beneath the Great Court.' },
      hours: { zh: '每日 10:00–17:00（周五至 20:30）', en: 'Daily 10:00–17:00 (Fri until 20:30)' }, price: { zh: '免费（特展另行收费）', en: 'Free (charges for special exhibitions)' },
      tube: [['Tottenham Court Road', ['central', 'northern', 'elizabeth']], ['Holborn', ['central', 'piccadilly']]], site: 'britishmuseum.org', mins: 180, pack: true },
    { id: 'tower-bridge', cat: 'landmark', art: ['bridge', 'dusk', ['shard']], x: 300, y: 266,
      name: { zh: '伦敦塔桥', en: 'Tower Bridge' }, area: { zh: '塔丘', en: 'Tower Hill' },
      blurb: { zh: '维多利亚时代的工程杰作，泰晤士河上的门户。', en: 'A Victorian engineering marvel and the gateway of the Thames.' },
      desc: { zh: '塔桥建成于 1894 年，至今仍会为过往船只升起桥面。登上高空玻璃步道可俯瞰泰晤士河，并参观保留完好的蒸汽机房。', en: 'Completed in 1894, the bridge still lifts for passing vessels. Walk the high-level glass floor above the Thames and visit the preserved Victorian engine rooms.' },
      hours: { zh: '每日 09:30–18:00', en: 'Daily 09:30–18:00' }, price: { zh: '成人 £13.40 起', en: 'Adults from £13.40' },
      tube: [['Tower Hill', ['circle', 'district']], ['London Bridge', ['jubilee', 'northern']]], site: 'towerbridge.org.uk', mins: 90 },
    { id: 'westminster', cat: 'landmark', art: ['bigben', 'dusk', ['bus']], x: 180, y: 250,
      name: { zh: '大本钟与议会大厦', en: 'Big Ben & Parliament' }, area: { zh: '威斯敏斯特', en: 'Westminster' },
      blurb: { zh: '伦敦的心跳，自 1859 年起准点敲响。', en: 'The heartbeat of London, chiming since 1859.' },
      desc: { zh: '伊丽莎白塔（俗称大本钟）与威斯敏斯特宫是英国议会民主的象征。最佳观赏位置在威斯敏斯特桥东侧；黄昏时分尤为动人。', en: 'Elizabeth Tower — Big Ben to most — and the Palace of Westminster are the emblem of British parliamentary democracy. The finest view is from the east side of Westminster Bridge at dusk.' },
      hours: { zh: '外观全天可观赏；内部导览需预约', en: 'Exterior at all hours; interior tours by booking' }, price: null,
      tube: [['Westminster', ['jubilee', 'circle', 'district']]], site: 'parliament.uk/visiting', mins: 45 },
    { id: 'st-pauls', cat: 'landmark', art: ['dome', 'mist'], x: 268, y: 200,
      name: { zh: '圣保罗大教堂', en: 'St Paul’s Cathedral' }, area: { zh: '伦敦金融城', en: 'City of London' },
      blurb: { zh: '雷恩爵士的穹顶，三百年来俯瞰伦敦城。', en: 'Wren’s great dome, watching over the City for three centuries.' },
      desc: { zh: '克里斯托弗·雷恩爵士于 1710 年完成的巴洛克杰作。登上 528 级台阶可至金回廊，尽览伦敦天际线；回音廊的声学效果闻名遐迩。', en: 'Sir Christopher Wren’s Baroque masterpiece, completed in 1710. Climb 528 steps to the Golden Gallery for the skyline, and test the acoustics of the Whispering Gallery.' },
      hours: { zh: '周一至周六 08:30–16:30', en: 'Mon–Sat 08:30–16:30' }, price: { zh: '成人 £26 起', en: 'Adults from £26' },
      tube: [['St Paul’s', ['central']]], site: 'stpauls.co.uk', mins: 100 },
    { id: 'london-eye', cat: 'landmark', art: ['eye', 'night'], x: 232, y: 270,
      name: { zh: '伦敦眼', en: 'The London Eye' }, area: { zh: '南岸', en: 'South Bank' },
      blurb: { zh: '三十分钟，缓缓升至伦敦上空 135 米。', en: 'Thirty unhurried minutes, 135 metres above London.' },
      desc: { zh: '位于泰晤士河南岸的悬臂式观景摩天轮，共 32 个观景舱。晴天可远眺 40 公里之外的温莎城堡。', en: 'A cantilevered observation wheel on the South Bank with 32 capsules. On a clear day you can see as far as Windsor Castle, 40 km away.' },
      hours: { zh: '每日 10:00–20:30（季节性调整）', en: 'Daily 10:00–20:30 (seasonal)' }, price: { zh: '成人 £29 起（线上预订）', en: 'Adults from £29 (online)' },
      tube: [['Waterloo', ['bakerloo', 'jubilee', 'northern']]], site: 'londoneye.com', mins: 60 },
    { id: 'buckingham', cat: 'royal', art: ['palace', 'dawn'], x: 125, y: 238,
      name: { zh: '白金汉宫', en: 'Buckingham Palace' }, area: { zh: '圣詹姆斯', en: 'St James’s' },
      blurb: { zh: '王室官邸与卫兵换岗仪式。', en: 'The royal residence and the Changing of the Guard.' },
      desc: { zh: '英国君主在伦敦的官邸。卫兵换岗仪式通常于上午举行，建议提前 45 分钟抵达林荫路一侧。国事厅仅在夏季对外开放。', en: 'The monarch’s London residence. The Changing of the Guard usually takes place in the morning — arrive 45 minutes early on The Mall side. The State Rooms open in summer only.' },
      hours: { zh: '换岗仪式：周一、三、五、日 11:00（以官方公告为准）', en: 'Guard change: Mon, Wed, Fri, Sun 11:00 (check official notice)' }, price: { zh: '外观免费；国事厅 £32 起', en: 'Exterior free; State Rooms from £32' },
      tube: [['Green Park', ['jubilee', 'piccadilly', 'victoria']], ['Victoria', ['victoria', 'circle', 'district']]], site: 'rct.uk', mins: 60 },
    { id: 'borough-market', cat: 'market', art: ['market', 'rose', ['shard']], x: 262, y: 276,
      name: { zh: '博罗市场', en: 'Borough Market' }, area: { zh: '萨瑟克', en: 'Southwark' },
      blurb: { zh: '千年历史的美食市集，伦敦人的厨房。', en: 'A thousand-year-old food market — London’s larder.' },
      desc: { zh: '伦敦最古老的食品市场之一，汇集手工奶酪、现烤面包与各国街头美食。周六最热闹，建议上午前往以避开人潮。', en: 'One of London’s oldest food markets: farmhouse cheese, fresh bread and street food from every corner of the world. Saturdays are busiest — go in the morning.' },
      hours: { zh: '周二至周六 10:00–17:00，周日至 16:00', en: 'Tue–Sat 10:00–17:00, Sun until 16:00' }, price: { zh: '免费入场', en: 'Free entry' },
      tube: [['London Bridge', ['jubilee', 'northern']]], site: 'boroughmarket.org.uk', mins: 75 },
    { id: 'greenwich', cat: 'park', art: ['observatory', 'garden'], x: 348, y: 338,
      name: { en: 'Royal Observatory Greenwich' }, area: { zh: '格林尼治', en: 'Greenwich' },
      blurb: { en: 'Stand astride the Prime Meridian, where time begins.' },
      desc: { en: 'Home of Greenwich Mean Time and the Prime Meridian line. Climb the hill through the Royal Park for one of the finest views in London, then watch the red time ball drop at 13:00 each day.' },
      hours: { en: 'Daily 10:00–17:00' }, price: { en: 'Adults from £20' },
      tube: [['Cutty Sark', ['dlr']]], site: 'rmg.co.uk', mins: 120, pack: true }
  ];

  D.tfl = [
    ['bakerloo', 'good'], ['central', 'minor', { zh: '因早前信号故障，全线轻微延误。', en: 'Minor delays due to an earlier signal failure.' }],
    ['circle', 'good'], ['district', 'planned', { zh: '周末计划维修：Earl’s Court 至 Wimbledon 区间停运，请改乘接驳巴士。', en: 'Planned weekend works: no service Earl’s Court – Wimbledon. Rail replacement buses run.' }],
    ['elizabeth', 'good'], ['jubilee', 'good'],
    ['northern', 'severe', { zh: 'Bank 支线因车辆故障严重延误，车票可在公交通用。', en: 'Severe delays on the Bank branch due to a faulty train. Tickets accepted on buses.' }],
    ['piccadilly', 'part', { zh: 'Acton Town 至 Uxbridge 区间暂停服务。', en: 'Part suspended between Acton Town and Uxbridge.' }],
    ['victoria', 'good'], ['dlr', 'good']
  ];
  D.weather = {
    now: { t: 8, feels: 5, icon: 'rain', txt: { zh: '小雨', en: 'Light rain' }, wind: 19, rain: 70, sunset: '15:56' },
    days: [['Mon', '周一', 'rain', 9, 5], ['Tue', '周二', 'cloud', 10, 6], ['Wed', '周三', 'sun', 8, 2], ['Thu', '周四', 'cloud', 9, 4], ['Fri', '周五', 'rain', 11, 7]]
  };

  D.events = [
    { id: 'trafalgar', art: ['column', 'rose', ['lantern', 'bus']], mode: 'reg', status: 'open', featured: true,
      name: { zh: '特拉法加广场新春城市探索日', en: 'Trafalgar Square New Year City Discovery Day' },
      blurb: { zh: '扫码打卡，领取限量珐琅徽章。', en: 'Scan, check in and collect a limited-edition enamel badge.' },
      desc: { zh: '在伦敦最负盛名的广场迎接农历新年。现场设有舞狮巡游、城市探索任务与文创市集。完成报名并在现场扫码打卡，即可凭一次性凭证在礼品台领取限量版“伦敦印记”珐琅徽章一枚。', en: 'Welcome the Lunar New Year in London’s most famous square, with lion dancing, a city discovery trail and a makers’ market. Register, scan the on-site QR code to check in, then show your one-time voucher at the gift desk for a limited-edition “London Stamps” enamel badge.' },
      start: '2027-02-07T11:00:00Z', end: '2027-02-07T17:00:00Z',
      venue: { zh: '特拉法加广场 · 北露台礼品台', en: 'Trafalgar Square · North Terrace gift desk' }, addr: 'Trafalgar Sq, London WC2N 5DN', x: 178, y: 208,
      host: { zh: 'UK City Experience × 伦敦华埠商会（示例）', en: 'UK City Experience × London Chinatown Association (sample)' },
      quota: 500, taken: 363, gift: { zh: '限量珐琅徽章 ×1', en: 'Limited-edition enamel badge ×1' }, giftTotal: 500, giftLeft: 137,
      rules: [{ zh: '每人限报名一次、限领一份礼品。', en: 'One registration and one gift per person.' }, { zh: '须在活动时段内于现场扫描动态二维码打卡。', en: 'Check in on site by scanning the rotating QR code during event hours.' }, { zh: '凭证生成后 15 分钟内有效，过期将释放库存。', en: 'Vouchers are valid for 15 minutes; expired vouchers release stock.' }, { zh: '礼品数量有限，领完即止。', en: 'Gifts are limited and available while stocks last.' }],
      contact: 'events@ukcityexperience.example', tube: [['Charing Cross', ['bakerloo', 'northern']]],
      note: { zh: '试运营案例：年份、时间、礼品数量及参与资格待项目方确认。', en: 'Pilot case: year, times, gift quantity and eligibility to be confirmed.' } },
    { id: 'southbank', art: ['eye', 'night', ['phonebox']], mode: 'walkin', status: 'open',
      name: { zh: '南岸冬季灯光漫步', en: 'South Bank Winter Lights Walk' },
      blurb: { zh: '无需报名，到场扫码即可参与。', en: 'No booking — just turn up and scan.' },
      desc: { zh: '沿泰晤士河南岸漫步，欣赏冬季灯光装置。无需提前报名，在伦敦眼旁的服务点扫码打卡，即可领取热饮兑换凭证。', en: 'Stroll the South Bank and enjoy the winter light installations. No registration needed — scan at the service point beside the London Eye for a hot-drink voucher.' },
      start: '2026-12-12T16:00:00Z', end: '2026-12-12T20:00:00Z',
      venue: { zh: '南岸 · 朱比利花园服务点', en: 'South Bank · Jubilee Gardens service point' }, addr: 'Belvedere Rd, London SE1 7PG', x: 232, y: 270,
      host: { zh: 'UK City Experience', en: 'UK City Experience' }, quota: null, taken: 0,
      gift: { zh: '热饮兑换券 ×1', en: 'Hot-drink voucher ×1' }, giftTotal: 300, giftLeft: 212,
      rules: [{ zh: '无需报名，现场扫码即可。', en: 'No registration; scan on site.' }, { zh: '每人限领一份。', en: 'One per person.' }],
      contact: 'events@ukcityexperience.example', tube: [['Waterloo', ['bakerloo', 'jubilee', 'northern']]] },
    { id: 'museum-late', art: ['portico', 'night'], mode: 'reg', status: 'full',
      name: { zh: '博物馆之夜：中文导览专场', en: 'Museum Late: Mandarin Guided Evening' },
      blurb: { zh: '闭馆后的大英博物馆，小团深度导览。', en: 'The British Museum after hours, in small groups.' },
      desc: { zh: '闭馆后的专属导览，由资深讲解员带领参观十件镇馆之宝。名额有限，报满即止。', en: 'An after-hours tour of ten masterpieces led by a senior guide. Places are strictly limited.' },
      start: '2026-12-18T18:30:00Z', end: '2026-12-18T20:30:00Z',
      venue: { zh: '大英博物馆 · 大中庭', en: 'The British Museum · Great Court' }, addr: 'Great Russell St, London WC1B 3DG', x: 200, y: 135,
      host: { zh: '示例合作机构', en: 'Sample partner institution' }, quota: 40, taken: 40, gift: null,
      rules: [{ zh: '须年满 12 岁。', en: 'Ages 12+.' }], contact: 'events@ukcityexperience.example', tube: [['Holborn', ['central', 'piccadilly']]] },
    { id: 'notting-hill', art: ['market', 'garden'], mode: 'reg', status: 'open',
      name: { en: 'Notting Hill Antiquarian Book Fair' },
      blurb: { en: 'Rare books, maps and prints along Portobello Road.' },
      desc: { en: 'Browse rare books, antique maps and prints from thirty independent dealers. Register for timed entry and a complimentary letterpress bookmark.' },
      start: '2027-01-16T10:00:00Z', end: '2027-01-16T16:00:00Z',
      venue: { en: 'Portobello Road · Tabernacle Hall' }, addr: '34–35 Powis Sq, London W11 2AY', x: 40, y: 150,
      host: { en: 'Sample partner' }, quota: 200, taken: 58, gift: { en: 'Letterpress bookmark ×1' }, giftTotal: 200, giftLeft: 142,
      rules: [{ en: 'One registration per person.' }], contact: 'events@ukcityexperience.example', tube: [['Ladbroke Grove', ['circle', 'hammersmith']]] },
    { id: 'greenwich-walk', art: ['observatory', 'mist'], mode: 'reg', status: 'cancelled',
      name: { zh: '格林尼治航海遗产徒步', en: 'Greenwich Maritime Heritage Walk' },
      blurb: { zh: '因天气原因取消。', en: 'Cancelled due to weather.' },
      desc: { zh: '本活动因天气预警取消。报名与核销已关闭，已报名用户已收到通知，礼品库存已释放。', en: 'This event has been cancelled due to a weather warning. Registration and redemption are closed, registered guests have been notified and gift stock released.' },
      start: '2026-12-05T10:00:00Z', end: '2026-12-05T13:00:00Z',
      venue: { zh: '卡蒂萨克号码头', en: 'Cutty Sark Gardens' }, addr: 'King William Walk, London SE10 9HT', x: 348, y: 338,
      host: { zh: 'UK City Experience', en: 'UK City Experience' }, quota: 60, taken: 31, gift: null, rules: [], contact: 'events@ukcityexperience.example', tube: [['Cutty Sark', ['dlr']]] }
  ];

  D.products = [
    { id: 'badge', art: ['pin', '#e9dfc8'], price: 8.5, stock: 120, tag: { zh: '活动限定', en: 'Event exclusive' },
      name: { zh: '“伦敦印记”珐琅徽章', en: '“London Stamps” Enamel Badge' }, variants: [{ zh: '海军蓝', en: 'Navy' }, { zh: '赛车绿', en: 'Racing green' }],
      desc: { zh: '硬珐琅工艺，镀黄铜边，直径 30mm。附收藏卡。', en: 'Hard enamel with brass plating, 30 mm. Comes on a collector’s card.' }, weight: '18g' },
    { id: 'tea', art: ['tea', '#dfe6d6'], price: 14, stock: 64,
      name: { zh: '英式早餐茶 · 城市纪念罐', en: 'English Breakfast Tea · City Caddy' }, variants: [{ zh: '125g 散茶', en: '125 g loose leaf' }, { zh: '40 茶包', en: '40 tea bags' }],
      desc: { zh: '阿萨姆与锡兰拼配，马口铁罐可重复使用。', en: 'An Assam and Ceylon blend in a reusable tin caddy.' }, weight: '260g' },
    { id: 'tote', art: ['tote', '#e3dbe2'], price: 16, stock: 80,
      name: { zh: '地铁圆标帆布袋', en: 'Roundel Canvas Tote' }, variants: [{ zh: '原色', en: 'Natural' }],
      desc: { zh: '12oz 有机棉帆布，内袋，可机洗。', en: '12 oz organic cotton canvas with inner pocket. Machine washable.' }, weight: '210g' },
    { id: 'mug', art: ['mug', '#efe2d2'], price: 12.5, stock: 0,
      name: { zh: '邮筒红骨瓷马克杯', en: 'Pillar-box Red Bone China Mug' }, variants: [{ zh: '350ml', en: '350 ml' }],
      desc: { zh: '斯塔福德郡骨瓷，可用于洗碗机。', en: 'Staffordshire bone china. Dishwasher safe.' }, weight: '340g' },
    { id: 'brolly', art: ['brolly', '#dde4ea'], price: 28, stock: 22,
      name: { zh: '绅士长柄雨伞', en: 'The City Gent Umbrella' }, variants: [{ zh: '海军蓝', en: 'Navy' }, { zh: '墨绿', en: 'Bottle green' }],
      desc: { zh: '防风伞骨，实木弯柄——伦敦生活必需品。', en: 'Wind-proof frame with a solid wood crook handle — a London essential.' }, weight: '480g' },
    { id: 'print', art: ['print', '#e8e0cf'], price: 22, stock: 35,
      name: { zh: '泰晤士天际线版画 A3', en: 'Thames Skyline Print, A3' }, variants: [{ zh: '无框', en: 'Unframed' }, { zh: '橡木框 (+£18)', en: 'Oak frame (+£18)' }], vp: [0, 18],
      desc: { zh: '艺术微喷，250g 无酸棉纸，限量编号 500 份。', en: 'Giclée on 250 gsm acid-free cotton paper. Numbered edition of 500.' }, weight: '120g' }
  ];

  D.couponDefs = {
    WELCOME10: { title: { zh: '新朋友礼遇', en: 'A Proper Welcome' }, off: { zh: '商城九折', en: '10% off shop' }, pct: 10, exp: '2027-03-31' },
    STAMPS3: { title: { zh: '探索者奖励', en: 'Explorer’s Reward' }, off: { zh: '立减 £5', en: '£5 off' }, amt: 5, exp: '2027-06-30' },
    TEATIME: { title: { zh: '下午茶伙伴礼', en: 'Afternoon Tea Partner Treat' }, off: { zh: '合作茶室 9 折', en: '10% off at partner tea rooms' }, partner: true, exp: '2027-02-28' }
  };

  D.packs = [
    { id: 'bm', size: 18, name: { zh: '大英博物馆 · 十大镇馆之宝', en: 'British Museum · Ten Masterpieces' }, items: { zh: '10 段讲解 · 馆内地图 · 任务卡', en: '10 audio stops · floor map · task cards' } },
    { id: 'thames', size: 12, name: { zh: '泰晤士河岸漫步路线', en: 'Thames Riverside Trail' }, items: { zh: '8 个地标 · 4.2 公里 · 离线地图', en: '8 landmarks · 4.2 km · offline map' } },
    { id: 'greenwich', size: 9, name: { zh: '格林尼治半日游', en: 'A Half-day in Greenwich' }, items: { zh: '6 个站点 · 讲解音频', en: '6 stops · audio guide' } }
  ];

  D.aiSamples = [
    { id: 'rosetta', conf: 0.94, art: '#3d3a37', name: { zh: '罗塞塔石碑', en: 'The Rosetta Stone' }, meta: { zh: '公元前 196 年 · 古埃及 · 4 号展厅', en: '196 BC · Ancient Egypt · Room 4' },
      text: { zh: '这块花岗闪长岩石碑刻有同一道诏书的三种文字：圣书体、世俗体与古希腊文。1822 年，商博良正是凭借它破译了失传千年的埃及象形文字。', en: 'This granodiorite slab carries one decree in three scripts: hieroglyphic, Demotic and Ancient Greek. In 1822 it gave Champollion the key to reading Egyptian hieroglyphs, lost for over a millennium.' } },
    { id: 'lewis', conf: 0.88, art: '#b79f7b', name: { zh: '刘易斯棋子', en: 'The Lewis Chessmen' }, meta: { zh: '约 1150–1200 年 · 挪威 · 40 号展厅', en: 'c. 1150–1200 · Norway · Room 40' },
      text: { zh: '以海象牙雕刻的中世纪棋子，1831 年发现于苏格兰刘易斯岛。神情各异的国王、王后与狂战士，是北欧中世纪艺术的代表。', en: 'Medieval chess pieces carved from walrus ivory, found on the Isle of Lewis in 1831. Their wide-eyed kings, queens and berserkers are icons of Norse medieval art.' } },
    { id: 'unknown', conf: 0.41, art: '#6c7a6b', name: { zh: '青铜器（待确认）', en: 'Bronze vessel (unconfirmed)' }, meta: { zh: '置信度不足', en: 'Low confidence' },
      alts: [{ zh: '商代青铜鼎', en: 'Shang dynasty bronze ding' }, { zh: '西周青铜簋', en: 'Western Zhou bronze gui' }, { zh: '以上都不是', en: 'None of these' }] }
  ];

  D.find = (list, id) => D[list].find((x) => x.id === id);
})();
