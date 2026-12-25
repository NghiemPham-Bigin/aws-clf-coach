// Tìm thiết kế rẻ hơn đáp án: bắt đầu từ đáp án và bẫy, thử đổi cỡ, số lượng, min/max, cách mua, cài đặt, bỏ hoặc thêm từng khối (--depth2: hai bước liền).
// node web-app/game/test/find-cheaper.js [id,id|course] [--depth2] [--file draft.js]   → mỗi màn: OK hoặc CHEAPER kèm thiết kế
const ROOT = require('path').resolve(__dirname, '..') + '/';
const path = require('path');
const TV = require(ROOT + 'sim.js');
const argv = process.argv.slice(2);
const fi = argv.indexOf('--file');
if (fi >= 0) { const dr = require(path.resolve(argv[fi + 1])); const arr = Array.isArray(dr) ? dr : [dr]; TV.addLevels(arr.map(x => ({ t: 120, hit: 0.85, events: [], hints: [], why: [], course: 'saa', ch: 'd', topic: '', ...x }))); argv.splice(fi, 2); }
else TV.addLevels(require(ROOT + 'levels.js'));
const only = (argv.find(a => !a.startsWith('--')) || '').split(',').filter(Boolean);
const deep = argv.includes('--depth2');
const parse = a => { const [specs, edges] = a; return { nodes: specs.map(sp => { const [id, type, kv] = sp.split(':'); const s = {}; (kv || '').split(',').filter(Boolean).forEach(q => { const [k, v] = q.split('='); s[k] = v; }); return { id, type, s }; }), edges: edges.slice() }; };
const ser = d => [d.nodes.map(n => `${n.id}:${n.type}` + (Object.keys(n.s).length ? ':' + Object.entries(n.s).map(([k, v]) => k + '=' + v).join(',') : '')), d.edges];
const key = d => JSON.stringify(ser(d));
const memo = new Map();
const run = (l, d) => { const k = l.id + key(d); if (memo.has(k)) return memo.get(k); const spec = ser(d); const des = TV.answerDesign(l, spec); let r = null; if (!TV.validate(l, des).length) { const x = TV.simulate(l, des).res; r = { pass: x.pass, stars: x.stars, cost: x.cost, spec }; } memo.set(k, r); return r; };
const clone = d => JSON.parse(JSON.stringify(d));
const E = e => e.replace('!', '').split('>');
let uid = 0;
function unset(o, k) { const c = { ...o }; Reflect.deleteProperty(c, k); return c; }
function nbrs(l, d) {
  const out = []; const ok = TV.allowOf(l); const pal = l.palette || Object.keys(TV.TYPES);
  const mod = (n, f, lab) => { const x = clone(d); const m = x.nodes.find(q => q.id === n.id); f(m); out.push([lab, x]); return x; };
  const set = (n, k, v) => mod(n, m => { if (v == null) m.s = unset(m.s, k); else m.s[k] = String(v); }, `${n.id}.${k}=${v}`);
  for (const n of d.nodes) {
    const s = n.s;
    const T = TV.TIERS[n.type];
    if (T) for (const t of Object.keys(T)) { if ((s.tier || 'S') === t) continue; if (l.tiers && l.tiers[n.type] && !l.tiers[n.type].includes(t)) continue; set(n, 'tier', t); }
    if (['app', 'worker', 'replica', 'stream'].includes(n.type) && !(n.type === 'app' && s.asg)) { const c = +(s.count || 1); const mx = TV.TYPES[n.type].max || 3; for (const v of [c - 2, c - 1, c + 1]) if (v >= 1 && v <= mx) set(n, 'count', v); }
    if (['app', 'worker', 'ecs'].includes(n.type)) for (const b of ok.buy) if ((s.buy || 'od') !== b) set(n, 'buy', b);
    if (n.type === 'app') {
      if (s.asg) {
        const mn = +(s.min || 1), mx = +(s.max || 4);
        for (const v of [mn - 1, mn + 1]) if (v >= 1 && v <= mx) set(n, 'min', v);
        for (const v of [mx - 1, mx + 1, mx + 2]) if (v >= mn && v <= 10) set(n, 'max', v);
        for (const z of ['A', 'B', 'AB']) if ((s.zone || 'A') !== z) set(n, 'zone', z);
        mod(n, m => { m.s = unset(unset(unset(m.s, 'asg'), 'min'), 'max'); m.s.count = String(Math.min(3, mn)); if (m.s.zone === 'AB') m.s.zone = 'A'; }, n.id + '->fixed');
      } else {
        for (const z of ['A', 'B']) if ((s.zone || 'A') !== z) set(n, 'zone', z);
        mod(n, m => { const c = +(m.s.count || 1); m.s = unset(m.s, 'count'); m.s.asg = 'true'; m.s.min = String(c); m.s.max = String(c + 3); }, n.id + '->asg');
        mod(n, m => { const c = +(m.s.count || 1); m.s = unset(m.s, 'count'); m.s.asg = 'true'; m.s.min = String(c); m.s.max = String(c + 3); m.s.zone = 'AB'; }, n.id + '->asgAB');
      }
    }
    if (n.type === 'ecs') { const mn = +(s.min || 1), mx = +(s.max || 4); for (const v of [mn - 1, mn + 1]) if (v >= 1 && v <= mx) set(n, 'min', v); for (const v of [mx - 1, mx + 1, mx + 2]) if (v >= mn) set(n, 'max', v); }
    if (n.type === 'db') set(n, 'standby', s.standby ? null : 'true');
    if (n.type === 'lambda') { for (const c of TV.CONC) if (+(s.conc || 1000) !== c) set(n, 'conc', c); for (const p of TV.PC) if (+(s.pc || 0) !== p) set(n, 'pc', p || null); for (const m of Object.keys(TV.MEM)) if (+(s.mem || 1024) !== +m) set(n, 'mem', m); }
    if (n.type === 'ddb') { if (s.mode === 'prov') { set(n, 'mode', null); for (const u of TV.DDB_PROV) if (+s.units !== u) set(n, 'units', u); } else for (const u of TV.DDB_PROV) mod(n, m => { m.s.mode = 'prov'; m.s.units = String(u); }, n.id + '.prov' + u); }
    if (n.type === 'apigw' && ok.apigwCache) set(n, 'cache', s.cache ? null : 'true');
    if (n.type === 'prov') for (const f of TV.FLAVORS) if ((s.flavor || 'us-east-1') !== f) set(n, 'flavor', f);
    if (n.type !== 'client') {
      const ins = d.edges.filter(e => E(e)[1] === n.id).map(e => E(e)[0]); const outs = d.edges.filter(e => E(e)[0] === n.id).map(e => E(e)[1]);
      const x = clone(d); x.nodes = x.nodes.filter(m => m.id !== n.id); x.edges = x.edges.filter(e => !E(e).includes(n.id));
      for (const a of ins) for (const b of outs) { const e = a + '>' + b; if (!x.edges.includes(e) && !x.edges.includes(e + '!')) x.edges.push(e); }
      out.push(['drop-' + n.id, x]);
    }
    if (['db', 'aurora', 'ddb'].includes(n.type)) for (const t of ['db', 'aurora', 'ddb']) if (t !== n.type && pal.includes(t)) mod(n, m => { m.type = t; m.s = t === 'db' ? { tier: 'M' } : {}; }, n.id + '->' + t);
    if (['app', 'lambda', 'ecs'].includes(n.type) && pal.includes('cache') && !d.edges.some(e => E(e)[0] === n.id && d.nodes.find(q => q.id === E(e)[1]).type === 'cache')) {
      const st = d.edges.map(E).filter(([a, b]) => a === n.id && ['db', 'ddb', 'aurora'].includes(d.nodes.find(q => q.id === b).type));
      if (st.length) { const x = clone(d); let h = x.nodes.find(q => q.type === 'cache'); if (!h) { h = { id: 'h' + (uid++), type: 'cache', s: {} }; x.nodes.push(h); x.edges.push(h.id + '>' + st[0][1]); } x.edges = x.edges.filter(e => !(E(e)[0] === n.id && E(e)[1] === st[0][1])); x.edges.push(n.id + '>' + h.id); out.push([n.id + '+cache', x]); }
    }
  }
  return out;
}
function search(l, startSpec) {
  const base = parse(startSpec); const ref = run(l, base);
  let cur = base, curC = ref && ref.pass ? ref.cost : 1e9, path = [];
  for (let it = 0; it < 10; it++) {
    let b = null;
    for (const [lab, v] of nbrs(l, cur)) { const r = run(l, v); if (r && r.pass && r.cost < curC && (!b || r.cost < b.c)) b = { lab, v, c: r.cost }; }
    if (!b) break; cur = b.v; curC = b.c; path.push(b.lab + '→$' + b.c);
  }
  let res = { c: curC, path, d: cur };
  if (deep) for (const [l1, v1] of nbrs(l, base)) for (const [l2, v2] of nbrs(l, v1)) { const r = run(l, v2); if (r && r.pass && r.cost < res.c) res = { c: r.cost, path: [l1, l2 + '→$' + r.cost], d: v2 }; }
  return { ref, res };
}
let found = 0;
for (const l of TV.LEVELS) {
  if (only.length && !only.includes(l.id) && !only.includes(l.course)) continue;
  const a = search(l, l.answer); const refc = a.ref ? a.ref.cost : '?';
  let line = `${l.id}\tref $${refc}${a.ref && a.ref.pass && a.ref.stars === 3 ? '' : ' (ref not 3★!)'}`;
  const res = [['ans', a.res]];
  for (const [w, sp] of [['trap', l.trap && l.trap.d], ['start', l.start]]) if (sp) { const b = search(l, sp); if (b.res.c < 1e9) res.push([w, b.res]); }
  const cheaper = res.filter(([, r]) => r.c < refc);
  if (cheaper.length) found++;
  if (!cheaper.length) line += '\tOK';
  else line += '\tCHEAPER ' + cheaper.map(([w, r]) => `[${w}] $${r.c}: ${r.path.join(' ; ')}\n      ${JSON.stringify(ser(r.d))}`).join('\n    ');
  console.log(line);
}
console.log(found ? `\n${found} level(s) have a cheaper design than the reference` : '\nno cheaper design found');
process.exit(found ? 1 : 0);
