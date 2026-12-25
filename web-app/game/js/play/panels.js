// Nội dung các ô nổi trên trang chơi
import { computed, reactive } from 'vue';
import { LANG, TV, S, LEVELS, TYPES, TIERS, BUY, ZONES, CONC, ASG, FLAVORS, KNAME, LEARN, COURSES, narrow, costFrom, costLabel, capText, tierName, twists, levelsOf, numOf, nextOf, tr } from '../store.js';
import { Tile, Stars, Diagram, PortCard } from '../ui.js';
import { G, L, D, byId, hasRole, addNode, setProp, removeNode, removeEdge, duplicate, setOpen, hintsOpen, answerReady, wiringTodo, moreHint, answerLaidOut, useAnswer, TRIES_FOR_ANSWER } from './game.js';
import { NW, NH, PORTS } from '../store.js';
import { studyOf } from '../study.js';

export const evText = e => ({
  spike: () => tr(`Giây ${e.from}–${e.to}: lưu lượng ×${e.x}`, `Seconds ${e.from}–${e.to}: traffic ×${e.x}`),
  ramp: () => tr(`Giây ${e.from}–${e.to}: lưu lượng tăng dần tới ×${e.x}, giữ tới giây ${e.hold}`, `Seconds ${e.from}–${e.to}: traffic ramps up to ×${e.x}, held until second ${e.hold}`),
  zoneDown: () => tr(`Giây ${e.from}–${e.to}: một AZ gián đoạn (game thử cả AZ 1a và 1b, chấm theo trường hợp xấu hơn)`, `Seconds ${e.from}–${e.to}: one AZ is down (the game tries both AZ 1a and 1b and scores the worse case)`),
  provOut: () => tr(`Giây ${e.from}–${e.to}: SES ở một Region gián đoạn (thử cả ${FLAVORS.join(' và ')}, chấm theo trường hợp xấu hơn)`, `Seconds ${e.from}–${e.to}: SES in one Region is down (the game tries both ${FLAVORS.join(' and ')} and scores the worse case)`),
  dbDown: () => tr(`Giây ${e.from}–${e.to}: RDS primary hỏng`, `Seconds ${e.from}–${e.to}: the RDS primary fails`),
  cacheFlush: () => tr(`Giây ${e.at}: ElastiCache khởi động lại, mất sạch cache`, `Second ${e.at}: ElastiCache restarts and loses the whole cache`),
  spotReclaim: () => tr(`Giây ${e.from}–${e.to}: AWS thu hồi mọi instance Spot`, `Seconds ${e.from}–${e.to}: AWS reclaims every Spot instance`),
  regionDown: () => tr(`Giây ${e.from}–${e.to}: Region chính gián đoạn (game cũng thử khi Region kia gián đoạn, chấm theo trường hợp xấu hơn)`, `Seconds ${e.from}–${e.to}: the primary Region is down (the game also tries the other Region and scores the worse case)`),
  bots: () => tr(`Giây ${e.from}–${e.to}: bot gửi thêm ${e.x - 1} lần số lượt đọc`, `Seconds ${e.from}–${e.to}: bots add ${e.x - 1}× the normal reads`),
}[e.e]());

export const BriefBody = {
  setup(){
    const res = computed(() => G.play && G.play.done ? G.play.res : null);
    const head = computed(() => { const w = L.value.name.split(' '); return {a: w.slice(0, -1).join(' '), b: w[w.length - 1]}; });
    const goals = computed(() => L.value.rules.map((r, i) => {
      const x = res.value && res.value.rules[i];
      return {t: TV.ruleText(r), cls: x ? (x.met ? 'ok' : 'no') : '', mark: x ? (x.met ? '✓' : '✕') : '',
        val: x ? tr('Kết quả: ', 'Result: ') + (r.m === 'latency' ? Math.round(x.actual) + ' ms' : r.m === 'cost' ? '$' + x.actual : x.actual.toFixed(1) + '%') : ''};
    }));
    const traffic = computed(() => Object.entries(L.value.traffic).map(([k, v]) => `${KNAME[k]} ${v}${tr('/giây', '/s')}`).join(' · '));
    const events = computed(() => (L.value.events || []).map(evText));
    const cost = computed(() => TV.totalCost(D()));
    const count = computed(() => D().nodes.length - 1);
    const opened = computed(hintsOpen), ready = computed(answerReady);
    const left = computed(() => Math.max(0, TRIES_FOR_ANSWER - (S.tries[L.value.id] || 0)));
    const stars = computed(() => S.stars[L.value.id] || 0), nextLv = computed(() => nextOf(L.value));
    const tw = computed(() => twists(L.value));
    const course = computed(() => COURSES[L.value.course]);
    const usage = computed(() => D().nodes.some(TV.usageBased));
    const study = computed(() => studyOf(L.value)), studied = computed(() => study.value.filter(x => x.done).length);
    return {study, studied, tw, LEARN, stars, nextLv, L, G, head, course, usage, numOf, goals, traffic, events, cost, count, opened, ready, left, moreHint, openAns: () => setOpen('ans', true)};
  },
  template: `<div class="pb brief">
    <div v-if="stars" class="donebar"><span><b>{{ tr('Đã qua màn', 'Level cleared') }}</b> <span class="stars"><span v-for="i in 3" :key="i" :class="{off: i > stars}">★</span></span></span>
      <a v-if="nextLv" class="btn go sm" :href="'#play-' + nextLv.id">{{ tr('Màn kế tiếp', 'Next level') }}: {{ nextLv.name }}</a><a v-else class="btn go sm" href="#levels">{{ tr('Xem tất cả màn', 'See all levels') }}</a></div>
    <span class="eyebrow">{{ course.code }} · {{ tr('Màn', 'Level') }} {{ numOf(L) }}</span><h2>{{ head.a ? head.a + ' ' : '' }}<span class="hl">{{ head.b }}</span></h2>
    <p class="story">{{ L.story }}</p>
    <div class="lesson"><b>{{ tr('Kiến thức của màn', 'What this level teaches') }} · {{ LEARN[L.id] }}</b><p>{{ L.lesson }}</p>
      <div v-if="tw.length" class="twists"><span v-for="t in tw" :key="t">{{ t }}</span></div>
      <p class="exam"><b>{{ tr('Mẹo thi', 'Exam tip') }} {{ course.code }}:</b> {{ L.exam }}</p>
    </div>

    <ul class="goals"><li v-for="g in goals" :key="g.t" :class="g.cls"><i>{{ g.mark }}</i><span>{{ g.t }}<em v-if="g.val">{{ g.val }}</em></span></li></ul>
    <details class="study" open>
      <summary class="hh"><b>{{ tr('Bài cần học để qua màn', 'Lessons to study for this level') }}</b><span>{{ studied }}/{{ study.length }} {{ tr('đã học', 'studied') }}</span></summary>
      <ol><li v-for="x in study" :key="x.day" :class="{done: x.done, main: x.main}">
        <i :title="x.done ? tr('Đã học', 'Studied') : tr('Chưa học', 'Not studied yet')">{{ x.done ? '✓' : '' }}</i>
        <a :href="x.href"><span class="d">{{ course.code }} · {{ tr('Ngày', 'Day') }} {{ x.day }}</span><span class="t">{{ x.title }}</span>
          <span class="tags"><em v-if="x.main" class="m">{{ tr('Bài chính của màn', 'Main lesson') }}</em><em v-for="g in x.tags" :key="g">{{ g }}</em></span></a></li></ol>
      <p class="note">{{ tr('Đánh dấu "Đã học" trong app AWS Coach để thấy dấu ✓ ở đây. Bài dùng chung giữa các khoá chỉ cần học một lần.', 'Mark lessons as done in the AWS Coach app to see a ✓ here. Lessons shared between courses only need to be studied once.') }}</p></details>
    <p v-if="usage" class="note">{{ tr('Dấu + : Lambda, API Gateway, DynamoDB và Auto Scaling tính theo lượng dùng, hoá đơn thật có sau khi chạy.', 'The + sign: Lambda, API Gateway, DynamoDB and Auto Scaling are billed by use; the real bill comes after a run.') }}</p>
    <div class="events"><b>{{ tr('Lưu lượng', 'Traffic') }}</b><br>{{ traffic }}<template v-if="events.length"><br><b>{{ tr('Sự cố', 'Incidents') }}</b><template v-for="e in events" :key="e"><br>{{ e }}</template></template><br><b>{{ tr('Thời gian chạy', 'Run time') }}</b> {{ L.t }} {{ tr('giây', 'seconds') }}</div>
    <div class="money"><span>{{ usage ? tr('Cố định/giờ', 'Fixed/hour') : tr('Chi phí/giờ', 'Cost/hour') }}<strong>\${{ cost }}{{ usage ? '+' : '' }}</strong></span><span>★★ / ★★★<strong>\${{ L.budget[0] }}/{{ L.budget[1] }}</strong></span><span>{{ tr('Khối', 'Blocks') }}<strong>{{ count }}/{{ L.maxNodes }}</strong></span></div>
    <div class="hints">
      <div class="hh"><b>{{ tr('Gợi ý', 'Hints') }}</b><span>{{ opened }}/{{ L.hints.length }} {{ tr('đã mở', 'open') }}</span></div>
      <div class="dots" aria-hidden="true"><i v-for="(h, i) in L.hints" :key="i" :class="{on: i < opened}"></i></div>
      <ol v-if="opened"><li v-for="(h, i) in L.hints.slice(0, opened)" :key="i">{{ h }}</li></ol>
      <div class="row">
        <button v-if="opened < L.hints.length" class="btn sm" @click="moreHint">{{ opened ? tr('Gợi ý tiếp theo', 'Next hint') : tr('Xem gợi ý', 'Show a hint') }}</button>
        <button class="btn pink sm" :disabled="!ready" @click="openAns">{{ tr('Xem đáp án + giải thích', 'Show answer + explanation') }}</button>
      </div>
      <p v-if="!ready" class="lock">{{ tr('Đáp án mở sau ' + left + ' lần chạy chưa qua nữa. Thử dùng gợi ý trước nhé.', 'The answer unlocks after ' + left + ' more failed run' + (left > 1 ? 's' : '') + '. Try the hints first.') }}</p>
    </div>
  </div>`,
};

// Thông tin cho tooltip của ô Thêm khối
const palInfo = t => { const T = TYPES[t];
  const ports = (PORTS[t] || []).map(q => `${q.p} → ${q.to.map(x => TYPES[x].name).join(', ')}`).join(' · ');
  const cap = capText(t), cost = costLabel(t);
  return {name: T.full || T.name, desc: T.desc, cap, cost, ports,
    title: `${T.full || T.name}: ${T.desc}${cap ? '\n' + tr('Sức chịu', 'Capacity') + ': ' + cap : ''}\n${tr('Giá', 'Price')}: ${cost}`}; };

export const PalBody = {
  components: {Tile},
  setup(){
    const add = t => { addNode(t); if (narrow.value) setOpen('pal', false); };
    const tip = reactive({t: null, x: 0, y: 0});
    const show = (t, ev) => { const r = ev.currentTarget.getBoundingClientRect();
      Object.assign(tip, {t, x: Math.max(8, r.left - 300), y: Math.min(innerHeight - 240, Math.max(8, r.top))}); };
    const hide = () => { tip.t = null; };
    return {L, TYPES, costLabel, add, tip, show, hide, info: palInfo};
  },
  template: `<div class="pb"><div class="pal">
      <button v-for="t in L.palette" :key="t" @click="add(t)" @mouseenter="show(t, $event)" @mouseleave="hide" @focus="show(t, $event)" @blur="hide" :aria-describedby="tip.t === t ? 'paltip' : null"><Tile :t="t" :size="34"/><span>{{ TYPES[t].name }}<small>{{ costLabel(t) }}</small></span></button>
    </div>
    <Teleport to="body"><div v-if="tip.t" id="paltip" class="paltip" role="tooltip" :style="{left: tip.x + 'px', top: tip.y + 'px'}">
      <b>{{ info(tip.t).name }}</b><p>{{ info(tip.t).desc }}</p>
      <dl><template v-if="info(tip.t).cap"><dt>{{ tr('Sức chịu', 'Capacity') }}</dt><dd>{{ info(tip.t).cap }}</dd></template>
        <dt>{{ tr('Giá', 'Price') }}</dt><dd>{{ info(tip.t).cost }}</dd>
        <template v-if="info(tip.t).ports"><dt>{{ tr('Cổng ra', 'Output ports') }}</dt><dd>{{ info(tip.t).ports }}</dd></template></dl>
      <small>{{ tr('Bấm để thêm vào bảng', 'Click to add to the board') }}</small>
    </div></Teleport><p class="note">{{ tr('Bấm để đặt khối lên bảng. Kéo từ cổng nhỏ ở cạnh dưới khối để nối. Chuột phải vào khối để nhân bản hoặc xoá.', 'Click to place a block on the board. Drag from a small port on the bottom edge to connect. Right-click a block to duplicate or delete it.') }}</p></div>`,
};

export const LvlsBody = {
  components: {Stars},
  setup: () => ({LEVELS: computed(() => levelsOf(L.value.course)), S, L}),
  template: `<div class="pb"><div class="lvlist">
    <a v-for="(l, i) in LEVELS" :key="l.id" :href="'#play-' + l.id" :aria-current="l === L ? 'true' : 'false'"><span>{{ i + 1 }}. {{ l.name }}</span><Stars :n="S.stars[l.id] || 0"/></a>
  </div></div>`,
};

export const HelpBody = {
  template: `<div class="pb"><ul v-if="LANG === 'en'" class="mini">
    <li><b>Add blocks:</b> click in the Add blocks panel.</li>
    <li><b>Connect:</b> each block has ports on its bottom edge (http, file, data, kv, job, mail, miss). Hover to see a port name, drag from a port and drop on a block outlined in green.</li>
    <li><b>Adjust:</b> click a block to change the instance type, instance count, AZ, purchase option, Auto Scaling, Multi-AZ. Click a wire to SES to make it the fallback.</li>
    <li><b>Right-click</b> a block: duplicate (with its wires) or delete. On a phone, hold your finger on the block.</li>
    <li><b>Arrange:</b> the button in the top bar lines blocks up in tiers from top to bottom, with Users at the top.</li>
    <li><b>Move around:</b> drag the empty background to pan, scroll or use the buttons at the bottom to zoom.</li>
    <li><b>Load colors:</b> <span class="hg">green</span> fine, <span style="color:var(--warm)">amber</span> tight, <span style="color:var(--bad)">red</span> overloaded.</li>
    <li><b>Hints:</b> open hints one by one at the end of the Brief panel. Harder levels have more hints. After 3 failed runs the answer with its explanation unlocks.</li>
    <li><b>Keys:</b> Delete removes, Ctrl+D duplicates, Ctrl+Z undoes.</li>
  </ul><ul v-else class="mini">
    <li><b>Thêm khối:</b> bấm trong ô Thêm khối.</li>
    <li><b>Nối:</b> mỗi khối có các cổng ở cạnh dưới (http, file, data, kv, job, mail, miss). Rê chuột để xem tên cổng, kéo từ cổng và thả vào khối được tô viền xanh.</li>
    <li><b>Chỉnh:</b> bấm vào khối để đổi instance type, số instance, AZ, cách mua, Auto Scaling, Multi-AZ. Bấm đường nối tới SES để đặt dự phòng.</li>
    <li><b>Chuột phải</b> vào khối: nhân bản (kèm đường nối) hoặc xoá. Trên điện thoại, giữ ngón tay lên khối.</li>
    <li><b>Sắp xếp:</b> nút trên thanh trên xếp khối thành từng tầng từ trên xuống, Người dùng ở trên cùng.</li>
    <li><b>Xem bảng:</b> kéo nền trống để di chuyển, lăn chuột hoặc dùng nút góc dưới để phóng to.</li>
    <li><b>Màu tải:</b> <span class="hg">xanh</span> ổn, <span style="color:var(--warm)">vàng</span> căng, <span style="color:var(--bad)">đỏ</span> quá tải.</li>
    <li><b>Gợi ý:</b> mở dần từng gợi ý ở cuối ô Đề bài. Màn càng khó càng nhiều gợi ý. Chạy 3 lần chưa qua thì mở được đáp án kèm giải thích.</li>
    <li><b>Phím:</b> Delete xoá, Ctrl+D nhân bản, Ctrl+Z hoàn tác.</li>
  </ul><p class="note"><a href="#guide">{{ tr('Mở trang hướng dẫn đầy đủ', 'Open the full guide') }}</a></p></div>`,
};

export const SetBody = {
  setup(){
    const view = computed(() => {
      const s = G.sel; if (!s) return null;
      if (s.node) {
        const n = byId(s.node); if (!n) return null;
        const T = TYPES[n.type], segs = [], v = n.s;
        const nums = (a, b) => Array.from({length: b - a + 1}, (_, i) => [a + i, a + i]);
        const allow = L.value.tiers && L.value.tiers[n.type];
        if (TIERS[n.type]) segs.push({k: 'tier', l: n.type === 'app' ? 'Instance type' : tr('Cỡ instance', 'Instance size'), cur: v.tier || 'S',
          opts: Object.keys(TIERS[n.type]).filter(t => !allow || allow.includes(t)).map(t => [t, `${TIERS[n.type][t].n} · ${TIERS[n.type][t].cap}${tr('/giây', '/s')} · $${TIERS[n.type][t].cost}`])});
        if (n.type === 'app') segs.push({k: 'asg', l: 'Auto Scaling group', cur: v.asg ? 'on' : 'off', opts: [['off', tr('Tắt: số instance cố định', 'Off: fixed instance count')], ['on', tr('Bật: tự co giãn', 'On: scales by itself')]]});
        if ((n.type === 'app' && v.asg) || n.type === 'ecs') {
          segs.push({k: 'min', l: tr('Min (luôn chạy)', 'Min (always running)'), cur: v.min || 1, opts: nums(1, 8)});
          segs.push({k: 'max', l: 'Max', cur: v.max || 4, opts: nums(1, ASG.maxCap)});
        } else {
          const cnt = {app: 3, worker: 10, replica: 4, stream: 10}[n.type];
          if (cnt) segs.push({k: 'count', l: n.type === 'replica' ? tr('Số replica', 'Replicas') : n.type === 'stream' ? tr('Số shard (1.000 bản ghi/giây mỗi shard)', 'Shards (1,000 records/s each)') : tr('Số instance', 'Instances'), cur: v.count || 1, opts: nums(1, cnt)});
        }
        if (n.type === 'app') segs.push({k: 'zone', l: 'Availability Zone', cur: v.zone || 'A', opts: [['A', ZONES.A], ['B', ZONES.B], ...(v.asg ? [['AB', ZONES.AB]] : [])]});
        const offer = TV.allowOf(L.value);
        if (['app', 'worker', 'ecs'].includes(n.type) && (offer.buy.length > 1 || (v.buy || 'od') !== 'od')) segs.push({k: 'buy', l: tr('Cách mua', 'Purchase option'), cur: v.buy || 'od', opts: Object.entries(BUY).filter(([k]) => offer.buy.includes(k) || k === (v.buy || 'od')).map(([k, b]) => [k, `${b.n}${b.f < 1 ? ' −' + Math.round((1 - b.f) * 100) + '%' : ''}`])});
        if (n.type === 'lambda') segs.push({k: 'conc', l: tr('Giới hạn concurrency', 'Concurrency limit'), cur: v.conc || 1000, opts: CONC.map(c => [c, c === 5000 ? tr('5.000 (đã xin tăng)', '5,000 (quota raised)') : c.toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN')])});
        if (n.type === 'lambda' && (offer.mem.length > 1 || +(v.mem || 1024) !== 1024)) segs.push({k: 'mem', l: tr('Bộ nhớ (thêm bộ nhớ là thêm CPU)', 'Memory (more memory means more CPU)'), cur: v.mem || 1024, opts: Object.entries(TV.MEM).filter(([m]) => offer.mem.includes(+m) || +m === +(v.mem || 1024)).map(([m, x]) => [+m, `${m} MB · ${x.base} ms`])});
        if (n.type === 'lambda') segs.push({k: 'pc', l: tr('Provisioned concurrency (môi trường luôn ấm)', 'Provisioned concurrency (always-warm environments)'), cur: v.pc || 0, opts: TV.PC.map(c => [c, c ? `${c.toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN')} · $${Math.round(c * TV.PC_COST)}` : tr('Tắt', 'Off')])});
        if (n.type === 'apigw' && (offer.apigwCache || v.cache)) segs.push({k: 'cache', l: tr('Cache của stage', 'Stage cache'), cur: v.cache ? 'on' : 'off', opts: [['off', tr('Tắt', 'Off')], ['on', tr(`Bật · $${TV.APIGW_CACHE}`, `On · $${TV.APIGW_CACHE}`)]]});
        if (n.type === 'ddb' && (offer.ddbProv || v.mode === 'prov')) segs.push({k: 'mode', l: tr('Chế độ capacity', 'Capacity mode'), cur: v.mode || 'od', opts: [['od', tr('On-demand: theo lượt dùng', 'On-demand: pay per request')], ['prov', tr('Provisioned: capacity cố định', 'Provisioned: fixed capacity')]]});
        if (n.type === 'ddb' && v.mode === 'prov') segs.push({k: 'units', l: tr('Capacity (đơn vị đọc/ghi mỗi giây)', 'Capacity (read/write units per second)'), cur: v.units || 1000, opts: TV.DDB_PROV.map(u => [u, `${u.toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN')} · $${Math.round(u * TV.DDB_UNIT)}`])});
        if (n.type === 'cdn') segs.push({k: 'policy', l: 'Cache policy', cur: v.policy || 'opt', opts: [['opt', tr('CachingOptimized: giữ ảnh ở edge', 'CachingOptimized: keep images at the edge')], ['off', tr('CachingDisabled: mọi thứ về origin', 'CachingDisabled: everything goes to the origin')]]});
        if (n.type === 'db') segs.push({k: 'standby', l: tr('Multi-AZ (standby ở AZ khác, gấp đôi giá)', 'Multi-AZ (standby in another AZ, double the price)'), cur: v.standby ? 'on' : 'off', opts: [['off', tr('Tắt', 'Off')], ['on', tr('Bật', 'On')]]});
        if (n.type === 'prov') segs.push({k: 'flavor', l: 'Region', cur: v.flavor || FLAVORS[0], opts: FLAVORS.map(f => [f, f])});
        const ports = (PORTS[n.type] || []).map(q => ({p: q.p, to: q.to.map(t => TYPES[t].name).join(', '),
          on: D().edges.filter(e => e.a === n.id && q.to.includes(byId(e.b)?.type)).map(e => TYPES[byId(e.b).type].name)}));
        const asgNote = n.type === 'ecs' ? tr(`ECS service auto scaling giữ CPU quanh ${ASG.target * 100}%. Task mới phục vụ sau ${TV.ECS_WARM} giây, trải trên hai AZ. Tiền tính theo số task chạy trung bình.`, `ECS service auto scaling keeps CPU around ${ASG.target * 100}%. A new task serves after ${TV.ECS_WARM} seconds and tasks spread over two AZs. You pay for the average number of running tasks.`)
          : n.type === 'lambda' && D().edges.some(e => e.b === n.id && byId(e.a)?.type === 'queue') ? tr(`Lambda này đọc SQS (event source mapping): gửi tối đa ${TV.ESM} email/giây cho mỗi đơn vị concurrency, tính tiền theo email thực gửi.`, `This Lambda reads SQS (event source mapping): it sends up to ${TV.ESM} emails/second per unit of concurrency, billed per email actually sent.`)
          : n.type === 'app' && v.asg ? tr(`Target tracking giữ CPU quanh ${ASG.target * 100}%. Instance mới cần ${ASG.warm} giây mới phục vụ. Tiền tính theo số instance chạy trung bình.`, `Target tracking keeps CPU around ${ASG.target * 100}%. A new instance needs ${ASG.warm} seconds before it serves. You pay for the average number of running instances.`) : '';
        return {node: n, ports, h: T.full || T.name, desc: n.type === 'client' ? tr('Nơi lưu lượng bắt đầu. Nối tới đúng một khối.', 'Where traffic starts. Connect it to exactly one block.') : T.desc, note: asgNote, segs,
          cost: n.type === 'client' ? null : T.usage ? tr('theo dùng', 'pay per use') : (v.asg ? tr('từ ', 'from ') : '') + '$' + TV.costOf(n)};
      }
      const e = D().edges[s.edge]; if (!e) return null;
      const a = byId(e.a), b = byId(e.b);
      return {edge: s.edge, h: tr('Đường nối', 'Connection'), desc: `${TYPES[a.type].name} → ${TYPES[b.type].name}`, cost: null,
        segs: hasRole(e) ? [{k: 'fb', l: tr('Vai trò', 'Role'), cur: e.fb ? 'fb' : 'main', opts: a.type === 'dns' ? [['main', tr('Chính (active)', 'Primary (active)')], ['fb', tr('Dự phòng (failover)', 'Fallback (failover)')]] : [['main', tr('Chính', 'Primary')], ['fb', tr('Dự phòng', 'Fallback')]]}] : []};
    });
    return {view, setProp, removeNode, removeEdge, duplicate};
  },
  template: `<div class="pb" v-if="view">
    <h3>{{ view.h }}</h3><p class="desc">{{ view.desc }}</p><p v-if="view.note" class="desc">{{ view.note }}</p>
    <template v-for="s in view.segs" :key="s.k"><label>{{ s.l }}</label>
      <div class="seg"><button v-for="[v, t] in s.opts" :key="v" :aria-pressed="String(v) === String(s.cur)" @click="setProp(s.k, v)">{{ t }}</button></div></template>
    <template v-if="view.node && view.ports.length"><label>{{ tr('Cổng ra (kéo từ chấm ở cạnh dưới khối)', 'Output ports (drag from the dots on the bottom edge)') }}</label>
      <ul class="plist"><li v-for="q in view.ports" :key="q.p"><code>{{ q.p }}</code> → {{ q.to }}<span :class="q.on.length ? 'hg' : 'mute'"> · {{ q.on.length ? tr('đã nối ', 'connected to ') + q.on.join(', ') : tr('chưa nối', 'not connected') }}</span></li></ul></template>
    <template v-if="view.node">
      <p v-if="view.cost != null" class="desc" style="margin-top:14px">{{ tr('Chi phí', 'Cost') }}: <b>{{ view.cost }}</b>{{ view.cost === tr('theo dùng', 'pay per use') ? '' : tr('/giờ', '/hour') }}</p>
      <div v-if="view.node.type !== 'client'" class="acts"><button class="btn sm" @click="duplicate(view.node.id)">{{ tr('Nhân bản', 'Duplicate') }}</button><button class="btn pink sm" @click="removeNode(view.node.id)">{{ tr('Xoá khối', 'Delete block') }}</button></div>
    </template>
    <div v-else class="acts"><button class="btn pink sm" @click="removeEdge(view.edge)">{{ tr('Xoá đường nối', 'Delete connection') }}</button></div>
  </div>`,
};

export const ResBody = {
  components: {Stars},
  setup(){
    const r = computed(() => G.play && G.play.done ? G.play.res : null);
    const name = id => { const n = byId(id); return n ? `${TYPES[n.type].name}${n.type === 'app' ? ' (' + ZONES[n.s.zone || 'A'] + ')' : n.type === 'prov' ? ' ' + (n.s.flavor || FLAVORS[0]) : ''}` : id; };
    const bill = computed(() => { const x = r.value; if (!x) return [];
      return D().nodes.filter(n => n.type !== 'client' && x.bill[n.id] != null).map(n => ({n: name(n.id), v: x.bill[n.id],
        k: n.type === 'ecs' ? tr(`trung bình ${x.inst[n.id]} task`, `average ${x.inst[n.id]} tasks`) : TV.isAsg(n) ? tr(`ASG trung bình ${x.inst[n.id]} instance`, `ASG average ${x.inst[n.id]} instances`) : TYPES[n.type].usage ? tr('theo dùng', 'pay per use') : ''})).sort((a, b) => b.v - a.v); });
    const msg = computed(() => { const x = r.value; if (!x) return '';
      return x.pass ? (x.stars === 3 ? tr('Vững như kiềng ba chân, lại tiết kiệm.', 'Rock solid, and thrifty too.') : x.stars === 2 ? tr('Qua màn, trong ngân sách. Cắt bớt chi phí để lấy 3 sao.', 'Cleared within budget. Trim the cost to earn 3 stars.') : tr('Qua màn, nhưng tốn kém. Bớt khối thừa để thêm sao.', 'Cleared, but expensive. Remove extra blocks for more stars.'))
        : tr('Hệ thống chưa trụ nổi. Xem mục tiêu nào trượt trong ô Đề bài và chỗ mất yêu cầu bên dưới.', 'The system did not hold. Check which goal failed in the Brief panel and where requests were lost below.'); });
    const next = computed(() => r.value && r.value.pass ? nextOf(L.value) : null);
    const hintLeft = computed(() => hintsOpen() < L.value.hints.length);
    const review = computed(() => { const a = studyOf(L.value), todo = a.filter(x => !x.done); return (todo.length ? todo : a).slice(0, 3); });
    const code = computed(() => COURSES[L.value.course].code);
    return {review, code, L, LEARN, r, name, msg, next, bill, hintLeft, ready: computed(answerReady), moreHint, openAns: () => setOpen('ans', true),
      fmt: v => Math.round(v).toLocaleString('vi-VN'), close: () => setOpen('res', false)};
  },
  template: `<div class="pb" v-if="r">
    <h3 v-if="r.pass">{{ tr('Trụ', 'Still') }} <span class="hg">{{ tr('vững!', 'standing!') }}</span></h3><h3 v-else>{{ tr('Sập', 'It went') }} <span class="hp">{{ tr('rồi', 'down') }}</span></h3>
    <Stars :n="r.stars"/><p style="margin:6px 0 0">{{ msg }} {{ tr('Hoá đơn', 'Bill') }} \${{ r.cost }}{{ tr('/giờ', '/hour') }}.</p>
    <details class="bill"><summary>{{ tr('Hoá đơn theo dịch vụ', 'Bill by service') }}</summary><ul><li v-for="b in bill" :key="b.n"><span>{{ b.n }}<em v-if="b.k"> · {{ b.k }}</em></span><b>\${{ b.v }}</b></li></ul></details>
    <div v-if="r.pass" class="lesson learned"><b>{{ tr('Bạn vừa học', 'You just learned') }} · {{ LEARN[L.id] }}</b><p>{{ L.lesson }}</p></div>
    <template v-if="r.lost.length"><p style="margin:12px 0 0;font-weight:600">{{ tr('Yêu cầu bị mất nhiều nhất ở:', 'Most requests were lost at:') }}</p>
      <ul class="lost"><li v-for="x in r.lost" :key="x.id + x.why">{{ name(x.id) }}: {{ x.why }} ({{ fmt(x.v) }})</li></ul></template>
    <div v-if="!r.pass && review.length" class="review"><b>{{ tr('Nên học trước khi thử lại', 'Study these before trying again') }}</b>
      <a v-for="x in review" :key="x.day" :href="x.href">{{ code }} · {{ tr('Ngày', 'Day') }} {{ x.day }}: {{ x.title }} →</a></div>
    <div class="acts"><a v-if="next" class="btn go sm" :href="'#play-' + next.id">{{ tr('Màn kế tiếp', 'Next level') }}</a><button class="btn sm" @click="close">{{ tr('Sửa thiết kế', 'Edit design') }}</button>
      <button v-if="!r.pass && hintLeft" class="btn sm" @click="moreHint">{{ tr('Mở gợi ý', 'Open a hint') }}</button>
      <button v-if="!r.pass && ready" class="btn pink sm" @click="openAns">{{ tr('Xem đáp án', 'Show answer') }}</button></div>
  </div>`,
};

export const AnsBody = {
  components: {Diagram},
  setup(){
    const d = computed(answerLaidOut);
    const res = computed(() => TV.simulate(L.value, JSON.parse(JSON.stringify(d.value))).res);
    const box = computed(() => {
      const xs = d.value.nodes.map(n => n.x), ys = d.value.nodes.map(n => n.y);
      const x = Math.min(...xs) - 20, y = Math.min(...ys) - 24;
      return `${x} ${y} ${Math.max(...xs) + NW + 20 - x} ${Math.max(...ys) + NH + 30 - y}`;
    });
    return {L, d, res, box, useAnswer};
  },
  template: `<div class="pb ans">
    <p class="meta">{{ tr('Một cách giải đạt ' + res.stars + ' sao, chi phí $' + res.cost + '/giờ. Còn cách khác, bạn cứ thử.', 'One solution with ' + res.stars + ' stars at $' + res.cost + '/hour. Other solutions exist, feel free to try.') }}</p>
    <svg class="mini" :viewBox="box" :aria-label="tr('Sơ đồ đáp án', 'Answer diagram')"><Diagram :d="d" :ports="false"/></svg>
    <h3 style="margin:0 0 8px">{{ tr('Vì sao cách này trụ vững', 'Why this design holds') }}</h3>
    <ul class="why"><li v-for="w in L.why" :key="w">{{ w }}</li></ul>
    <div class="acts"><button class="btn go sm" @click="useAnswer">{{ tr('Dựng đáp án lên bảng', 'Put the answer on the board') }}</button></div>
    <p class="note">{{ tr('Thiết kế của bạn được thay bằng đáp án. Bấm Hoàn tác để lấy lại.', 'Your design is replaced by the answer. Press Undo to get it back.') }}</p>
  </div>`,
};

// Một dòng việc cần nối, dùng chung cho ô Nối dây và dòng nhắc
export const TodoLine = {
  props: {x: Object, short: Boolean},
  template: `<span v-if="short && x.add && LANG === 'en'" :title="x.why">Add <b>{{ x.add }}</b>, connect from the <code>{{ x.p }}</code> port of <b>{{ x.from }}</b></span>
    <span v-else-if="short && x.add" :title="x.why">Thêm <b>{{ x.add }}</b>, nối từ <code>{{ x.p }}</code> của <b>{{ x.from }}</b></span>
    <span v-else-if="short" :title="x.why"><code>{{ x.p }}</code> <b>{{ x.from }}</b> → <b>{{ x.to }}</b></span>
    <span v-else-if="x.add && LANG === 'en'">Add <b>{{ x.add }}</b>, then drag from the <code>{{ x.p }}</code> port of <b>{{ x.from }}</b> to it <i>({{ x.why }})</i></span>
    <span v-else-if="x.add">Thêm <b>{{ x.add }}</b> rồi kéo từ cổng <code>{{ x.p }}</code> của <b>{{ x.from }}</b> tới nó <i>({{ x.why }})</i></span>
    <span v-else-if="LANG === 'en'">Drag from the <code>{{ x.p }}</code> port on the bottom edge of <b>{{ x.from }}</b> → drop on <b>{{ x.to }}</b> <i>({{ x.why }})</i></span>
    <span v-else>Kéo từ cổng <code>{{ x.p }}</code> ở cạnh dưới <b>{{ x.from }}</b> → thả vào <b>{{ x.to }}</b> <i>({{ x.why }})</i></span>`,
};

export const WireBody = {
  components: {PortCard, TodoLine},
  setup(){
    const todo = computed(wiringTodo);
    const types = computed(() => ['client', ...L.value.palette]);
    const rows = t => (PORTS[t] || []).map(q => ({p: q.p, to: q.to.filter(x => types.value.includes(x)).map(x => TYPES[x].name).join(', '), max: q.max}))
      .filter(r => r.to);
    return {todo, types, rows, TYPES, D};
  },
  template: `<div class="pb wire">
    <ol v-if="LANG === 'en'" class="how">
      <li>Each block has <b>output ports</b>, the small dots on its <b>bottom edge</b>, each with a name (http, data, kv…). Hover over a block to see the names.</li>
      <li>Press and hold an output port, then drag. Blocks that accept that port get a <b class="hg">green outline</b>.</li>
      <li>Drop on a green block: the wire plugs into its <b>input port</b> in the middle of its top edge.</li>
    </ol>
    <ol v-else class="how">
      <li>Mỗi khối có <b>cổng ra</b> là các chấm nhỏ ở <b>cạnh dưới</b>, mỗi cổng một tên (http, data, kv…). Rê chuột lên khối để xem tên.</li>
      <li>Nhấn giữ một cổng ra rồi kéo. Các khối nối được với cổng đó sẽ có <b class="hg">viền xanh lá</b>.</li>
      <li>Thả vào khối viền xanh: dây cắm vào <b>cổng vào</b> ở giữa cạnh trên của nó.</li>
    </ol>
    <h4>{{ tr('Cần nối', 'Still to connect') }}</h4>
    <ul v-if="todo.length" class="todo"><li v-for="(x, i) in todo" :key="i"><TodoLine :x="x"/></li></ul>
    <p v-else-if="D().nodes.length > 1" class="done-msg">{{ tr('Các khối đã có đủ dây. Bấm', 'Every block is wired. Press') }} <b>{{ tr('Chạy thử', 'Run') }}</b>.</p>
    <p v-else class="mute">{{ tr('Thêm dịch vụ từ ô Thêm khối, rồi nối từ cổng http của Người dùng.', 'Add services from the Add blocks panel, then connect from the http port of Users.') }}</p>
    <h4>{{ tr('Cổng của các khối trong màn này', 'Ports of the blocks in this level') }}</h4>
    <div class="pcs">
      <div v-for="t in types" :key="t" class="pc">
        <PortCard :t="t"/>
        <ul><li v-for="r in rows(t)" :key="r.p"><code>{{ r.p }}</code> → {{ r.to }}<span v-if="r.max" class="mute"> · {{ tr('tối đa', 'at most') }} {{ r.max }}</span></li>
          <li v-if="!rows(t).length" class="mute">{{ tr('Chỉ nhận dây vào, không nối đi đâu.', 'Only takes incoming wires, connects to nothing.') }}</li></ul>
      </div>
    </div>
  </div>`,
};
