// Trạng thái và thao tác của trang chơi: thiết kế, chọn, hoàn tác, sắp xếp tầng, chạy mô phỏng
import { reactive, computed } from 'vue';
import { TV, S, LEVELS, TYPES, FLAVORS, ZONES, ALLOWED, PORTS, COMPUTE, STORE, portFor, NW, NH, save, designOf, blank, toast, narrow, tr as t_ } from '../store.js';

export const G = reactive({lv: 0, sel: null, play: null, tick: null, speed: 14, menu: null, tmp: '', link: null, W: 1200, H: 800, tb: 0});
export const V = reactive({x: 0, y: 0, z: 1});
// Ô nổi: brief (đề bài), pal (thêm khối), lvls (màn chơi), help (hướng dẫn), res (kết quả). Ô thuộc tính hiện theo khối đang chọn.
export const P = reactive({open: {brief: false, pal: false, lvls: false, help: false, wire: false, res: false, ans: false}, z: {}, top: 10});

export const L = computed(() => LEVELS[G.lv]);
export const D = () => designOf(L.value.id);
export const byId = id => D().nodes.find(n => n.id === id);
export const running = () => !!(G.play && !G.play.done);
let hist = [], fut = [], timer = 0;
export const H = reactive({u: 0, r: 0});   // số bước hoàn tác / làm lại còn lại
const hs = () => { H.u = hist.length; H.r = fut.length; };

const commit = () => save();
function pushHist(){ hist.push(JSON.stringify(D())); if (hist.length > 60) hist.shift(); fut = []; hs(); }
function replace(d){ S.designs[L.value.id] = d; }

// ---------- ô nổi ----------
export function setOpen(p, v){
  if (p === 'pal' && !v) return;   // ô Thêm khối không ẩn
  if (p === 'set') { if (!v) G.sel = null; return; }
  if (v && narrow.value) { for (const k in P.open) if (k !== 'pal') P.open[k] = false; G.sel = null; }
  P.open[p] = v;
  if (v) front(p);
  if (p === 'wire' && !narrow.value) requestAnimationFrame(fit);   // ô Nối dây rộng: canh lại để thấy các khối
  if (!narrow.value && p in S.ui.open) { S.ui.open[p] = v; save(); }
}
export const front = p => { P.z[p] = ++P.top; };

// ---------- vào màn ----------
export function enter(id){
  const i = LEVELS.findIndex(l => l.id === id);
  if (i < 0) return false;
  stop();
  G.lv = i; S.lv = i; S.course = LEVELS[i].course;
  if (!S.designs[id] && LEVELS[i].start) S.designs[id] = startLaidOut(LEVELS[i]);
  designOf(id); G.sel = null; G.menu = null; hist = []; fut = []; hs(); save();
  for (const k of ['brief', 'lvls', 'help', 'wire']) P.open[k] = !narrow.value && !!S.ui.open[k];
  P.open.pal = true;   // ô Thêm khối luôn hiện
  P.open.res = false; P.open.ans = false;
  return true;
}
export function stop(){ clearInterval(timer); G.play = null; G.tick = null; }

// ---------- khung nhìn ----------
// Vùng bảng không bị các ô nổi che (toạ độ màn hình)
// Khối mới nằm ngoài vùng nhìn thấy thì canh lại bảng
function keepInView(c){
  const a = area(), sx = (c.x - V.x) * V.z, sy = (c.y - V.y) * V.z;
  if (sx < a.left || sy < a.top || sx + NW * V.z > a.left + a.aw || sy + NH * V.z > a.top + a.ah) requestAnimationFrame(fit);
}
export function area(){
  const n = narrow.value, o = P.open, W = G.W, H = G.H;
  const left = n ? 12 : (o.wire && (o.brief || o.lvls || o.help) ? 696 : o.brief || o.lvls || o.help || o.wire ? 376 : 76), right = n ? 12 : 312, top = (G.tb || (n ? 150 : 80)) + 12, bottom = n ? 200 : 80;
  return {left, top, bottom, aw: Math.max(200, W - left - right), ah: Math.max(160, H - top - bottom)};
}
export function fit(){
  const d = D(), W = G.W, H = G.H;
  const xs = d.nodes.map(n => n.x), ys = d.nodes.map(n => n.y);
  const bx = Math.min(...xs) - 30, by = Math.min(...ys) - 40, bw = Math.max(...xs) + NW + 30 - bx, bh = Math.max(...ys) + NH + 30 - by;
  const {left, top, aw, ah} = area();
  V.z = Math.max(.35, Math.min(1.3, aw / Math.max(bw, 400), ah / Math.max(bh, 260)));
  V.x = bx + bw / 2 - (left + aw / 2) / V.z;
  V.y = by + bh / 2 - (top + ah / 2) / V.z;
}
export function zoomAt(f, cx = G.W / 2, cy = G.H / 2){
  const wx = V.x + cx / V.z, wy = V.y + cy / V.z;
  V.z = Math.max(.3, Math.min(2.5, V.z * f));
  V.x = wx - cx / V.z; V.y = wy - cy / V.z;
}

// ---------- sửa thiết kế ----------
export function clearResult(){
  if (!G.play) return;
  stop(); P.open.res = false;
}
const edited = () => { commit(); clearResult(); };

const overlaps = (x, y, skip) => D().nodes.some(n => n !== skip && Math.abs(n.x - x) < NW + 10 && Math.abs(n.y - y) < NH + 30);
// Tìm chỗ trống: dịch sang phải trong cùng tầng, hết chỗ thì xuống tầng dưới
function freeSpot(x, y, dir = 'down'){
  const x0 = x, y0 = y;
  for (let k = 0; k < 40 && overlaps(x, y); k++) {
    if (dir === 'right') { x += NW + 30; if (k % 4 === 3) { x = x0; y += NH + 80; } }
    else { y += NH + 80; if (k % 3 === 2) { y = y0; x += NW + 30; } }
  }
  return {x, y};
}
const full = () => D().nodes.length - 1 >= L.value.maxNodes && (toast(t_(`Màn này cho tối đa ${L.value.maxNodes} khối.`, `This level allows at most ${L.value.maxNodes} blocks.`)), true);
const newId = () => 'n' + Date.now().toString(36) + Math.floor(Math.random() * 99);

export function addNode(type){
  if (running() || full()) return;
  pushHist();
  const s = {};
  if (type === 'prov') { const used = D().nodes.filter(n => n.type === 'prov').map(n => n.s.flavor || FLAVORS[0]); s.flavor = used.includes(FLAVORS[0]) ? FLAVORS[1] : FLAVORS[0]; }
  const a = area();
  const c = freeSpot(Math.round((V.x + (a.left + a.aw / 2) / V.z - NW / 2) / 10) * 10, Math.round((V.y + (a.top + a.ah / 2) / V.z - NH) / 10) * 10);
  const id = newId();
  D().nodes.push({id, type, ...c, s});
  G.sel = {node: id}; edited();
  keepInView(c);
}
export function duplicate(id){
  const n = byId(id);
  if (!n || running()) return;
  if (n.type === 'client') return toast(t_('Mỗi màn chỉ có một khối Người dùng.', 'Each level has only one Users block.'));
  if (full()) return;
  pushHist();
  const s = JSON.parse(JSON.stringify(n.s));
  if (n.type === 'prov') { const used = D().nodes.filter(x => x.type === 'prov').map(x => x.s.flavor || FLAVORS[0]); s.flavor = FLAVORS.find(f => !used.includes(f)) || s.flavor; }
  const d = D(), c = freeSpot(n.x + NW + 30, n.y, 'right');
  const nid = newId();
  d.nodes.push({id: nid, type: n.type, ...c, s});
  // chép các đường nối: đường ra giữ nguyên, đường vào chỉ chép khi cổng phía trước còn chỗ
  let copied = 0, skipped = 0;
  for (const e of d.edges.filter(e => e.b === id || e.a === id)) {
    const [a, b] = e.a === id ? [nid, e.b] : [e.a, nid];
    if (whyNot(a, b, d)) { skipped++; continue; }
    d.edges.push({a, b, fb: e.a === id ? !!e.fb : byId(b).type === 'prov' && provFb(a, d)});
    copied++;
  }
  G.sel = {node: nid}; edited();
  toast(t_(`Đã nhân bản ${TYPES[n.type].name}` + (copied ? ` kèm ${copied} đường nối` : '') + (skipped ? `; bỏ ${skipped} đường vì cổng phía trước đã đủ` : '') + '.',
    `Duplicated ${TYPES[n.type].name}` + (copied ? ` with ${copied} wire${copied > 1 ? 's' : ''}` : '') + (skipped ? `; skipped ${skipped} because the port before it is full` : '') + '.'));
}
export function removeNode(id){
  const n = byId(id);
  if (!n || running()) return;
  if (n.type === 'client') return toast(t_('Không xoá được khối Người dùng.', 'The Users block cannot be deleted.'));
  pushHist();
  const d = D();
  d.nodes = d.nodes.filter(x => x.id !== id);
  d.edges = d.edges.filter(e => e.a !== id && e.b !== id);
  G.sel = null; edited();
}
export function removeEdge(i){
  if (running() || !D().edges[i]) return;
  pushHist(); D().edges.splice(i, 1); G.sel = null; edited();
}
export function delSel(){
  if (!G.sel) return;
  if (G.sel.node) removeNode(G.sel.node); else removeEdge(G.sel.edge);
}
// Lý do không nối được a → b (hoặc null nếu được)
function whyNot(a, b, d = D()){
  const A = byId(a), B = byId(b);
  const q = portFor(A.type, B.type);
  if (!q) return t_(`${TYPES[A.type].name} không nối tới ${TYPES[B.type].name} được.`, `${TYPES[A.type].name} cannot connect to ${TYPES[B.type].name}.`);
  if (d.edges.some(e => e.a === a && e.b === b)) return t_('Hai khối này đã nối với nhau.', 'These two blocks are already connected.');
  const used = d.edges.filter(e => e.a === a && q.to.includes(byId(e.b)?.type));
  if (q.max && used.length >= q.max) {
    if (A.type === 'client' && q.p === 'http') return t_('Cổng http của Người dùng chỉ nối một khối. Muốn chia tải, đặt ALB ở giữa.', 'The http port of Users connects to one block only. To spread the load, put an ALB in between.');
    if (q.p === 'mail') return t_('Tối đa hai SES: một chính, một dự phòng ở Region khác.', 'At most two SES: one primary, one fallback in another Region.');
    return t_(`Cổng ${q.p} của ${TYPES[A.type].name} chỉ nối ${q.max} khối.`, `The ${q.p} port of ${TYPES[A.type].name} connects to ${q.max} block${q.max > 1 ? 's' : ''} only.`);
  }
  const PRIM = [...STORE, 'proxy'];
  if (COMPUTE.includes(A.type) && PRIM.includes(B.type) && d.edges.some(e => e.a === a && PRIM.includes(byId(e.b)?.type))) return t_(`${TYPES[A.type].name} chỉ nối một CSDL chính (RDS, Aurora, DynamoDB hoặc RDS Proxy).`, `${TYPES[A.type].name} connects to one primary database only (RDS, Aurora, DynamoDB or RDS Proxy).`);
  return null;
}
const provFb = (a, d = D()) => { const p = d.edges.filter(e => e.a === a && byId(e.b)?.type === 'prov'); return p.length === 1 && !p[0].fb; };
// đường thứ hai từ Route 53 mặc định là dự phòng (failover); đổi thành Chính để chạy active-active
const dnsFb = (a, d = D()) => { const p = d.edges.filter(e => e.a === a); return byId(a)?.type === 'dns' && p.length === 1 && !p[0].fb; };
export const hasRole = (e) => byId(e.b)?.type === 'prov' || byId(e.a)?.type === 'dns';
export function link(a, b){
  const err = whyNot(a, b); if (err) return toast(err);
  pushHist();
  const d = D();
  d.edges.push({a, b, fb: (byId(b).type === 'prov' && provFb(a)) || dnsFb(a)});
  G.sel = {edge: d.edges.length - 1}; edited();
}
export function setProp(k, v){
  const sel = G.sel; if (!sel) return;
  pushHist();
  if (sel.edge != null) {
    const e = D().edges[sel.edge], fb = v === 'fb';
    if (byId(e.a)?.type === 'dns') { e.fb = fb; if (fb) D().edges.forEach(x => { if (x !== e && x.a === e.a) x.fb = false; }); }
    else D().edges.forEach(x => { if (x.a === e.a && byId(x.b)?.type === 'prov') x.fb = x === e ? fb : !fb; });
  } else {
    const n = byId(sel.node);
    if (['count', 'min', 'max', 'conc', 'pc', 'mem', 'units'].includes(k)) v = +v;
    if (k === 'standby' || k === 'asg' || k === 'cache') v = v === 'on';
    n.s[k] = v;
    if (k === 'asg' && !v && n.s.zone === 'AB') n.s.zone = 'A';
    if (k === 'asg' && v) { n.s.min ||= n.s.count || 1; n.s.max ||= Math.max(4, n.s.min); }
    if (k === 'min' && v > (n.s.max || 4)) n.s.max = v;
    if (k === 'max' && v < (n.s.min || 1)) n.s.min = v;
  }
  edited();
}
export function startMove(){ pushHist(); }
export function endMove(moved){ if (!moved) hist.pop(); else commit(); hs(); }
export function undo(){
  if (running()) return;
  if (!hist.length) return toast(t_('Không còn gì để hoàn tác.', 'Nothing left to undo.'));
  fut.push(JSON.stringify(D())); replace(JSON.parse(hist.pop())); hs(); G.sel = null; edited();
}
export function redo(){
  if (running()) return;
  if (!fut.length) return toast(t_('Không còn gì để làm lại.', 'Nothing left to redo.'));
  hist.push(JSON.stringify(D())); replace(JSON.parse(fut.pop())); hs(); G.sel = null; edited();
}
export function clearAll(){
  if (running()) return;
  const st = L.value.start;
  pushHist(); replace(st ? startLaidOut(L.value) : blank()); G.sel = null; edited(); fit();
  toast(st ? t_('Đã đưa về thiết kế ban đầu của màn. Bấm Hoàn tác nếu lỡ tay.', 'Back to the starting design of this level. Press Undo if that was a mistake.') : t_('Đã xoá. Bấm Hoàn tác nếu lỡ tay.', 'Cleared. Press Undo if that was a mistake.'));
}

// ---------- sắp xếp theo tầng ----------
// Tầng của khối = đường dài nhất từ Người dùng; tầng xếp từ trên xuống dưới. Khối chưa nối được xếp theo tầng thường gặp của loại đó.
const TYPICAL = {client: 0, dns: 1, cdn: 1, waf: 1.5, lb: 2, apigw: 2, app: 3, ecs: 3, lambda: 3, cache: 4, proxy: 4, sns: 4, queue: 4, worker: 5, stream: 5, replica: 5, db: 5, aurora: 5, ddb: 5, prov: 6};
export function layout(d){
  const depth = {};
  const root = d.nodes.find(n => n.type === 'client');
  if (root) depth[root.id] = 0;
  for (let k = 0; k < d.nodes.length; k++) {
    let ch = false;
    for (const e of d.edges) if (depth[e.a] != null && (depth[e.b] ?? -1) < depth[e.a] + 1) { depth[e.b] = depth[e.a] + 1; ch = true; }
    if (!ch) break;
  }
  // khối chưa nối: theo loại, nhưng không đứng trước khối nối tới nó
  const lone = d.nodes.filter(n => depth[n.id] == null);
  for (const n of lone) {
    const same = d.nodes.filter(m => m.type === n.type && depth[m.id] != null && !lone.includes(m));
    depth[n.id] = same.length ? Math.max(...same.map(m => depth[m.id])) : TYPICAL[n.type] + 0.5;
  }
  const keys = [...new Set(Object.values(depth))].sort((a, b) => a - b);
  const cols = keys.map(k => d.nodes.filter(n => depth[n.id] === k));
  const pos = {};
  // mỗi tầng là một hàng, xếp từ trên xuống; trong hàng, khối đứng dưới cha của nó
  const GX = NW + 40, GY = NH + 90, CX = 330 + NW / 2;
  cols.forEach((row, ri) => {
    const parentsX = n => d.edges.filter(e => e.b === n.id && pos[e.a]).map(e => pos[e.a].x);
    const key = n => { const xs = parentsX(n); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 1e6 + n.x; };
    row.sort((a, b) => key(a) - key(b) || a.x - b.x);
    const total = row.length * NW + (row.length - 1) * (GX - NW);
    row.forEach((n, i) => { pos[n.id] = {x: Math.round((CX - total / 2 + i * GX) / 10) * 10, y: 40 + ri * GY}; });
  });
  return pos;
}
export function arrange(){
  if (running()) return;
  const d = D();
  if (d.nodes.length < 2) return toast(t_('Bảng còn trống, chưa có gì để sắp xếp.', 'The board is empty, nothing to arrange.'));
  const to = layout(d);
  if (d.nodes.every(n => n.x === to[n.id].x && n.y === to[n.id].y)) { fit(); return toast(t_('Các khối đã thẳng hàng theo tầng.', 'The blocks are already lined up in tiers.')); }
  pushHist();
  const from = Object.fromEntries(d.nodes.map(n => [n.id, {x: n.x, y: n.y}]));
  const done = () => { d.nodes.forEach(n => Object.assign(n, to[n.id])); commit(); fit(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  const t0 = performance.now(), dur = 320;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
    d.nodes.forEach(n => { const a = from[n.id], b = to[n.id]; if (a && b) { n.x = a.x + (b.x - a.x) * e; n.y = a.y + (b.y - a.y) * e; } });
    k < 1 ? requestAnimationFrame(step) : done();
  };
  requestAnimationFrame(step);
}

// ---------- chạy mô phỏng ----------
export function run(){
  const d = D();
  const errs = TV.validate(L.value, d);
  if (errs.length) return toast(errs[0]);
  if (d.nodes.length < 2) return toast(t_('Bảng còn trống. Thêm khối và nối từ Người dùng.', 'The board is empty. Add blocks and connect them from Users.'));
  clearResult(); G.sel = null; G.menu = null;
  const out = TV.simulate(L.value, JSON.parse(JSON.stringify(d)));
  G.play = {series: out.series, res: out.res, i: 0, done: false};
  const step = () => {
    const p = G.play; if (!p) return;
    G.tick = p.series[p.i]; p.i++;
    if (p.i >= p.series.length) finish();
  };
  timer = setInterval(step, 1000 / G.speed);
  step();
}
export function skip(){
  const p = G.play; if (!p || p.done) return;
  p.i = p.series.length; G.tick = p.series[p.i - 1]; finish();
}
function finish(){
  clearInterval(timer);
  const p = G.play; p.done = true;
  const r = p.res, id = L.value.id;
  if (r.stars > (S.stars[id] || 0)) S.stars[id] = r.stars;
  if (!r.pass) S.tries[id] = (S.tries[id] || 0) + 1;
  save();
  setOpen('res', true);
  if (!r.pass && !P.open.brief && !narrow.value) setOpen('brief', true);
}

// ---------- gợi ý và đáp án ----------
export const TRIES_FOR_ANSWER = 3;
export const hintsOpen = () => Math.min(S.hints[L.value.id] || 0, L.value.hints.length);
export const answerReady = () => !!S.stars[L.value.id] || (S.tries[L.value.id] || 0) >= TRIES_FOR_ANSWER;
export function moreHint(){
  const id = L.value.id;
  if (hintsOpen() < L.value.hints.length) { S.hints[id] = hintsOpen() + 1; save(); }
  if (!P.open.brief) setOpen('brief', true);
}
export function startLaidOut(l){
  const d = TV.answerDesign(l, l.start), pos = layout(d);
  d.nodes.forEach(n => Object.assign(n, pos[n.id]));
  return d;
}
export function answerLaidOut(){
  const d = TV.answerDesign(L.value), pos = layout(d);
  d.nodes.forEach(n => Object.assign(n, pos[n.id]));
  return d;
}
export function useAnswer(){
  if (running()) return;
  pushHist(); replace(answerLaidOut()); G.sel = null; edited();
  setOpen('ans', false);
  requestAnimationFrame(fit);
  toast(t_('Đã dựng đáp án lên bảng. Bấm Chạy thử để xem, hoặc Hoàn tác để về thiết kế của bạn.', 'The answer is on the board. Press Run to watch it, or Undo to go back to your design.'));
}

// ---------- hướng dẫn nối dây: những dây còn thiếu trong thiết kế hiện tại ----------
const nm = n => TYPES[n.type].name + (n.type === 'app' && D().nodes.filter(x => x.type === 'app').length > 1 ? ` (${ZONES[n.s.zone || 'A']})` : '');
const or = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + t_(' hoặc ', ' or ') + a[a.length - 1];
export function wiringTodo(){
  const d = D(), lv = L.value, tr = lv.traffic, out = [];
  const outs = n => d.edges.filter(e => e.a === n.id).map(e => byId(e.b)).filter(Boolean);
  const ins = n => d.edges.filter(e => e.b === n.id);
  const onBoard = types => d.nodes.filter(n => types.includes(n.type));
  const step = (from, p, to, why) => out.push({from, p, to, why});
  const need = (from, p, types, why) => {
    types = types.filter(x => lv.palette.includes(x));   // chỉ gợi ý dịch vụ có trong màn
    if (!types.length) return;
    const t = onBoard(types);
    if (t.length) step(nm(from), p, or([...new Set(t.map(nm))]), why);
    else out.push({add: or(types.map(x => TYPES[x].name)), from: nm(from), p, why});
  };
  const cl = d.nodes.find(n => n.type === 'client');
  const co = outs(cl);
  const FRONT = ['lb', 'apigw', 'app', 'dns', 'waf'];
  if (!co.length) need(cl, onBoard(['cdn']).length && !onBoard(FRONT).length ? 'file' : 'http', onBoard(['cdn']).length && !onBoard(FRONT).length ? ['cdn'] : FRONT, t_('mọi yêu cầu bắt đầu từ Người dùng', 'every request starts from Users'));
  else if (tr.static && onBoard(['cdn']).length && !co.some(n => n.type === 'cdn')) step(TYPES.client.name, 'file', 'CloudFront', t_('để CloudFront trả ảnh thay cho EC2', 'so CloudFront serves images instead of EC2'));
  for (const n of d.nodes) {
    if (n.type === 'client') continue;
    if (!ins(n).length) {
      const src = d.nodes.filter(m => m !== n && portFor(m.type, n.type));
      const p = src.length ? portFor(src[0].type, n.type).p : null;
      if (src.length) step(or([...new Set(src.map(nm))]), p, nm(n), t_(`${TYPES[n.type].name} chưa có dây vào`, `${TYPES[n.type].name} has no incoming wire`));
      continue;
    }
    const o = outs(n), has = t => o.some(x => t.includes(x.type));
    const isC = COMPUTE.includes(n.type), stores = onBoard(STORE).length ? [...new Set(onBoard(STORE).map(x => x.type))] : ['db', 'ddb'];
    if (n.type === 'lb' && !has(COMPUTE)) need(n, 'http', onBoard(['lambda']).length && !onBoard(['app']).length ? ['lambda'] : ['app'], t_('ALB chưa chia cho EC2 nào', 'the ALB does not send to any EC2 yet'));
    if (n.type === 'apigw' && !has(['lambda'])) need(n, 'http', ['lambda'], t_('API Gateway cần Lambda để chạy code', 'API Gateway needs Lambda to run code'));
    if (n.type === 'cdn' && !has(FRONT) && !co.some(x => x.type !== 'cdn') && (tr.read || tr.write || tr.job)) need(n, 'miss', FRONT, t_('yêu cầu không phải ảnh cần về origin', 'non-image requests must go to the origin'));
    if (isC && (tr.read || tr.write) && !has([...STORE, 'cache', 'replica'])) {
      if (onBoard(STORE).length || !onBoard(['cache']).length) need(n, 'data', stores, t_('đọc và ghi cần nơi lưu dữ liệu', 'reads and writes need a place to store data'));
      else need(n, 'kv', ['cache'], t_('đọc và ghi cần nơi lưu dữ liệu', 'reads and writes need a place to store data'));
    }
    if (isC && tr.write && has(['cache', 'replica']) && !has(STORE) && !onBoard(['cache']).some(c => outs(c).some(x => STORE.includes(x.type))))
      need(n, 'data', stores, t_('lượt ghi phải tới được CSDL chính', 'writes must reach the primary database'));
    if (isC && tr.job && !has(['queue', 'prov'])) need(n, onBoard(['queue']).length ? 'job' : 'mail', onBoard(['queue']).length ? ['queue'] : ['queue', 'prov'], t_('email cần đường gửi đi', 'emails need a way out'));
    if (n.type === 'cache' && !has([...STORE, 'replica'])) need(n, 'miss', [...stores, 'replica'], t_('lượt đọc trượt và lượt ghi cần đi tiếp', 'read misses and writes must go further'));
    if (n.type === 'queue' && !has(['worker', 'lambda'])) need(n, 'job', ['worker', 'lambda'], t_('cần EC2 Worker hoặc Lambda lấy việc ra làm', 'an EC2 Worker or Lambda must take the jobs'));
    if ((n.type === 'waf' || n.type === 'dns') && !o.length) need(n, 'http', n.type === 'waf' ? ['lb', 'apigw'] : ['lb', 'apigw', 'waf'], t_('yêu cầu cần đi tiếp tới ứng dụng', 'requests must go on to the application'));
    if (n.type === 'sns' && !has(['queue'])) need(n, 'job', ['queue'], t_('SNS cần hàng đợi SQS đăng ký nhận tin', 'SNS needs SQS queues subscribed to it'));
    if (n.type === 'proxy' && !has(['db', 'aurora'])) need(n, 'data', ['db', 'aurora'], t_('RDS Proxy cần CSDL phía sau', 'RDS Proxy needs a database behind it'));
    if (n.type === 'lambda' && ins(n).some(e => byId(e.a)?.type === 'queue') && !has(['prov'])) need(n, 'mail', ['prov'], t_('Lambda đọc SQS cần SES để gửi email', 'a Lambda reading SQS needs SES to send email'));
    if (n.type === 'worker' && !has(['prov'])) need(n, 'mail', ['prov'], t_('worker cần SES để gửi email', 'workers need SES to send email'));
  }
  const seen = new Set();
  return out.filter(x => { const k = [x.add, x.from, x.p, x.to].join('|'); return !seen.has(k) && seen.add(k); });
}
