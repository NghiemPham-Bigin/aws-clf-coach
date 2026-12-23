// Các component nhỏ dùng ở nhiều trang: biểu tượng khối, sao, thẻ màn, thanh điều hướng, sơ đồ
import { computed } from 'vue';
import { AWS_ICONS } from './aws-icons.js';
import { TYPES, ALLOWED, LEARN, NW, NH, S, LEVELS, ORDER, nextLevel, numOf, sub, sync, portsOf, outPt, inPt, portTip, twists, tr, LANG, setLang, toggleTheme, save } from './store.js';

const CAT = {client:'--t-user', lb:'--t-comp', app:'--t-comp', lambda:'--t-comp', worker:'--t-comp', cdn:'--t-edge', apigw:'--t-edge', queue:'--t-edge', prov:'--t-edge', cache:'--t-data', db:'--t-data', replica:'--t-data', ddb:'--t-data', dns:'--t-edge', waf:'--t-edge', ecs:'--t-comp', aurora:'--t-data', proxy:'--t-data', sns:'--t-edge', stream:'--t-edge'};
// Icon AWS chính thức vẽ vừa ô vuông 2r; khối Người dùng (không phải dịch vụ AWS) có nền nhạt và glyph theo màu chữ
const tileHtml = (t, r) => { const ic = AWS_ICONS[t];
  if (t === 'client') return `<rect x="-${r}" y="-${r}" width="${2*r}" height="${2*r}" rx="6" fill="var(--t-user)" fill-opacity=".14"/><svg x="-${r*.72}" y="-${r*.72}" width="${r*1.44}" height="${r*1.44}" viewBox="${ic.vb}">${ic.svg}</svg>`;
  return `<svg x="-${r}" y="-${r}" width="${2*r}" height="${2*r}" viewBox="${ic.vb}">${ic.svg}</svg>`; };

// Ô biểu tượng một loại khối, đặt trong SVG có sẵn
export const TileG = {
  props: {t: String, r: {type: Number, default: 19}},
  setup: p => ({html: computed(() => tileHtml(p.t, p.r)), col: computed(() => `color:var(${CAT[p.t]})`)}),
  template: `<g :style="col" v-html="html"></g>`,
};
// Ô biểu tượng đứng riêng
export const Tile = {
  components: {TileG},
  props: {t: String, size: {type: Number, default: 34}},
  template: `<svg :width="size" :height="size" :viewBox="(-size/2)+' '+(-size/2)+' '+size+' '+size" aria-hidden="true"><TileG :t="t" :r="size/2-1"/></svg>`,
};

// Thẻ minh hoạ cổng của một loại khối: cổng vào ở cạnh trên, các cổng ra có tên ở cạnh dưới
export const PortCard = {
  components: {TileG},
  props: {t: String},
  setup(p){
    const outs = computed(() => portsOf(p.t));
    return {outs, NW, NH, name: computed(() => TYPES[p.t].name), hasIn: computed(() => p.t !== 'client')};
  },
  template: `<svg class="pcard" viewBox="0 0 276 116" role="img" :aria-label="tr('Các cổng của ', 'Ports of ') + name">
    <g transform="translate(40 22)">
      <rect class="pc-body" :width="NW" :height="NH" rx="12"/>
      <g :transform="'translate(30 ' + NH/2 + ')'"><TileG :t="t"/></g>
      <text class="pc-name" x="56" :y="NH/2 + 5">{{ name }}</text>
      <template v-if="hasIn"><circle class="pc-in" :cx="NW/2" cy="0" r="5"/><text class="pc-lab mute" :x="NW/2 + 10" y="-6">{{ tr('cổng vào', 'input') }}</text></template>
      <g v-for="q in outs" :key="q.p" :transform="'translate(' + q.x + ' ' + NH + ')'"><circle class="pc-out" r="5"/><text class="pc-lab" y="20" text-anchor="middle">{{ q.p }}</text></g>
      <text v-if="!outs.length" class="pc-lab mute" :x="NW/2" :y="NH + 20" text-anchor="middle">{{ tr('không có cổng ra', 'no output ports') }}</text>
    </g>
  </svg>`,
};

export const Stars = {
  props: {n: {type: Number, default: 0}},
  template: `<span class="stars" :aria-label="n + tr(' sao', ' stars')"><span v-for="i in 3" :key="i" :class="{off: i > n}">★</span></span>`,
};

export const LevelCard = {
  components: {TileG, Stars},
  props: {l: Object, i: Number},
  setup(p){
    // sơ đồ nhỏ trên thẻ: các loại khối trong đáp án, theo thứ tự tầng
    const kinds = computed(() => { const u = new Set(p.l.answer[0].map(x => x.split(':')[1])); return ORDER.filter(t => u.has(t)).slice(0, 5); });
    const pts = computed(() => kinds.value.map((t, j) => ({t, x: 34 + j * 44, y: j % 2 ? 70 : 54})));
    const tw = computed(() => twists(p.l));
    return {pts, tw, S, LEARN, numOf};
  },
  template: `<a class="lcard" :href="'#play-' + l.id" style="text-decoration:none">
    <div class="top">
      <svg viewBox="0 0 300 104" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path v-for="(p, j) in pts.slice(0, -1)" :key="'l'+j" :d="'M'+p.x+' '+p.y+'L'+pts[j+1].x+' '+pts[j+1].y" style="stroke:var(--line2)" stroke-width="2"/>
        <g v-for="p in pts" :key="p.t" :transform="'translate('+p.x+' '+p.y+')'"><TileG :t="p.t" :r="15"/></g>
      </svg>
      <span class="tag">{{ LEARN[l.id] }}</span><span class="num">{{ String(numOf(l)).padStart(2, '0') }}</span>
    </div>
    <div class="body"><h3>{{ l.name }}</h3><p>{{ l.lesson }}</p>
      <div v-if="tw.length" class="twists"><span v-for="t in tw" :key="t">{{ t }}</span></div>
      <div class="meta"><Stars :n="S.stars[l.id] || 0"/>
        <span v-if="S.stars[l.id]" class="done">{{ tr('Đã qua', 'Cleared') }}</span>
        <span v-else class="mute" style="font-size:13px">{{ l.events.length ? l.events.length + tr(' sự cố', l.events.length > 1 ? ' incidents' : ' incident') : tr('Không sự cố', 'No incidents') }}</span>
      </div></div></a>`,
};

// Dòng báo tiến độ đã được lưu ở đâu
const SYNC = {local: [tr('Lưu trên trình duyệt này', 'Saved in this browser'), 'off'], loading: [tr('Đang tải tiến độ…', 'Loading progress…'), 'wait'], saving: [tr('Đang lưu…', 'Saving…'), 'wait'],
  saved: [tr('Đã lưu vào tài khoản', 'Saved to your account'), 'ok'], error: [tr('Chưa lưu được lên tài khoản, đang giữ trên trình duyệt', 'Could not save to your account, kept in this browser'), 'bad']};
export const SyncBadge = {
  props: {short: Boolean},
  setup: () => ({st: computed(() => SYNC[sync.value])}),
  template: `<span :class="['sync', st[1]]" role="status" :title="st[0]"><i aria-hidden="true"></i><span>{{ short && st[1] === 'ok' ? tr('Đã lưu', 'Saved') : st[0] }}</span></span>`,
};

// Công tắc Tiếng Việt / English. Đổi ngôn ngữ thì lưu thiết kế đang dở rồi tải lại trang.
export const LangSwitch = {
  props: {compact: Boolean},
  setup(p){
    const opts = [['vi', 'Tiếng Việt', 'VI'], ['en', 'English', 'EN']];
    const pick = l => { if (l === LANG) return; try { save(); } catch (e) {} setLang(l); };
    return {opts, pick, LANG};
  },
  template: `<div :class="['lseg', {compact}]" role="group" :aria-label="tr('Ngôn ngữ', 'Language')">
    <button v-for="[l, full, short] in opts" :key="l" type="button" :lang="l" :aria-pressed="String(LANG === l)" :title="full" @click="pick(l)"><span class="lfull">{{ full }}</span><span class="lshort" aria-hidden="true">{{ short }}</span></button>
  </div>`,
};

export const NavBar = {
  components: {SyncBadge, LangSwitch},
  props: {active: String},
  setup: () => ({next: computed(() => nextLevel()), LANG, setLang, toggleTheme, links: [['home', tr('Trang chủ', 'Home')], ['levels', tr('Màn chơi', 'Levels')], ['guide', tr('Hướng dẫn', 'Guide')]]}),
  template: `<header class="nav">
    <a class="brand" href="#home"><span class="logo" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 44 44"><rect x="4" y="36" width="36" height="5" rx="1" fill="var(--on-primary)"/><rect x="10" y="12" width="7" height="24" rx="1" fill="var(--on-primary)"/><rect x="27" y="12" width="7" height="24" rx="1" fill="var(--on-primary)"/><path d="M5 12 22 3l17 9z" fill="var(--on-primary)"/><rect x="18.5" y="16" width="7" height="20" rx="1" fill="var(--on-primary)"/></svg></span><b>Trụ Vững <span>AWS</span></b></a>
    <nav class="links" :aria-label="tr('Trang', 'Pages')"><a v-for="[h, t] in links" :key="h" :href="'#' + h" :aria-current="h === active ? 'page' : null">{{ t }}</a></nav>
    <a class="back-coach" href="../index.html" :title="tr('Về app học AWS Coach', 'Back to the AWS Coach study app')">← AWS Coach</a>
    <SyncBadge class="nav-sync"/>
    <div class="navtools">
      <button class="tbtn" type="button" @click="toggleTheme" :aria-label="tr('Đổi giao diện sáng/tối', 'Toggle light/dark theme')"><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
      <LangSwitch/>
    </div>
    <a class="btn go sm" :href="'#play-' + next.id">{{ tr('Chơi tiếp', 'Continue') }}</a>
  </header>`,
};

// Sơ đồ khối và đường nối, dùng cho bảng chơi và ảnh minh hoạ
const utilColor = u => u > 1.0001 ? 'var(--bad)' : u > 0.8 ? 'var(--warm)' : 'var(--ok)';
export function edgePath(a, b){
  const p = outPt(a, b.type), q = inPt(b);
  const dy = Math.max(40, Math.abs(q.y - p.y) / 2);
  return `M${p.x} ${p.y}C${p.x} ${p.y + dy} ${q.x} ${q.y - dy} ${q.x} ${q.y}`;
}
export const Diagram = {
  components: {TileG},
  props: {d: Object, tick: Object, sel: Object, ports: {type: Boolean, default: true}, linking: Object},
  setup(p){
    const edges = computed(() => {
      const find = id => p.d.nodes.find(n => n.id === id);
      return p.d.edges.map((e, i) => {
        const a = find(e.a), b = find(e.b); if (!a || !b) return null;
        const f = p.tick && p.tick.flows[e.a + '>' + e.b] || 0;
        const s = outPt(a, b.type), t = inPt(b);
        return {i, e, path: edgePath(a, b), w: f > 0 ? Math.min(10, 2 + Math.log10(1 + f) * 2.6) : 0,
          sel: p.sel && p.sel.edge === i, lab: b.type === 'prov' ? {x: (s.x + t.x) / 2 + 6, y: (s.y + t.y) / 2, t: e.fb ? tr('dự phòng', 'fallback') : tr('chính', 'primary')} : null};
      }).filter(Boolean);
    });
    const nodes = computed(() => p.d.nodes.map(n => {
      const t = p.tick, dn = t && t.down[n.id], u = t ? t.util[n.id] || 0 : 0;
      let badge = null;
      const ins = t && t.inst && t.inst[n.id];
      if (t && n.type === 'queue') badge = {t: Math.round(t.backlog) + tr(' chờ', ' waiting'), c: t.backlog > 1 ? 'var(--warm)' : 'var(--ok)'};
      else if (ins && !dn) badge = {t: `${ins.act}${ins.pend ? '+' + ins.pend : ''} inst · ${Math.round(Math.min(u, 9.99) * 100)}%`, c: utilColor(u)};
      else if (t && n.type !== 'client') badge = dn ? {t: tr('tắt', 'down'), c: 'var(--bad)'} : {t: Math.round(Math.min(u, 9.99) * 100) + '%', c: utilColor(u)};
      const lk = p.linking, can = lk && lk.id !== n.id && lk.to.includes(n.type);
      // thanh tải dưới khối khi đang chạy: độ dài = mức dùng (đầy = 100%), màu theo mức
      let bar = null;
      if (t && n.type === 'queue') bar = {w: Math.min(1, t.backlog / 200), c: t.backlog > 1 ? 'var(--warm)' : 'var(--ok)', over: false};
      else if (t && n.type !== 'client') bar = dn ? {w: 1, c: 'var(--bad)', over: false, off: true} : {w: Math.min(1, u), c: utilColor(u), over: u > 1.0001};
      return {n, dn, badge, bar, name: TYPES[n.type].name, sub: sub(n), sel: p.sel && p.sel.node === n.id, can,
        outs: p.ports ? portsOf(n.type).map(q => ({...q, tip: portTip(q), on: lk && lk.id === n.id && lk.p === q.p})) : [], inp: p.ports && n.type !== 'client'};
    }));
    // ước lượng độ dài chữ; nếu có nguy cơ tràn khối thì ép chữ vừa khoảng trống còn lại
    const room = NW - 64;
    const fitAttr = (s, per) => String(s || '').length * per > room ? {textLength: room, lengthAdjust: 'spacingAndGlyphs'} : {};
    return {edges, nodes, NW, NH, fitAttr};
  },
  template: `<g>
    <g v-for="x in edges" :key="'e'+x.i">
      <path :class="['edge', {fb: x.e.fb, sel: x.sel}]" :d="x.path"/>
      <path v-if="x.w" class="flow" :d="x.path" :style="{strokeWidth: x.w}"/>
      <path class="hit" :d="x.path" :data-edge="x.i"/>
      <text v-if="x.lab" class="elabel" :x="x.lab.x" :y="x.lab.y" text-anchor="middle">{{ x.lab.t }}</text>
    </g>
    <g v-for="x in nodes" :key="x.n.id" :class="['node', {sel: x.sel, down: x.dn, can: x.can, hot: x.bar && x.bar.over, warmn: x.bar && !x.bar.over && !x.bar.off && x.bar.w > .8}]" :data-node="x.n.id" :transform="'translate(' + x.n.x + ' ' + x.n.y + ')'">
      <rect class="body" :width="NW" :height="NH" rx="12"/>
      <g :transform="'translate(30 ' + (x.bar ? NH/2 - 4 : NH/2) + ')'" :opacity="x.dn ? .4 : 1"><TileG :t="x.n.type"/></g>
      <title>{{ x.name }}{{ x.sub ? ' · ' + x.sub : '' }}</title>
      <text x="56" :y="x.bar ? NH/2 - 6 : NH/2 - 2" v-bind="fitAttr(x.name, 7.6)">{{ x.name }}</text>
      <text class="sub" x="56" :y="x.bar ? NH/2 + 10 : NH/2 + 15" v-bind="fitAttr(x.sub, 5.4)">{{ x.sub }}</text>
      <g v-if="x.bar" :class="['lbar', {over: x.bar.over, off: x.bar.off}]">
        <rect class="track" x="12" :y="NH - 15" :width="NW - 24" height="6" rx="3"/>
        <line class="fill" x1="15" :y1="NH - 12" :x2="NW - 15" :y2="NH - 12" pathLength="100" :style="{strokeDashoffset: 100 - 100 * x.bar.w, stroke: x.bar.c, opacity: x.bar.w > .005 ? 1 : 0}"/>
      </g>
      <text v-if="x.badge" class="util" :x="NW - 6" y="-7" text-anchor="end" :fill="x.badge.c">{{ x.badge.t }}</text>
      <circle v-if="x.inp" class="pin" :cx="NW/2" cy="0" r="4"/>
      <g v-for="q in x.outs" :key="q.p" :class="['port', {on: q.on}]" :data-port="x.n.id" :data-p="q.p" :transform="'translate(' + q.x + ' ' + q.y + ')'">
        <title>{{ q.tip }}</title>
        <circle class="phit" r="11"/><circle class="pdot" r="5"/>
        <text class="plabel" y="17" text-anchor="middle">{{ q.p }}</text>
      </g>
    </g>
  </g>`,
};
export { LEVELS };
