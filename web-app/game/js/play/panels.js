// Nội dung các ô nổi trên trang chơi
import { computed } from 'vue';
import { TV, S, LEVELS, TYPES, TIERS, BUY, ZONES, CONC, ASG, FLAVORS, KNAME, LEARN, COURSES, narrow, costFrom, costLabel, tierName, twists, levelsOf, numOf, nextOf } from '../store.js';
import { Tile, Stars, Diagram, PortCard } from '../ui.js';
import { G, L, D, byId, addNode, setProp, removeNode, removeEdge, duplicate, setOpen, hintsOpen, answerReady, wiringTodo, moreHint, answerLaidOut, useAnswer, TRIES_FOR_ANSWER } from './game.js';
import { NW, NH, PORTS } from '../store.js';

export const evText = e => ({
  spike: () => `Giây ${e.from}–${e.to}: lưu lượng ×${e.x}`,
  ramp: () => `Giây ${e.from}–${e.to}: lưu lượng tăng dần tới ×${e.x}, giữ tới giây ${e.hold}`,
  zoneDown: () => `Giây ${e.from}–${e.to}: ${ZONES[e.zone]} gián đoạn`,
  provOut: () => `Giây ${e.from}–${e.to}: SES ${e.flavor} gián đoạn`,
  dbDown: () => `Giây ${e.from}–${e.to}: RDS primary hỏng`,
  cacheFlush: () => `Giây ${e.at}: ElastiCache khởi động lại, mất sạch cache`,
  spotReclaim: () => `Giây ${e.from}–${e.to}: AWS thu hồi mọi instance Spot`,
}[e.e]());

export const BriefBody = {
  setup(){
    const res = computed(() => G.play && G.play.done ? G.play.res : null);
    const head = computed(() => { const w = L.value.name.split(' '); return {a: w.slice(0, -1).join(' '), b: w[w.length - 1]}; });
    const goals = computed(() => L.value.rules.map((r, i) => {
      const x = res.value && res.value.rules[i];
      return {t: TV.ruleText(r), cls: x ? (x.met ? 'ok' : 'no') : '', mark: x ? (x.met ? '✓' : '✕') : '',
        val: x ? 'Kết quả: ' + (r.m === 'latency' ? Math.round(x.actual) + ' ms' : r.m === 'cost' ? '$' + x.actual : x.actual.toFixed(1) + '%') : ''};
    }));
    const traffic = computed(() => Object.entries(L.value.traffic).map(([k, v]) => `${KNAME[k]} ${v}/giây`).join(' · '));
    const events = computed(() => (L.value.events || []).map(evText));
    const cost = computed(() => TV.totalCost(D()));
    const count = computed(() => D().nodes.length - 1);
    const opened = computed(hintsOpen), ready = computed(answerReady);
    const left = computed(() => Math.max(0, TRIES_FOR_ANSWER - (S.tries[L.value.id] || 0)));
    const stars = computed(() => S.stars[L.value.id] || 0), nextLv = computed(() => nextOf(L.value));
    const tw = computed(() => twists(L.value));
    const course = computed(() => COURSES[L.value.course]);
    const usage = computed(() => D().nodes.some(TV.usageBased));
    return {tw, LEARN, stars, nextLv, L, G, head, course, usage, numOf, goals, traffic, events, cost, count, opened, ready, left, moreHint, openAns: () => setOpen('ans', true)};
  },
  template: `<div class="pb brief">
    <div v-if="stars" class="donebar"><span><b>Đã qua màn</b> <span class="stars"><span v-for="i in 3" :key="i" :class="{off: i > stars}">★</span></span></span>
      <a v-if="nextLv" class="btn go sm" :href="'#play-' + nextLv.id">Màn kế tiếp: {{ nextLv.name }}</a><a v-else class="btn go sm" href="#levels">Xem tất cả màn</a></div>
    <span class="eyebrow">{{ course.code }} · Màn {{ numOf(L) }}</span><h2>{{ head.a ? head.a + ' ' : '' }}<span class="hl">{{ head.b }}</span></h2>
    <p class="story">{{ L.story }}</p>
    <div class="lesson"><b>Kiến thức của màn · {{ LEARN[L.id] }}</b><p>{{ L.lesson }}</p>
      <div v-if="tw.length" class="twists"><span v-for="t in tw" :key="t">{{ t }}</span></div>
      <p class="exam"><b>Mẹo thi {{ course.code }}:</b> {{ L.exam }}</p>
      <a class="daylink" :href="course.day(L.day)">Học lý thuyết: Ngày {{ L.day }} của khoá {{ course.code }} →</a></div>
    <ul class="goals"><li v-for="g in goals" :key="g.t" :class="g.cls"><i>{{ g.mark }}</i><span>{{ g.t }}<em v-if="g.val">{{ g.val }}</em></span></li></ul>
    <p v-if="usage" class="note">Dấu + : Lambda, API Gateway, DynamoDB và Auto Scaling tính theo lượng dùng, hoá đơn thật có sau khi chạy.</p>
    <div class="events"><b>Lưu lượng</b><br>{{ traffic }}<template v-if="events.length"><br><b>Sự cố</b><template v-for="e in events" :key="e"><br>{{ e }}</template></template><br><b>Thời gian chạy</b> {{ L.t }} giây</div>
    <div class="money"><span>{{ usage ? 'Cố định/giờ' : 'Chi phí/giờ' }}<strong>\${{ cost }}{{ usage ? '+' : '' }}</strong></span><span>★★ / ★★★<strong>\${{ L.budget[0] }}/{{ L.budget[1] }}</strong></span><span>Khối<strong>{{ count }}/{{ L.maxNodes }}</strong></span></div>
    <div class="hints">
      <div class="hh"><b>Gợi ý</b><span>{{ opened }}/{{ L.hints.length }} đã mở</span></div>
      <div class="dots" aria-hidden="true"><i v-for="(h, i) in L.hints" :key="i" :class="{on: i < opened}"></i></div>
      <ol v-if="opened"><li v-for="(h, i) in L.hints.slice(0, opened)" :key="i">{{ h }}</li></ol>
      <div class="row">
        <button v-if="opened < L.hints.length" class="btn sm" @click="moreHint">{{ opened ? 'Gợi ý tiếp theo' : 'Xem gợi ý' }}</button>
        <button class="btn pink sm" :disabled="!ready" @click="openAns">Xem đáp án + giải thích</button>
      </div>
      <p v-if="!ready" class="lock">Đáp án mở sau {{ left }} lần chạy chưa qua nữa. Thử dùng gợi ý trước nhé.</p>
    </div>
  </div>`,
};

export const PalBody = {
  components: {Tile},
  setup(){
    const add = t => { addNode(t); if (narrow.value) setOpen('pal', false); };
    return {L, TYPES, costLabel, add};
  },
  template: `<div class="pb"><div class="pal">
      <button v-for="t in L.palette" :key="t" @click="add(t)"><Tile :t="t" :size="34"/><span>{{ TYPES[t].name }}<small>{{ costLabel(t) }}</small></span></button>
    </div><p class="note">Bấm để đặt khối lên bảng. Kéo từ cổng nhỏ ở cạnh dưới khối để nối. Chuột phải vào khối để nhân bản hoặc xoá.</p></div>`,
};

export const LvlsBody = {
  components: {Stars},
  setup: () => ({LEVELS: computed(() => levelsOf(L.value.course)), S, L}),
  template: `<div class="pb"><div class="lvlist">
    <a v-for="(l, i) in LEVELS" :key="l.id" :href="'#play-' + l.id" :aria-current="l === L ? 'true' : 'false'"><span>{{ i + 1 }}. {{ l.name }}</span><Stars :n="S.stars[l.id] || 0"/></a>
  </div></div>`,
};

export const HelpBody = {
  template: `<div class="pb"><ul class="mini">
    <li><b>Thêm khối:</b> bấm trong ô Thêm khối.</li>
    <li><b>Nối:</b> mỗi khối có các cổng ở cạnh dưới (http, file, data, kv, job, mail, miss). Rê chuột để xem tên cổng, kéo từ cổng và thả vào khối được tô viền xanh.</li>
    <li><b>Chỉnh:</b> bấm vào khối để đổi instance type, số instance, AZ, cách mua, Auto Scaling, Multi-AZ. Bấm đường nối tới SES để đặt dự phòng.</li>
    <li><b>Chuột phải</b> vào khối: nhân bản (kèm đường nối) hoặc xoá. Trên điện thoại, giữ ngón tay lên khối.</li>
    <li><b>Sắp xếp:</b> nút trên thanh trên xếp khối thành từng tầng từ trên xuống, Người dùng ở trên cùng.</li>
    <li><b>Xem bảng:</b> kéo nền trống để di chuyển, lăn chuột hoặc dùng nút góc dưới để phóng to.</li>
    <li><b>Màu tải:</b> <span class="hg">xanh</span> ổn, <span style="color:var(--warm)">vàng</span> căng, <span style="color:var(--bad)">đỏ</span> quá tải.</li>
    <li><b>Gợi ý:</b> mở dần từng gợi ý ở cuối ô Đề bài. Màn càng khó càng nhiều gợi ý. Chạy 3 lần chưa qua thì mở được đáp án kèm giải thích.</li>
    <li><b>Phím:</b> Delete xoá, Ctrl+D nhân bản, Ctrl+Z hoàn tác.</li>
  </ul><p class="note"><a href="#guide">Mở trang hướng dẫn đầy đủ</a></p></div>`,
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
        if (TIERS[n.type]) segs.push({k: 'tier', l: n.type === 'app' ? 'Instance type' : 'Cỡ instance', cur: v.tier || 'S',
          opts: Object.keys(TIERS[n.type]).filter(t => !allow || allow.includes(t)).map(t => [t, `${TIERS[n.type][t].n} · ${TIERS[n.type][t].cap}/giây · $${TIERS[n.type][t].cost}`])});
        if (n.type === 'app') segs.push({k: 'asg', l: 'Auto Scaling group', cur: v.asg ? 'on' : 'off', opts: [['off', 'Tắt: số instance cố định'], ['on', 'Bật: tự co giãn']]});
        if (n.type === 'app' && v.asg) {
          segs.push({k: 'min', l: 'Min (luôn chạy)', cur: v.min || 1, opts: nums(1, 8)});
          segs.push({k: 'max', l: 'Max', cur: v.max || 4, opts: nums(1, ASG.maxCap)});
        } else {
          const cnt = {app: 3, worker: 10, replica: 4}[n.type];
          if (cnt) segs.push({k: 'count', l: n.type === 'replica' ? 'Số replica' : 'Số instance', cur: v.count || 1, opts: nums(1, cnt)});
        }
        if (n.type === 'app') segs.push({k: 'zone', l: 'Availability Zone', cur: v.zone || 'A', opts: [['A', ZONES.A], ['B', ZONES.B], ...(v.asg ? [['AB', ZONES.AB]] : [])]});
        if (n.type === 'app' || n.type === 'worker') segs.push({k: 'buy', l: 'Cách mua', cur: v.buy || 'od', opts: Object.entries(BUY).map(([k, b]) => [k, `${b.n}${b.f < 1 ? ' −' + Math.round((1 - b.f) * 100) + '%' : ''}`])});
        if (n.type === 'lambda') segs.push({k: 'conc', l: 'Giới hạn concurrency', cur: v.conc || 1000, opts: CONC.map(c => [c, c === 5000 ? '5.000 (đã xin tăng)' : c.toLocaleString('vi-VN')])});
        if (n.type === 'db') segs.push({k: 'standby', l: 'Multi-AZ (standby ở AZ khác, gấp đôi giá)', cur: v.standby ? 'on' : 'off', opts: [['off', 'Tắt'], ['on', 'Bật']]});
        if (n.type === 'prov') segs.push({k: 'flavor', l: 'Region', cur: v.flavor || FLAVORS[0], opts: FLAVORS.map(f => [f, f])});
        const ports = (PORTS[n.type] || []).map(q => ({p: q.p, to: q.to.map(t => TYPES[t].name).join(', '),
          on: D().edges.filter(e => e.a === n.id && q.to.includes(byId(e.b)?.type)).map(e => TYPES[byId(e.b).type].name)}));
        const asgNote = n.type === 'app' && v.asg ? `Target tracking giữ CPU quanh ${ASG.target * 100}%. Instance mới cần ${ASG.warm} giây mới phục vụ. Tiền tính theo số instance chạy trung bình.` : '';
        return {node: n, ports, h: T.full || T.name, desc: n.type === 'client' ? 'Nơi lưu lượng bắt đầu. Nối tới đúng một khối.' : T.desc, note: asgNote, segs,
          cost: n.type === 'client' ? null : T.usage ? 'theo dùng' : (v.asg ? 'từ ' : '') + '$' + TV.costOf(n)};
      }
      const e = D().edges[s.edge]; if (!e) return null;
      const a = byId(e.a), b = byId(e.b);
      return {edge: s.edge, h: 'Đường nối', desc: `${TYPES[a.type].name} → ${TYPES[b.type].name}`, cost: null,
        segs: b.type === 'prov' ? [{k: 'fb', l: 'Vai trò', cur: e.fb ? 'fb' : 'main', opts: [['main', 'Chính'], ['fb', 'Dự phòng']]}] : []};
    });
    return {view, setProp, removeNode, removeEdge, duplicate};
  },
  template: `<div class="pb" v-if="view">
    <h3>{{ view.h }}</h3><p class="desc">{{ view.desc }}</p><p v-if="view.note" class="desc">{{ view.note }}</p>
    <template v-for="s in view.segs" :key="s.k"><label>{{ s.l }}</label>
      <div class="seg"><button v-for="[v, t] in s.opts" :key="v" :aria-pressed="String(v) === String(s.cur)" @click="setProp(s.k, v)">{{ t }}</button></div></template>
    <template v-if="view.node && view.ports.length"><label>Cổng ra (kéo từ chấm ở cạnh dưới khối)</label>
      <ul class="plist"><li v-for="q in view.ports" :key="q.p"><code>{{ q.p }}</code> → {{ q.to }}<span :class="q.on.length ? 'hg' : 'mute'"> · {{ q.on.length ? 'đã nối ' + q.on.join(', ') : 'chưa nối' }}</span></li></ul></template>
    <template v-if="view.node">
      <p v-if="view.cost != null" class="desc" style="margin-top:14px">Chi phí: <b>{{ view.cost }}</b>{{ view.cost === 'theo dùng' ? '' : '/giờ' }}</p>
      <div v-if="view.node.type !== 'client'" class="acts"><button class="btn sm" @click="duplicate(view.node.id)">Nhân bản</button><button class="btn pink sm" @click="removeNode(view.node.id)">Xoá khối</button></div>
    </template>
    <div v-else class="acts"><button class="btn pink sm" @click="removeEdge(view.edge)">Xoá đường nối</button></div>
  </div>`,
};

export const ResBody = {
  components: {Stars},
  setup(){
    const r = computed(() => G.play && G.play.done ? G.play.res : null);
    const name = id => { const n = byId(id); return n ? `${TYPES[n.type].name}${n.type === 'app' ? ' (' + ZONES[n.s.zone || 'A'] + ')' : n.type === 'prov' ? ' ' + (n.s.flavor || FLAVORS[0]) : ''}` : id; };
    const bill = computed(() => { const x = r.value; if (!x) return [];
      return D().nodes.filter(n => n.type !== 'client' && x.bill[n.id] != null).map(n => ({n: name(n.id), v: x.bill[n.id],
        k: TV.isAsg(n) ? `ASG trung bình ${x.inst[n.id]} instance` : TYPES[n.type].usage ? 'theo dùng' : ''})).sort((a, b) => b.v - a.v); });
    const msg = computed(() => { const x = r.value; if (!x) return '';
      return x.pass ? (x.stars === 3 ? 'Vững như kiềng ba chân, lại tiết kiệm.' : x.stars === 2 ? 'Qua màn, trong ngân sách. Cắt bớt chi phí để lấy 3 sao.' : 'Qua màn, nhưng tốn kém. Bớt khối thừa để thêm sao.')
        : 'Hệ thống chưa trụ nổi. Xem mục tiêu nào trượt trong ô Đề bài và chỗ mất yêu cầu bên dưới.'; });
    const next = computed(() => r.value && r.value.pass ? nextOf(L.value) : null);
    const hintLeft = computed(() => hintsOpen() < L.value.hints.length);
    return {L, LEARN, r, name, msg, next, bill, hintLeft, ready: computed(answerReady), moreHint, openAns: () => setOpen('ans', true),
      fmt: v => Math.round(v).toLocaleString('vi-VN'), close: () => setOpen('res', false)};
  },
  template: `<div class="pb" v-if="r">
    <h3 v-if="r.pass">Trụ <span class="hg">vững!</span></h3><h3 v-else>Sập <span class="hp">rồi</span></h3>
    <Stars :n="r.stars"/><p style="margin:6px 0 0">{{ msg }} Hoá đơn \${{ r.cost }}/giờ.</p>
    <details class="bill"><summary>Hoá đơn theo dịch vụ</summary><ul><li v-for="b in bill" :key="b.n"><span>{{ b.n }}<em v-if="b.k"> · {{ b.k }}</em></span><b>\${{ b.v }}</b></li></ul></details>
    <div v-if="r.pass" class="lesson learned"><b>Bạn vừa học · {{ LEARN[L.id] }}</b><p>{{ L.lesson }}</p></div>
    <template v-if="r.lost.length"><p style="margin:12px 0 0;font-weight:600">Yêu cầu bị mất nhiều nhất ở:</p>
      <ul class="lost"><li v-for="x in r.lost" :key="x.id + x.why">{{ name(x.id) }}: {{ x.why }} ({{ fmt(x.v) }})</li></ul></template>
    <div class="acts"><a v-if="next" class="btn go sm" :href="'#play-' + next.id">Màn kế tiếp</a><button class="btn sm" @click="close">Sửa thiết kế</button>
      <button v-if="!r.pass && hintLeft" class="btn sm" @click="moreHint">Mở gợi ý</button>
      <button v-if="!r.pass && ready" class="btn pink sm" @click="openAns">Xem đáp án</button></div>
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
    <p class="meta">Một cách giải đạt {{ res.stars }} sao, chi phí \${{ res.cost }}/giờ. Còn cách khác, bạn cứ thử.</p>
    <svg class="mini" :viewBox="box" aria-label="Sơ đồ đáp án"><Diagram :d="d" :ports="false"/></svg>
    <h3 style="margin:0 0 8px">Vì sao cách này trụ vững</h3>
    <ul class="why"><li v-for="w in L.why" :key="w">{{ w }}</li></ul>
    <div class="acts"><button class="btn go sm" @click="useAnswer">Dựng đáp án lên bảng</button></div>
    <p class="note">Thiết kế của bạn được thay bằng đáp án. Bấm Hoàn tác để lấy lại.</p>
  </div>`,
};

// Một dòng việc cần nối, dùng chung cho ô Nối dây và dòng nhắc
export const TodoLine = {
  props: {x: Object, short: Boolean},
  template: `<span v-if="short && x.add" :title="x.why">Thêm <b>{{ x.add }}</b>, nối từ <code>{{ x.p }}</code> của <b>{{ x.from }}</b></span>
    <span v-else-if="short" :title="x.why"><code>{{ x.p }}</code> <b>{{ x.from }}</b> → <b>{{ x.to }}</b></span>
    <span v-else-if="x.add">Thêm <b>{{ x.add }}</b> rồi kéo từ cổng <code>{{ x.p }}</code> của <b>{{ x.from }}</b> tới nó <i>({{ x.why }})</i></span>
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
    <ol class="how">
      <li>Mỗi khối có <b>cổng ra</b> là các chấm nhỏ ở <b>cạnh dưới</b>, mỗi cổng một tên (http, data, kv…). Rê chuột lên khối để xem tên.</li>
      <li>Nhấn giữ một cổng ra rồi kéo. Các khối nối được với cổng đó sẽ có <b class="hg">viền xanh lá</b>.</li>
      <li>Thả vào khối viền xanh: dây cắm vào <b>cổng vào</b> ở giữa cạnh trên của nó.</li>
    </ol>
    <h4>Cần nối</h4>
    <ul v-if="todo.length" class="todo"><li v-for="(x, i) in todo" :key="i"><TodoLine :x="x"/></li></ul>
    <p v-else-if="D().nodes.length > 1" class="done-msg">Các khối đã có đủ dây. Bấm <b>Chạy thử</b>.</p>
    <p v-else class="mute">Thêm dịch vụ từ ô Thêm khối, rồi nối từ cổng http của Người dùng.</p>
    <h4>Cổng của các khối trong màn này</h4>
    <div class="pcs">
      <div v-for="t in types" :key="t" class="pc">
        <PortCard :t="t"/>
        <ul><li v-for="r in rows(t)" :key="r.p"><code>{{ r.p }}</code> → {{ r.to }}<span v-if="r.max" class="mute"> · tối đa {{ r.max }}</span></li>
          <li v-if="!rows(t).length" class="mute">Chỉ nhận dây vào, không nối đi đâu.</li></ul>
      </div>
    </div>
  </div>`,
};
