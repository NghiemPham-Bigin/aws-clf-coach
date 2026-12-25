/* Trụ Vững · AWS — bộ mô phỏng (dùng chung cho trang và bộ kiểm thử).
   Dựa trên bộ mô phỏng của Trụ Vững; các khối là dịch vụ AWS. Màn chơi nằm ở levels.js. */
(function (root) {
  const KINDS = ['static', 'read', 'write', 'job'];
  // Ngôn ngữ: theo lựa chọn của app AWS Coach (localStorage clf-lang); khi chạy test: biến môi trường TV_LANG
  const LANG = (() => { try { if (typeof localStorage !== 'undefined') return localStorage.getItem('clf-lang') === 'en' ? 'en' : 'vi'; } catch (e) {}
    return typeof process !== 'undefined' && process.env && process.env.TV_LANG === 'en' ? 'en' : 'vi'; })();
  const tr = (vi, en) => LANG === 'en' ? en : vi;
  const KNAME = LANG === 'en' ? { static: 'Images & static pages', read: 'Data reads', write: 'Data writes', job: 'Emails' } : { static: 'Ảnh & trang tĩnh', read: 'Đọc dữ liệu', write: 'Ghi dữ liệu', job: 'Gửi email' };

  // cap = sức chịu mỗi giây (theo "đơn vị việc"), base = độ trễ khi rảnh (ms), cost = $/giờ (số của game, không phải bảng giá AWS)
  const TYPES = {
    client: { name: tr('Người dùng', 'Users'), base: 0 },
    cdn: { name: 'CloudFront', full: 'Amazon CloudFront', base: 15, cap: 30000, cost: 25, desc: tr('CDN của AWS. Trả ảnh và trang tĩnh (lưu trong S3) từ edge location gần người dùng. Yêu cầu khác đi về origin qua cổng miss.', 'The AWS CDN. Serves images and static pages (stored in S3) from edge locations near users. Other requests go to the origin through the miss port.') },
    lb: { name: 'ALB', full: 'Application Load Balancer', base: 2, cap: 6000, cost: 15, desc: tr('Elastic Load Balancing. Chia yêu cầu cho các EC2 hoặc Lambda còn khoẻ (health check) và bỏ qua AZ đang gián đoạn.', 'Elastic Load Balancing. Spreads requests over healthy EC2 instances or Lambda (health checks) and skips an AZ that is down.') },
    apigw: { name: 'API Gateway', full: 'Amazon API Gateway', base: 10, cap: 10000, cost: 0, usage: 0.05, desc: tr('Cửa vào REST/HTTP API được quản lý, thường đặt trước Lambda. Không có máy để quản lý, trả tiền theo số request. Ở màn có dạy, bật cache trên stage để trả lượt đọc lặp lại ngay tại API Gateway.', 'A managed front door for REST/HTTP APIs, usually placed before Lambda. No servers to manage, billed per request. In the level that teaches it, turn on stage caching to answer repeated reads at API Gateway itself.') },
    app: { name: 'EC2', full: 'Amazon EC2', base: 40, max: 3, desc: tr('Máy chủ ảo. Chọn instance type, AZ và cách mua. Bật Auto Scaling để số instance tự tăng giảm theo tải.', 'Virtual servers. Choose the instance type, AZ and purchase option. Turn on Auto Scaling so the instance count follows the load.') },
    lambda: { name: 'Lambda', full: 'AWS Lambda', base: 25, cost: 0, usage: 0.5, desc: tr('Chạy code không cần quản lý máy chủ. Tự co giãn tới giới hạn concurrency, chạy sẵn trên nhiều AZ, trả tiền theo lượng việc thực làm. Chỉnh được bộ nhớ và provisioned concurrency. Nối từ SQS thì Lambda đọc hàng đợi thay cho worker.', 'Runs code without managing servers. Scales up to its concurrency limit, already runs across several AZs, billed by the work actually done. Memory and provisioned concurrency can be set. Wired from SQS, it reads the queue instead of workers.') },
    cache: { name: 'ElastiCache', full: 'Amazon ElastiCache', base: 2, desc: tr('Bộ nhớ đệm trong RAM (Redis OSS / Valkey). Trả lời lượt đọc lặp lại trong 2 ms; lượt trượt và lượt ghi đi xuống CSDL.', 'In-memory cache (Redis OSS / Valkey). Answers repeated reads in 2 ms; misses and writes go on to the database.') },
    db: { name: 'RDS', full: 'Amazon RDS', base: 15, desc: tr('CSDL quan hệ do AWS quản lý (vá lỗi, sao lưu). Ghi tốn gấp đôi đọc. Multi-AZ giữ một bản standby ở AZ khác và tự chuyển khi primary hỏng.', 'Relational database managed by AWS (patching, backups). Writes cost twice as much as reads. Multi-AZ keeps a standby in another AZ and fails over when the primary breaks.') },
    replica: { name: 'Read Replica', full: 'RDS Read Replica', base: 15, max: 4, desc: tr('Bản sao chỉ đọc của RDS (nhân bản bất đồng bộ). Gánh lượt đọc để primary lo ghi. Không thay cho Multi-AZ.', 'A read-only copy of RDS (asynchronous replication). Takes reads so the primary handles writes. Not a replacement for Multi-AZ.') },
    ddb: { name: 'DynamoDB', full: 'Amazon DynamoDB', base: 8, cap: 1e6, cost: 0, usage: 0.25, desc: tr('CSDL NoSQL serverless. Chế độ on-demand tự co giãn, dữ liệu nằm sẵn trên 3 AZ, trả tiền theo lượt đọc/ghi (ghi tốn gấp đôi). Chế độ provisioned: capacity cố định, rẻ hơn khi tải ổn định.', 'Serverless NoSQL database. On-demand mode scales by itself, data is already spread over 3 AZs, billed per read/write (writes cost double). Provisioned mode: fixed capacity, cheaper for steady load.') },
    queue: { name: 'SQS', full: 'Amazon SQS', base: 2, cost: 10, desc: tr('Hàng đợi tin nhắn được quản lý. Nhận việc ngay và giữ an toàn tới khi worker xử lý xong: tách rời các tầng.', 'Managed message queue. Accepts work at once and keeps it safe until a worker finishes it: decouples the tiers.') },
    worker: { name: 'EC2 Worker', full: tr('EC2 Worker', 'EC2 workers'), base: 0, cap: 25, cost: 15, max: 10, desc: tr('Instance lấy việc từ SQS rồi gửi email qua SES. Mỗi instance gửi 25 email/giây.', 'Instances that take jobs from SQS and send email through SES. Each instance sends 25 emails/second.') },
    prov: { name: 'SES', full: 'Amazon SES', base: 300, cap: 120, cost: 10, desc: tr('Dịch vụ gửi email của AWS, chạy theo Region. Trong game mỗi Region gửi tối đa 120 email/giây.', 'The AWS email service, per Region. In the game each Region sends at most 120 emails/second.') },
    dns: { name: 'Route 53', full: 'Amazon Route 53', base: 1, cost: 2, desc: tr('DNS của AWS. Nối tới hai Region: đường thường là active-active (chia đôi), đường dự phòng là failover. Health check phát hiện Region hỏng sau 3 giây rồi chuyển hết sang Region còn lại.', 'The AWS DNS service. Connect it to two Regions: two normal wires are active-active (half each), a fallback wire is failover. Health checks notice a failed Region after 3 seconds and send everything to the other one.') },
    waf: { name: 'AWS WAF', full: 'AWS WAF', base: 1, cost: 10, desc: tr('Tường lửa ứng dụng web. Gắn vào ALB hoặc API Gateway (không gắn thẳng vào EC2). Rate-based rule chặn bot gửi dồn dập.', 'Web application firewall. Attach it to an ALB or API Gateway (not straight to EC2). A rate-based rule blocks bots that flood requests.') },
    ecs: { name: 'ECS Fargate', full: 'Amazon ECS on AWS Fargate', base: 40, cap: 100, cost: 24, desc: tr('Chạy container không cần quản lý máy chủ. Service tự co giãn số task (min–max), task mới phục vụ sau 8 giây, trải sẵn trên hai AZ. Cần ALB phía trước.', 'Runs containers without managing servers. The service scales its task count (min–max), a new task serves after 8 seconds, already spread over two AZs. Needs an ALB in front.') },
    aurora: { name: 'Aurora', full: 'Amazon Aurora Serverless v2', base: 10, cap: 1500, cost: 10, usage: 0.3, desc: tr('CSDL quan hệ tương thích MySQL/PostgreSQL. Dữ liệu có 6 bản sao trên 3 AZ, tự chuyển sang reader khi writer hỏng. Bản Serverless v2 tự tăng giảm capacity và tính tiền theo lượng dùng.', 'MySQL/PostgreSQL-compatible relational database. Data has 6 copies across 3 AZs and fails over to a reader when the writer breaks. Serverless v2 scales capacity by itself and bills by use.') },
    proxy: { name: 'RDS Proxy', full: 'Amazon RDS Proxy', base: 1, cost: 15, desc: tr('Gom kết nối tới RDS hoặc Aurora. Lambda nối thẳng tới CSDL quan hệ mở quá nhiều kết nối, CSDL chỉ còn 40% sức; đi qua RDS Proxy thì dùng được hết.', 'Pools connections to RDS or Aurora. Lambda connected straight to a relational database opens too many connections and leaves it 40% of its capacity; through RDS Proxy it gets all of it.') },
    sns: { name: 'SNS', full: 'Amazon SNS', base: 2, cost: 2, desc: tr('Pub/sub: một tin nhắn được gửi tới mọi hàng đợi SQS đăng ký (fan-out). Mỗi hàng đợi có worker riêng, chậm hay hỏng không ảnh hưởng hàng đợi khác.', 'Pub/sub: one message goes to every subscribed SQS queue (fan-out). Each queue has its own workers, so one being slow or broken does not affect the others.') },
    stream: { name: 'Kinesis', full: 'Amazon Kinesis Data Streams', base: 5, cost: 15, max: 10, desc: tr('Luồng dữ liệu thời gian thực. Nhận lượt ghi sự kiện (click, log) qua cổng event; mỗi shard nhận 1.000 bản ghi/giây.', 'Real-time data stream. Takes event writes (clicks, logs) through the event port; each shard takes 1,000 records/second.') },
  };
  // Instance type / cỡ máy. n = tên hiển thị
  const TIERS = {
    app: { S: { cap: 100, cost: 40, n: 't3.medium' }, M: { cap: 220, cost: 70, n: 'm7g.large' }, L: { cap: 450, cost: 130, n: 'c7g.xlarge' } },
    cache: { S: { cap: 2000, cost: 20, n: 'cache.t4g.medium' }, L: { cap: 6000, cost: 45, n: 'cache.r7g.large' } },
    db: { S: { cap: 150, cost: 40, n: 'db.t4g.medium' }, M: { cap: 400, cost: 100, n: 'db.m7g.large' }, L: { cap: 1000, cost: 220, n: 'db.r7g.xlarge' } },
    replica: { S: { cap: 150, cost: 30, n: 'db.t4g.medium' }, M: { cap: 400, cost: 75, n: 'db.m7g.large' } },
  };
  // Cách mua EC2: hệ số nhân vào giá
  const BUY = { od: { n: 'On-Demand', f: 1 }, ri: { n: 'Savings Plans', f: 0.6 }, spot: { n: 'Spot', f: 0.3 } };
  const ZONES = { A: 'AZ 1a', B: 'AZ 1b', AB: 'AZ 1a + 1b' };
  const FLAVORS = ['us-east-1', 'ap-southeast-1'];   // Region của SES
  const CONC = [50, 200, 1000, 5000];                 // giới hạn concurrency của Lambda (5.000: đã xin tăng hạn mức)
  const ASG = { target: 0.6, warm: 20, cool: 15, maxCap: 10 };   // target tracking 60%, instance mới phục vụ sau 20 giây
  const ECS_WARM = 8;                                 // task Fargate mới phục vụ sau 8 giây
  const COLD = 250;                                   // ms thêm cho phần việc chạy trên môi trường Lambda mới (cold start)
  const PC = [0, 250, 500, 1000], PC_COST = 0.05;      // provisioned concurrency của Lambda: số môi trường luôn ấm, $/giờ mỗi đơn vị
  const MEM = { 512: { base: 50, f: 1 }, 1024: { base: 25, f: 1 }, 2048: { base: 14, f: 1.15 } };   // bộ nhớ Lambda: càng nhiều càng nhanh (thêm CPU)
  const DDB_PROV = [500, 1000, 2000, 4000], DDB_UNIT = 0.05;      // DynamoDB provisioned: capacity cố định, $/giờ mỗi đơn vị
  const CONN = 0.4;                                   // Lambda nối thẳng RDS/Aurora: CSDL chỉ còn 40% sức vì quá nhiều kết nối
  const ESM = 0.25;                                   // Lambda đọc SQS (event source mapping): email/giây trên mỗi đơn vị concurrency
  const APIGW_CACHE = 15;                             // $/giờ của cache trên stage API Gateway
  const DETECT = 3;                                   // Route 53 health check phát hiện Region hỏng sau 3 giây
  const WORK = {
    app: { static: 0.5, read: 1, write: 1.5, job: 0.5, jobInline: 3 },
    db: { read: 1, write: 2 },
    ddb: { read: 1, write: 2 },
    aurora: { read: 1, write: 2 },
  };
  const COMPUTE = ['app', 'lambda', 'ecs'], STORE = ['db', 'ddb', 'aurora'], RDBMS = ['db', 'aurora'];
  const DATA = ['db', 'replica', 'ddb', 'aurora', 'proxy'];
  const cport = [{ p: 'data', to: DATA }, { p: 'kv', to: ['cache'] }, { p: 'job', to: ['queue', 'sns'] }, { p: 'mail', to: ['prov'], max: 2 }, { p: 'event', to: ['stream'], max: 1 }];
  const PORTS = {
    client: [{ p: 'http', to: ['lb', 'apigw', 'app', 'dns', 'waf'], max: 1 }, { p: 'file', to: ['cdn'], max: 1 }],
    dns: [{ p: 'http', to: ['lb', 'apigw', 'app', 'waf'], max: 2 }],
    waf: [{ p: 'http', to: ['lb', 'apigw'], max: 1 }],
    cdn: [{ p: 'miss', to: ['lb', 'apigw', 'app', 'waf'], max: 1 }],
    lb: [{ p: 'http', to: ['app', 'lambda', 'ecs'] }],
    apigw: [{ p: 'http', to: ['lambda'] }],
    app: cport, lambda: cport, ecs: cport,
    cache: [{ p: 'miss', to: ['db', 'replica', 'ddb', 'aurora'] }],
    proxy: [{ p: 'data', to: ['db', 'aurora', 'replica'] }],
    sns: [{ p: 'job', to: ['queue'], max: 3 }],
    queue: [{ p: 'job', to: ['worker', 'lambda'] }],
    worker: [{ p: 'mail', to: ['prov'], max: 2 }],
  };
  const ALLOWED = Object.fromEntries(Object.entries(PORTS).map(([t, ps]) => [t, ps.flatMap(x => x.to)]));
  const portFor = (a, b) => (PORTS[a] || []).find(x => x.to.includes(b));
  const ORDER = ['client', 'dns', 'cdn', 'waf', 'lb', 'apigw', 'app', 'ecs', 'lambda', 'cache', 'proxy', 'sns', 'queue', 'worker', 'stream', 'replica', 'db', 'aurora', 'ddb', 'prov'];

  const LEVELS = [];

  // Dựng đáp án thành thiết kế (chưa có toạ độ)
  function answerDesign(level, which) {
    const [specs, edges] = which || level.answer;
    const nodes = [{ id: 'c', type: 'client', x: 0, y: 0, s: {} }];
    for (const sp of specs) {
      const [id, type, kv] = sp.split(':'); const s = {};
      (kv || '').split(',').filter(Boolean).forEach(q => { const [k, v] = q.split('='); s[k] = v === 'true' ? true : isNaN(+v) ? v : +v; });
      nodes.push({ id, type, x: 0, y: 0, s });
    }
    return { nodes, edges: edges.map(e => { const [a, b] = e.replace('!', '').split('>'); return { a, b, fb: e.endsWith('!') }; }) };
  }

  // Cách mua và cache API Gateway mà màn cho dùng: lấy từ đáp án, bẫy, thiết kế ban đầu (hoặc l.allow).
  // Spot chỉ có ở màn có sự cố thu hồi Spot, để Spot luôn đi kèm rủi ro như trên AWS thật.
  function allowOf(level) {
    if (level._allow) return level._allow;
    const specs = [level.answer, level.trap && level.trap.d, level.start].filter(Boolean).flatMap(x => x[0]);
    const buy = new Set(['od']), mem = new Set([1024]); let apigwCache = false, ddbProv = false;
    for (const sp of specs) {
      const m = /buy=(\w+)/.exec(sp); if (m) buy.add(m[1]);
      const k = /:lambda:.*mem=(\d+)/.exec(sp); if (k) mem.add(+k[1]);
      if (/:apigw:.*cache=true/.test(sp)) apigwCache = true;
      if (/:ddb:.*mode=prov/.test(sp)) ddbProv = true;
    }
    if ((level.events || []).some(e => e.e === 'spotReclaim')) buy.add('spot');
    const a = { buy: Object.keys(BUY).filter(k => buy.has(k)), mem: Object.keys(MEM).map(Number).filter(m => mem.has(m)), apigwCache, ddbProv, ...(level.allow || {}) };
    Object.defineProperty(level, '_allow', { value: a, enumerable: false, configurable: true });
    return a;
  }

  const isAsg = n => (n.type === 'app' && !!(n.s && n.s.asg)) || n.type === 'ecs';
  const zoneOf = n => n.type === 'ecs' ? 'AB' : (n.s && n.s.zone) || 'A';
  const count = n => { const s = n.s || {}; if (isAsg(n)) return n._act != null ? n._act : (s.min || 1); return s.count || 1; };
  const tierOf = n => TIERS[n.type][(n.s && n.s.tier) || 'S'];
  const buyF = n => (BUY[(n.s && n.s.buy) || 'od'] || BUY.od).f;
  const ddbProv = n => n.type === 'ddb' && n.s && n.s.mode === 'prov';
  const memOf = n => MEM[(n.s && n.s.mem) || 1024] || MEM[1024];
  function capOf(n) {
    const s = n.s || {};
    if (n.type === 'app') return tierOf(n).cap * count(n);
    if (n.type === 'ecs') return TYPES.ecs.cap * count(n);
    if (n.type === 'worker') return TYPES.worker.cap * (s.count || 1);
    if (n.type === 'replica') return tierOf(n).cap * (s.count || 1);
    if (n.type === 'stream') return 1000 * (s.count || 1);
    if (n.type === 'lambda') return s.conc || 1000;
    if (ddbProv(n)) return s.units || 1000;
    if (TIERS[n.type]) return tierOf(n).cap;
    return TYPES[n.type].cap || 1e9;
  }
  // Giá theo lượng dùng ($/giờ cho mỗi đơn vị việc mỗi giây); 0 nếu khối tính tiền cố định
  const usageOf = n => ddbProv(n) ? 0 : (TYPES[n.type].usage || 0) * (n.type === 'lambda' ? memOf(n).f : 1);
  // Chi phí cố định/giờ (Auto Scaling tính theo min; phần theo lượng dùng của Lambda, API Gateway, DynamoDB, Aurora tính khi chạy)
  function costOf(n) {
    const s = n.s || {};
    if (n.type === 'client') return 0;
    if (n.type === 'app') return Math.round(tierOf(n).cost * (isAsg(n) ? (s.min || 1) : (s.count || 1)) * buyF(n));
    if (n.type === 'ecs') return Math.round(TYPES.ecs.cost * (s.min || 1) * buyF(n));
    if (n.type === 'worker') return Math.round(TYPES.worker.cost * (s.count || 1) * buyF(n));
    if (n.type === 'replica') return tierOf(n).cost * (s.count || 1);
    if (n.type === 'stream') return TYPES.stream.cost * (s.count || 1);
    if (n.type === 'db') return tierOf(n).cost * (s.standby ? 2 : 1);
    if (n.type === 'lambda') return Math.round((s.pc || 0) * PC_COST);
    if (n.type === 'apigw') return s.cache ? APIGW_CACHE : 0;
    if (ddbProv(n)) return Math.round((s.units || 1000) * DDB_UNIT);
    if (TIERS[n.type]) return tierOf(n).cost;
    return TYPES[n.type].cost || 0;
  }
  const usageBased = n => !!usageOf(n) || isAsg(n);
  function totalCost(d) { return d.nodes.reduce((a, n) => a + costOf(n), 0); }

  function validate(level, d) {
    const errs = [];
    const by = Object.fromEntries(d.nodes.map(n => [n.id, n]));
    if (d.nodes.length - 1 > level.maxNodes) errs.push(tr(`Màn này cho tối đa ${level.maxNodes} khối.`, `This level allows at most ${level.maxNodes} blocks.`));
    if (level.palette) for (const n of d.nodes) if (n.type !== 'client' && !level.palette.includes(n.type)) errs.push(tr(`Màn này không có ${TYPES[n.type].name}.`, `${TYPES[n.type].name} is not available in this level.`));
    if (level.tiers) for (const n of d.nodes) { const ok = level.tiers[n.type]; if (ok && !ok.includes((n.s && n.s.tier) || 'S')) errs.push(tr(`Màn này chỉ có ${TYPES[n.type].name} ${ok.map(k => TIERS[n.type][k].n).join(', ')}.`, `This level only offers ${TYPES[n.type].name} ${ok.map(k => TIERS[n.type][k].n).join(', ')}.`)); }
    const ok = allowOf(level);
    for (const n of d.nodes) {
      const s = n.s || {};
      if (['app', 'worker', 'ecs'].includes(n.type) && !ok.buy.includes(s.buy || 'od')) errs.push(tr(`Màn này chỉ cho mua EC2 theo ${ok.buy.map(k => BUY[k].n).join(', ')}.`, `This level only offers ${ok.buy.map(k => BUY[k].n).join(', ')} for compute.`));
      if (n.type === 'ddb' && s.mode === 'prov' && !ok.ddbProv) errs.push(tr('Màn này chỉ có DynamoDB on-demand: lưu lượng khó đoán nên không đặt trước capacity được.', 'This level only offers DynamoDB on-demand: traffic is unpredictable, so capacity cannot be planned ahead.'));
      if (n.type === 'lambda' && !ok.mem.includes(+(s.mem || 1024))) errs.push(tr(`Màn này chỉ cho Lambda ${ok.mem.join(' / ')} MB.`, `This level only offers Lambda with ${ok.mem.join(' / ')} MB.`));
      if (n.type === 'apigw' && s.cache && !ok.apigwCache) errs.push(tr('Màn này không bật được cache của API Gateway: phản hồi là dữ liệu riêng của từng người dùng.', 'API Gateway caching is not available in this level: every response is specific to one user.'));
    }
    for (const e of d.edges) {
      const a = by[e.a], b = by[e.b];
      if (!a || !b) continue;
      if (!(ALLOWED[a.type] || []).includes(b.type)) errs.push(tr(`${TYPES[a.type].name} không nối được tới ${TYPES[b.type].name}.`, `${TYPES[a.type].name} cannot connect to ${TYPES[b.type].name}.`));
    }
    const out = id => d.edges.filter(e => e.a === id).map(e => by[e.b]).filter(Boolean);
    const ins = id => d.edges.filter(e => e.b === id).map(e => by[e.a]).filter(Boolean);
    const cl = d.nodes.find(n => n.type === 'client');
    if (out(cl.id).filter(x => x.type !== 'cdn').length > 1) errs.push(tr('Người dùng chỉ vào qua một cửa http. Muốn chia cho nhiều EC2, hãy đặt ALB ở giữa.', 'Users come in through one http door. To spread over several EC2 blocks, put an ALB in between.'));
    if (out(cl.id).filter(x => x.type === 'cdn').length > 1) errs.push(tr('Người dùng chỉ nối một CloudFront.', 'Users connect to one CloudFront only.'));
    for (const n of d.nodes) {
      const o = out(n.id), s = n.s || {};
      if (n.type === 'cdn' && o.length > 1) errs.push(tr('CloudFront chỉ chuyển về một origin.', 'CloudFront forwards to one origin only.'));
      if (o.filter(x => x.type === 'prov').length > 2) errs.push(tr('Mỗi khối chỉ nối tối đa hai SES: một chính, một dự phòng.', 'Each block connects to at most two SES: one primary, one fallback.'));
      if (COMPUTE.includes(n.type) && o.filter(x => [...STORE, 'proxy'].includes(x.type)).length > 1) errs.push(tr(`${TYPES[n.type].name} chỉ nối một CSDL chính (RDS, Aurora, DynamoDB hoặc RDS Proxy).`, `${TYPES[n.type].name} connects to one primary database only (RDS, Aurora, DynamoDB or RDS Proxy).`));
      if (n.type === 'proxy' && o.filter(x => RDBMS.includes(x.type)).length > 1) errs.push(tr('RDS Proxy chỉ đứng trước một CSDL chính.', 'RDS Proxy sits in front of one primary database only.'));
      if (n.type === 'lambda' && ins(n.id).some(x => x.type === 'queue') && ins(n.id).some(x => x.type !== 'queue')) errs.push(tr('Lambda đọc SQS thì không nhận yêu cầu http cùng lúc. Dùng hai khối Lambda.', 'A Lambda that reads SQS does not take http requests too. Use two Lambda blocks.'));
      if (n.type === 'dns' && d.edges.filter(e => e.a === n.id && e.fb).length > 1) errs.push(tr('Route 53: chỉ một đường dự phòng (failover).', 'Route 53: only one fallback (failover) wire.'));
      if (isAsg(n)) {
        if (ins(n.id).some(x => x.type !== 'lb')) errs.push(tr('Auto Scaling group cần ALB phía trước để chia tải cho các instance mới.', 'An Auto Scaling group needs an ALB in front to spread load over new instances.'));
        if ((s.min || 1) > (s.max || 4)) errs.push(tr('Auto Scaling: min không được lớn hơn max.', 'Auto Scaling: min cannot be greater than max.'));
      } else {
        const mx = TYPES[n.type].max;
        if (mx && (s.count || 1) > mx) errs.push(tr(`${TYPES[n.type].name}: tối đa ${mx} instance mỗi khối${n.type === 'app' ? ' (bật Auto Scaling để có nhiều hơn)' : ''}.`, `${TYPES[n.type].name}: at most ${mx} instances per block${n.type === 'app' ? ' (turn on Auto Scaling for more)' : ''}.`));
        if (n.type === 'app' && (s.count || 1) > 1 && ins(n.id).some(x => x.type !== 'lb')) errs.push(tr('Nhiều EC2 cần ALB phía trước để chia tải và health check. Không có ALB, người dùng chỉ vào được một instance.', 'Several EC2 instances need an ALB in front to spread load and run health checks. Without one, users reach only one instance.'));
        if (n.type === 'app' && s.zone === 'AB') errs.push(tr('Một nhóm EC2 cố định chỉ nằm ở một AZ. Muốn trải trên hai AZ, bật Auto Scaling hoặc dùng hai khối EC2.', 'A fixed EC2 group lives in one AZ. To span two AZs, turn on Auto Scaling or use two EC2 blocks.'));
      }
    }
    return [...new Set(errs)];
  }

  // Mô phỏng. Trả về chuỗi thời gian và kết quả chấm.
  // Sự cố AZ, Region và SES có thể rơi vào bất kỳ AZ / Region nào: chạy mọi trường hợp, chấm theo trường hợp xấu nhất.
  function variants(level) {
    const ev = level.events || [];
    let out = [{ ev, flip: false, tag: '' }];
    const fork = (has, alts) => { if (!has) return; out = out.flatMap(v => alts.map(f => f(v))); };
    fork(ev.some(e => e.e === 'zoneDown'), ['A', 'B'].map(z => v => ({ ...v, ev: v.ev.map(e => e.e === 'zoneDown' ? { ...e, zone: z } : e), tag: v.tag + ' ' + ZONES[z] })));
    fork(ev.some(e => e.e === 'provOut'), FLAVORS.map(f => v => ({ ...v, ev: v.ev.map(e => e.e === 'provOut' ? { ...e, flavor: f } : e), tag: v.tag + ' SES ' + f })));
    fork(ev.some(e => e.e === 'regionDown'), [false, true].map(x => v => ({ ...v, flip: x, tag: v.tag + (x ? ' R2' : ' R1') })));
    return out;
  }
  function simulate(level, d) {
    const vs = variants(level);
    if (vs.length === 1) return simulate1(level, d);
    let worst = null;
    for (const v of vs) {
      const o = simulate1({ ...level, events: v.ev, _flipRegion: v.flip }, JSON.parse(JSON.stringify(d)));
      o.res.events = v.ev; o.res.variant = v.tag.trim();
      const lost = o.res.lost.reduce((a, x) => a + x.v, 0);
      const key = [o.res.pass ? 1 : 0, o.res.stars, -lost];
      if (!worst || key[0] < worst.key[0] || (key[0] === worst.key[0] && (key[1] < worst.key[1] || (key[1] === worst.key[1] && key[2] < worst.key[2])))) worst = { o, key };
    }
    return worst.o;
  }
  function simulate1(level, d) {
    const T = level.t;
    const by = Object.fromEntries(d.nodes.map(n => [n.id, n]));
    const kids = {}, par = {}; d.nodes.forEach(n => { kids[n.id] = []; par[n.id] = []; });
    d.edges.forEach(e => { if (by[e.a] && by[e.b]) { kids[e.a].push({ n: by[e.b], fb: !!e.fb, e }); par[e.b].push(by[e.a]); } });
    function provs(id) {
      const p = kids[id].filter(c => c.n.type === 'prov');
      if (!p.length) return null;
      const main = p.find(c => !c.fb) || p[0];
      const fb = p.find(c => c !== main) || null;
      return { main: main.n, fb: fb && fb.n };
    }
    // Lambda có SQS phía trước là consumer (event source mapping): chạy như worker
    const consumer = n => n.type === 'lambda' && par[n.id].some(p => p.type === 'queue');
    const isWorker = n => n.type === 'worker' || consumer(n);
    const rank = n => ORDER.indexOf(consumer(n) ? 'worker' : n.type);
    const nodes = [...d.nodes].sort((a, b) => rank(a) - rank(b));
    const fbProv = new Set();
    d.nodes.forEach(n => { const p = provs(n.id); if (p && p.fb) fbProv.add(p.fb.id); });
    const ev = level.events || [];
    const hit0 = level.hit ?? 0.85;
    // Region chính (cho sự cố regionDown): mọi khối đi tới được từ đường chính của Route 53.
    // Khối dùng chung giữa hai Region chỉ còn sống nếu là dịch vụ toàn cầu hoặc nhân bản sẵn (DynamoDB global table, Aurora Global, SES, CloudFront)
    const region1 = new Set();
    const dnsNode = d.nodes.find(n => n.type === 'dns');
    if (dnsNode && kids[dnsNode.id].length) {
      const ch = kids[dnsNode.id];
      let first = ch.find(c => !c.fb) || ch[0], other = ch.find(c => c !== first);
      if (level._flipRegion && other) [first, other] = [other, first];
      const reach = start => { const seen = new Set(), st = [start.id]; while (st.length) { const id = st.pop(); if (seen.has(id)) continue; seen.add(id); kids[id].forEach(c => st.push(c.n.id)); } return seen; };
      const r1 = reach(first.n), r2 = other ? reach(other.n) : new Set();
      for (const id of r1) if (!r2.has(id) || !['ddb', 'aurora', 'prov', 'cdn'].includes(by[id].type)) region1.add(id);
    } else d.nodes.forEach(n => { if (!['client', 'cdn', 'prov'].includes(n.type)) region1.add(n.id); });   // chỉ một Region: mọi khối trong Region đều gián đoạn
    const totals = {}; KINDS.forEach(k => totals[k] = { sent: 0, ok: 0, lat: 0 });
    const lostBy = {};
    const nodeStat = {}; d.nodes.forEach(n => nodeStat[n.id] = { peak: 0, rej: 0, down: 0 });
    const backlog = {}; d.nodes.forEach(n => { if (n.type === 'queue') backlog[n.id] = []; });
    const job = { made: 0, onTime: 0, late: 0 };
    const series = [];
    const used = {};   // lượng việc cộng dồn của các khối tính tiền theo dùng
    const asgs = d.nodes.filter(isAsg);
    asgs.forEach(n => { n._act = n.s.min || 1; n._pend = []; n._sum = 0; n._low = 0; });
    const lam = {}; // Lambda: lượng việc gần đây để biết môi trường nào còn ấm
    const within = (level.rules.find(r => r.m === 'delivered') || { within: 1e9 }).within;

    for (let t = 0; t < T; t++) {
      let mult = 1, bots = 1;
      for (const e of ev) {
        if (e.e === 'spike' && t >= e.from && t < e.to) mult *= e.x;
        if (e.e === 'ramp' && t >= e.from && t < (e.hold ?? T)) mult *= t < e.to ? 1 + (e.x - 1) * (t - e.from) / (e.to - e.from) : e.x;
        if (e.e === 'bots' && t >= e.from && t < e.to) bots *= e.x;
      }
      const flush = ev.find(e => e.e === 'cacheFlush' && t >= e.at);
      const hit = flush ? hit0 * Math.min(1, (t - flush.at) / 20) : hit0;
      const regDown = ev.find(e => e.e === 'regionDown' && t >= e.from && t < e.to);
      const down = n => {
        if (regDown && region1.has(n.id) && n.type !== 'dns') return tr('Region chính gián đoạn', 'The primary Region is down');
        for (const e of ev) {
          if (t < (e.from ?? 1e9) || t >= (e.to ?? -1)) continue;
          const zone = zoneOf(n);
          if (e.e === 'zoneDown' && n.type === 'app' && zone === e.zone) return tr('AZ 1' + e.zone.toLowerCase() + ' gián đoạn', 'AZ 1' + e.zone.toLowerCase() + ' is down');
          if (e.e === 'provOut' && n.type === 'prov' && (n.s.flavor || FLAVORS[0]) === e.flavor) return tr('SES ' + e.flavor + ' gián đoạn', 'SES ' + e.flavor + ' is down');
          if (e.e === 'dbDown' && n.type === 'db' && (!n.s.standby || t < e.from + 1)) return tr('RDS primary hỏng', 'RDS primary failed');
          if (e.e === 'dbDown' && n.type === 'aurora' && t < e.from + 1) return tr('Aurora writer hỏng, đang chuyển sang reader', 'Aurora writer failed, failing over to a reader');
          if (e.e === 'spotReclaim' && ['app', 'worker', 'ecs'].includes(n.type) && n.s.buy === 'spot') return tr('AWS thu hồi Spot', 'Spot reclaimed by AWS');
        }
        return null;
      };
      // Auto Scaling: instance mới vào phục vụ; AZ gián đoạn làm mất phần instance ở AZ đó, ASG thay ở AZ còn lại
      for (const n of asgs) {
        n._pend = n._pend.filter(r => { if (r <= t) { n._act++; return false; } return true; });
        if (zoneOf(n) === 'AB') for (const e of ev) if (e.e === 'zoneDown' && e.from === t) {
          const lost = n._act === 1 ? 1 : Math.floor(n._act / 2); n._act -= lost;   // ASG chỉ một instance thì instance đó nằm ở AZ bị sự cố
          for (let i = 0; i < lost; i++) n._pend.push(t + (n.type === 'ecs' ? ECS_WARM : ASG.warm));
        }
      }
      const inb = {}; d.nodes.forEach(n => { inb[n.id] = {}; KINDS.forEach(k => inb[n.id][k] = 0); });
      const acc = {}, lat = {}, out = {}, util = {}, why = {};
      const flows = {};
      const cl = d.nodes.find(n => n.type === 'client');
      const good = {}, bad = {};
      KINDS.forEach(k => { good[k] = (level.traffic[k] || 0) * mult; bad[k] = k === 'read' ? (level.traffic.read || 0) * (bots - 1) : 0; inb[cl.id][k] = good[k] + bad[k]; });
      const badF = k => inb[cl.id][k] > 0 ? bad[k] / inb[cl.id][k] : 0;
      const route = (from, k, to, share) => { (out[from.id][k] = out[from.id][k] || []).push({ to: to.id, share }); };
      const workerSent = {};
      const popped = [];
      const workAt = {};

      const process = n => {
        const I = inb[n.id];
        out[n.id] = {};
        const dn = down(n);
        why[n.id] = dn;
        const ks = KINDS.filter(k => I[k] > 1e-9);
        const ch = kids[n.id];
        const childOf = type => ch.find(c => c.n.type === type);
        const storeOf = () => childOf('db') || childOf('aurora') || childOf('ddb') || childOf('proxy');
        let work = 0, cap = capOf(n);
        const term = {};
        const noPath = {};
        if (n.type === 'client') {
          const web = ch.find(c => c.n.type !== 'cdn'), file = ch.find(c => c.n.type === 'cdn');
          ks.forEach(k => { const c = k === 'static' ? (file || web) : (web || file); if (c) route(n, k, c.n, 1); else noPath[k] = 1; });
          cap = 1e12;
        } else if (n.type === 'cdn') {
          const off = n.s && n.s.policy === 'off';   // cache policy tắt cache (TTL 0): ảnh cũng phải về origin
          ks.forEach(k => {
            if (k === 'static' && !off) { term[k] = 1; work += I[k]; }
            else if (ch[0]) { work += k === 'static' ? I[k] : 0; route(n, k, ch[0].n, 1); } else noPath[k] = 1;
          });
        } else if (n.type === 'dns') {
          // health check: Region hỏng chỉ bị loại sau DETECT giây
          const seen = c => !(regDown && region1.has(c.n.id) && down(c.n) && t >= regDown.from + DETECT);
          const prim = ch.filter(c => !c.fb), fb = ch.filter(c => c.fb);
          let use = prim.filter(seen);
          if (!use.length) use = fb.filter(seen);
          if (!use.length) use = prim.length ? prim : fb;
          ks.forEach(k => { if (!use.length) noPath[k] = 1; use.forEach(c => route(n, k, c.n, 1 / use.length)); });
          cap = 1e12;
        } else if (n.type === 'waf') {
          // rate-based rule: chặn phần lưu lượng của bot, phần còn lại đi tiếp
          ks.forEach(k => { work += I[k]; if (ch[0]) route(n, k, ch[0].n, 1 - badF(k)); else noPath[k] = 1; });
          cap = 1e12;
        } else if (n.type === 'lb' || n.type === 'apigw') {
          const alive = ch.filter(c => COMPUTE.includes(c.n.type) && !down(c.n));
          const tc = alive.reduce((a, c) => a + capOf(c.n), 0);
          const cached = n.type === 'apigw' && n.s && n.s.cache;
          ks.forEach(k => {
            work += I[k];
            const h = cached && k === 'read' ? hit : 0;   // cache của stage API Gateway trả lượt đọc lặp lại
            if (h) term[k] = h;
            if (!alive.length) noPath[k] = ch.length ? 2 : 1;
            alive.forEach(c => route(n, k, c.n, (1 - h) * capOf(c.n) / tc));
          });
        } else if (isWorker(n)) {
          const wcap = dn ? 0 : n.type === 'worker' ? capOf(n) : capOf(n) * ESM;
          const qs = par[n.id].filter(p => p.type === 'queue');
          let need = wcap, got = 0;
          for (const q of qs) {
            const bl = backlog[q.id];
            while (need > 1e-9 && bl.length) {
              const b = bl[0];
              const take = Math.min(b.amt, need);
              popped.push({ t: b.t, amt: take, w: n.id, q: q.id });
              b.amt -= take; need -= take; got += take;
              if (b.amt <= 1e-9) bl.shift();
            }
          }
          workerSent[n.id] = got;
          workAt[n.id] = got;
          const P = provs(n.id);
          if (P && got > 0) { inb[n.id].job = got; route(n, 'job', P.main, 1); }
          util[n.id] = wcap ? got / wcap : 0;
          acc[n.id] = 1; lat[n.id] = 0;
          if (got > 0) for (const r of out[n.id].job || []) {
            inb[r.to].job += got * r.share; flows[n.id + '>' + r.to] = (flows[n.id + '>' + r.to] || 0) + got * r.share;
          }
          return;
        } else if (COMPUTE.includes(n.type)) {
          const P = provs(n.id);
          ks.forEach(k => {
            const W = WORK.app;
            if (k === 'static') { term[k] = 1; work += I[k] * W.static; }
            else if (k === 'read') {
              const c = childOf('cache') || childOf('replica') || storeOf();
              work += I[k] * W.read; if (c) route(n, k, c.n, 1); else noPath[k] = 1;
            } else if (k === 'write') {
              const ca = childOf('cache');
              const c = childOf('stream') || storeOf() || (ca && kids[ca.n.id].some(x => STORE.includes(x.n.type)) ? ca : null);
              work += I[k] * W.write; if (c) route(n, k, c.n, 1); else noPath[k] = 1;
            } else if (k === 'job') {
              const q = childOf('queue') || childOf('sns');
              if (q) { work += I[k] * W.job; route(n, k, q.n, 1); }
              else if (P) { work += I[k] * W.jobInline; route(n, k, P.main, 1); n._inline = 1; }
              else { work += I[k] * W.job; noPath[k] = 1; }
            }
          });
        } else if (n.type === 'cache') {
          const c = childOf('replica') || storeOf();
          const cd = storeOf();
          ks.forEach(k => {
            work += I[k];
            if (k === 'write') { if (cd) route(n, k, cd.n, 1); else noPath[k] = 1; return; }
            term[k] = hit;
            if (c) route(n, k, c.n, 1 - hit); else if (hit < 1) noPath[k] = 1 - hit;
          });
        } else if (n.type === 'proxy') {
          const st = childOf('db') || childOf('aurora'), rp = childOf('replica');
          ks.forEach(k => { const c = k === 'read' ? (rp || st) : st; if (c) route(n, k, c.n, 1); else noPath[k] = 1; });
          cap = 1e12;
        } else if (n.type === 'sns') {
          // fan-out: mỗi hàng đợi đăng ký nhận một bản đầy đủ
          ks.forEach(k => { work += I[k]; if (!ch.length) noPath[k] = 1; ch.forEach(c => route(n, k, c.n, 1)); });
          cap = 1e12;
        } else if (n.type === 'stream') {
          ks.forEach(k => { work += I[k]; term[k] = 1; });
        } else if (n.type === 'replica') {
          ks.forEach(k => { work += I[k]; term[k] = 1; });
        } else if (STORE.includes(n.type)) {
          ks.forEach(k => { work += I[k] * (WORK[n.type][k] || 1); term[k] = 1; });
          if (RDBMS.includes(n.type) && par[n.id].some(p => p.type === 'lambda')) { cap *= CONN; n._conn = 1; }
        } else if (n.type === 'queue') {
          ks.forEach(k => { term[k] = 1; });
          const amt = I.job;
          if (amt > 0) { backlog[n.id].push({ t, amt }); job.made += amt; }
          cap = 1e12;
        } else if (n.type === 'prov') {
          ks.forEach(k => { work += I[k]; term[k] = 1; });
        }
        if (dn) cap = 0;
        const a = work > 0 ? Math.min(1, cap / work) : (dn ? 0 : 1);
        const u = cap > 0 ? work / cap : (work > 0 ? 9 : 0);
        acc[n.id] = a; util[n.id] = u; workAt[n.id] = work * a;
        lat[n.id] = TYPES[n.type].base * (1 + Math.max(0, Math.min(u, 1) - 0.8) * 10);
        if (n.type === 'lambda') {
          // Lambda tự co giãn nên không chậm dần theo tải; phần việc vượt mức gần đây (và vượt provisioned concurrency) chạy trên môi trường mới (cold start)
          const w = work * a, h = lam[n.id] || (lam[n.id] = []);
          const warm = Math.max(h.length ? Math.max(...h) : 0, (n.s && n.s.pc) || 0);
          lat[n.id] = memOf(n).base + (w > 0 ? COLD * Math.max(0, w - warm) / w : 0);
          h.push(w); if (h.length > 60) h.shift();
        }
        if (n.type === 'aurora') lat[n.id] = TYPES.aurora.base;   // Serverless v2 tự thêm capacity nên không chậm dần
        n._term = term; n._noPath = noPath;
        ks.forEach(k => {
          const rej = I[k] * (1 - a);
          if (rej > 1e-9) {
            nodeStat[n.id].rej += rej;
            const r = dn ? dn : n.type === 'lambda' ? tr('bị throttle (vượt giới hạn concurrency)', 'throttled (over the concurrency limit)')
              : n._conn ? tr('quá tải: quá nhiều kết nối từ Lambda', 'overloaded: too many connections from Lambda')
              : n.type === 'stream' ? tr('vượt sức shard (ProvisionedThroughputExceeded)', 'over shard capacity (ProvisionedThroughputExceeded)')
              : ddbProv(n) ? tr('vượt provisioned capacity (throttle)', 'over provisioned capacity (throttled)') : tr('quá tải', 'overloaded');
            lostBy[n.id + '|' + r] = (lostBy[n.id + '|' + r] || 0) + rej;
          }
          const np = noPath[k] ? I[k] * a * (noPath[k] === 2 ? 1 : noPath[k]) : 0;
          if (np > 1e-9) {
            const r = noPath[k] === 2 ? tr('không còn EC2/Lambda nào khoẻ', 'no healthy EC2/Lambda left') : tr('thiếu đường nối cho ', 'no path for ') + KNAME[k].toLowerCase();
            lostBy[n.id + '|' + r] = (lostBy[n.id + '|' + r] || 0) + np;
          }
        });
        for (const k of ks) for (const r of out[n.id][k] || []) {
          const f = I[k] * a * r.share;
          inb[r.to][k] += f;
          flows[n.id + '>' + r.to] = (flows[n.id + '>' + r.to] || 0) + f;
        }
      };

      for (const n of nodes) {
        if (n.type === 'prov') continue;
        process(n);
      }
      const provNodes = nodes.filter(n => n.type === 'prov');
      for (const n of provNodes.filter(p => !fbProv.has(p.id))) process(n);
      for (const src of nodes) {
        const P = provs(src.id);
        if (!P || !P.fb || !out[src.id] || !out[src.id].job) continue;
        const sent = isWorker(src) ? (workerSent[src.id] || 0) : inb[src.id].job * (acc[src.id] ?? 0);
        const rejected = sent * (1 - (acc[P.main.id] ?? 1));
        if (rejected > 0) {
          inb[P.fb.id].job += rejected;
          flows[src.id + '>' + P.fb.id] = (flows[src.id + '>' + P.fb.id] || 0) + rejected;
        }
      }
      for (const n of provNodes.filter(p => fbProv.has(p.id))) process(n);

      // tính ngược: tỉ lệ thành công S và độ trễ L
      const S = {}, L = {};
      const provChain = id => {
        const P = provs(id);
        const am = acc[P.main.id] ?? 0;
        if (!P.fb) return { s: am, l: lat[P.main.id] || 0 };
        const af = acc[P.fb.id] ?? 0;
        return { s: am + (1 - am) * af, l: (lat[P.main.id] || 0) + (1 - am) * (lat[P.fb.id] || 0) };
      };
      for (const n of [...nodes].reverse()) {
        S[n.id] = {}; L[n.id] = {};
        for (const k of KINDS) {
          if (isWorker(n) || n.type === 'queue') { S[n.id][k] = 1; L[n.id][k] = lat[n.id] || 0; continue; }
          const a = acc[n.id] ?? 0;
          if (COMPUTE.includes(n.type) && k === 'job' && n._inline && !kids[n.id].some(c => ['queue', 'sns'].includes(c.n.type))) {
            const pc = provChain(n.id);
            S[n.id][k] = a * pc.s; L[n.id][k] = (lat[n.id] || 0) + pc.l; continue;
          }
          const rs = (out[n.id] && out[n.id][k]) || [];
          if (n.type === 'waf' || n.type === 'sns') {
            // WAF: phần bị chặn là bot, không tính; SNS: mỗi bản sao đi một hàng đợi
            const c = rs.length ? rs.reduce((x, r) => x + (S[r.to][k] ?? 0), 0) / rs.length : 0;
            S[n.id][k] = a * c; L[n.id][k] = (lat[n.id] || 0) + (rs.length ? rs.reduce((x, r) => x + (L[r.to][k] ?? 0), 0) / rs.length : 0);
            continue;
          }
          let s = (n._term && n._term[k]) || 0, l = 0;
          for (const r of rs) { s += r.share * (S[r.to][k] ?? 0); l += r.share * (L[r.to][k] ?? 0); }
          S[n.id][k] = a * s; L[n.id][k] = (lat[n.id] || 0) + l;
        }
      }
      const wS = {};
      for (const n of nodes) if (isWorker(n)) wS[n.id] = provs(n.id) ? provChain(n.id).s : 0;
      const back = {};
      for (const p of popped) {
        const s = wS[p.w];
        const ok = p.amt * s;
        if (t - p.t <= within) job.onTime += ok; else job.late += ok;
        if (p.amt - ok > 1e-9) (back[p.q] ||= []).push({ t: p.t, amt: p.amt - ok });
        if (p.amt - ok > 1e-9 && !provs(p.w)) lostBy[p.w + '|' + tr('thiếu SES để gửi', 'no SES to send')] = (lostBy[p.w + '|' + tr('thiếu SES để gửi', 'no SES to send')] || 0) + p.amt - ok;
      }
      for (const q in back) backlog[q] = back[q].concat(backlog[q]);

      // Auto Scaling: target tracking theo mức dùng CPU
      for (const n of asgs) {
        if (why[n.id]) { n._sum += n._act + n._pend.length; continue; }
        const u = util[n.id] || 0, cur = n._act + n._pend.length;
        const want = Math.max(n.s.min || 1, Math.min(n.s.max || 4, Math.ceil(n._act * u / ASG.target - 1e-9)));
        if (want > cur) for (let i = cur; i < want; i++) n._pend.push(t + (n.type === 'ecs' ? ECS_WARM : ASG.warm));
        else if (want < n._act && !n._pend.length) { if (++n._low >= ASG.cool) { n._act = want; n._low = 0; } }
        else n._low = 0;
        n._sum += n._act + n._pend.length;
      }
      for (const n of d.nodes) if (usageOf(n)) used[n.id] = (used[n.id] || 0) + (workAt[n.id] || 0);

      const blAll = Object.values(backlog).reduce((a, q) => a + q.reduce((x, b) => x + b.amt, 0), 0);
      const tick = { t, kinds: {}, util, flows, down: {}, backlog: blAll, inst: {} };
      for (const n of asgs) tick.inst[n.id] = { act: n._act, pend: n._pend.length };
      for (const n of d.nodes) { if (why[n.id]) { tick.down[n.id] = 1; nodeStat[n.id].down++; } nodeStat[n.id].peak = Math.max(nodeStat[n.id].peak, Math.min(util[n.id] || 0, 9)); }
      let sentAll = 0, okAll = 0, latAll = 0;
      for (const k of KINDS) {
        const r = good[k]; if (!r) continue;
        const s = S[cl.id][k] ?? 0;
        totals[k].sent += r; totals[k].ok += r * s; totals[k].lat += r * s * (L[cl.id][k] || 0);
        sentAll += r; okAll += r * s; latAll += r * s * (L[cl.id][k] || 0);
        if (k === 'job') {
          const inlineDirect = !d.nodes.some(n => n.type === 'queue' && Object.keys(inb[n.id]).some(x => inb[n.id][x] > 0));
          if (inlineDirect) { job.made += r; job.onTime += r * s; }
        }
      }
      tick.ok = sentAll ? okAll / sentAll : 1;
      tick.lat = okAll ? latAll / okAll : 0;
      series.push(tick);
    }
    const left = Object.values(backlog).reduce((a, q) => a + q.reduce((x, b) => x + b.amt, 0), 0);
    // chi phí thật: phần cố định + phần theo lượng dùng (Lambda, API Gateway, DynamoDB, Aurora, Auto Scaling)
    const bill = {};
    for (const n of d.nodes) {
      if (isAsg(n)) { const unit = n.type === 'ecs' ? TYPES.ecs.cost : tierOf(n).cost, avg = n._sum / T, base = n.s.min || 1;
        bill[n.id] = Math.round(n.s.buy === 'ri' ? unit * (BUY.ri.f * base + Math.max(0, avg - base)) : unit * buyF(n) * avg); }
      else if (usageOf(n)) bill[n.id] = Math.round(usageOf(n) * (used[n.id] || 0) / T) + costOf(n);
      else bill[n.id] = costOf(n);
      delete n._conn;
    }
    const res = { kinds: {}, rules: [], cost: Object.values(bill).reduce((a, b) => a + b, 0), bill, left };
    for (const n of asgs) { res.inst = res.inst || {}; res.inst[n.id] = Math.round(10 * n._sum / T) / 10; delete n._act; delete n._pend; delete n._sum; delete n._low; }
    let S0 = 0, O0 = 0, L0 = 0;
    for (const k of KINDS) {
      const x = totals[k]; if (!x.sent) continue;
      res.kinds[k] = { ans: 100 * x.ok / x.sent, lat: x.ok ? x.lat / x.ok : 0 };
      S0 += x.sent; O0 += x.ok; L0 += x.lat;
    }
    res.kinds.all = { ans: S0 ? 100 * O0 / S0 : 100, lat: O0 ? L0 / O0 : 0 };
    // fanout: mỗi sự kiện phải tới đủ số bên nhận (mỗi bên một bản), thiếu bên nào tính là chưa gửi
    const need = totals.job.sent * (level.fanout || 1), base = Math.max(job.made, level.fanout ? need : 0);
    res.delivered = base ? 100 * job.onTime / base : 100;
    for (const r of level.rules) {
      let actual, met;
      if (r.m === 'answered') { actual = (res.kinds[r.k] || { ans: 100 }).ans; met = actual >= r.min - 1e-9; }
      else if (r.m === 'latency') { actual = (res.kinds[r.k] || { lat: 0 }).lat; met = actual <= r.max; }
      else if (r.m === 'delivered') { actual = res.delivered; met = actual >= r.min - 1e-9; }
      else if (r.m === 'cost') { actual = res.cost; met = actual <= r.max; }
      res.rules.push({ ...r, actual, met });
    }
    res.pass = res.rules.every(r => r.met);
    const b = level.budget || [1e9, 1e9];
    res.stars = !res.pass ? 0 : res.cost <= b[1] ? 3 : res.cost <= b[0] ? 2 : 1;
    const lost = Object.entries(lostBy).map(([key, v]) => { const [id, why] = key.split('|'); return { id, why, v }; })
      .sort((a, b) => b.v - a.v).slice(0, 4);
    res.lost = lost; res.nodeStat = nodeStat;
    return { series, res };
  }

  function ruleText(r) {
    const k = !r.k || r.k === 'all' ? tr('mọi yêu cầu', 'all requests') : KNAME[r.k].toLowerCase();
    if (r.m === 'answered') return tr(`Trả lời ít nhất ${r.min}% ${k}`, `Answer at least ${r.min}% of ${k}`);
    if (r.m === 'latency') return tr(`Độ trễ trung bình của ${k} ≤ ${r.max} ms`, `Average latency of ${k} ≤ ${r.max} ms`);
    if (r.m === 'delivered') return tr(`Gửi ít nhất ${r.min}% email trong vòng ${r.within} giây`, `Send at least ${r.min}% of emails within ${r.within} seconds`);
    if (r.m === 'cost') return tr(`Hoá đơn không quá $${r.max}/giờ`, `Bill at most $${r.max}/hour`);
  }

  // Thêm màn: ngân sách sao tính từ đáp án (3 sao = bằng chi phí đáp án, 2 sao = cao hơn tối đa 25%)
  function addLevels(list) {
    for (const l of list) {
      if (!l.budget) {
        // chi phí đáp án trong trường hợp đắt nhất (ASG có thể chạy nhiều instance hơn khi sự cố rơi vào AZ / Region khác)
        const c = Math.max(...variants(l).map(v => simulate1({ ...l, budget: null, events: v.ev, _flipRegion: v.flip }, answerDesign(l)).res.cost));
        l.budget = [Math.ceil(c * 1.25 / 5) * 5, c];
      }
      LEVELS.push(l);
    }
  }

  // Bản dịch nội dung màn (levels-en.js): chỉ áp dụng khi đúng ngôn ngữ đang chọn
  function addText(lang, { CH, T }) {
    if (lang !== LANG) return;
    for (const l of LEVELS) {
      const t = T[l.id]; if (t) Object.assign(l, t);
      const c = CH[l.ch]; if (c) { l.ch = c[0]; l.topic = c[1]; }
    }
  }

  const api = { LANG, tr, addText, KINDS, KNAME, TYPES, TIERS, BUY, ZONES, FLAVORS, CONC, ASG, ECS_WARM, PC, PC_COST, MEM, DDB_PROV, DDB_UNIT, CONN, ESM, APIGW_CACHE, DETECT, ALLOWED, PORTS, portFor, ORDER, LEVELS, COMPUTE, STORE, RDBMS,
    capOf, costOf, usageOf, zoneOf, totalCost, usageBased, isAsg, validate, simulate, ruleText, answerDesign, addLevels, allowOf, variants };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TV = api;
})(this);
