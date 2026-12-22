// Kiểm mọi màn: đáp án hợp lệ, qua màn đạt 3 sao; bẫy (trap) phải trượt hoặc ít sao hơn; thiết kế có sẵn (start) phải trượt.
const TV = require('../sim.js');
TV.addLevels(require('../levels.js'));
const fmt = r => `${r.pass ? 'PASS' : 'FAIL'} ${r.stars}★ $${r.cost} ` + r.rules.map(x => `${x.m}${x.k ? ':' + x.k : ''}=${(+x.actual).toFixed(1)}${x.met ? '' : '✗'}`).join(' ') + (r.inst ? ' inst=' + JSON.stringify(r.inst) : '') + (r.lost.length ? ' lost:' + r.lost.map(x => `${x.id}:${x.why}:${Math.round(x.v)}`).join(',') : '');
let bad = 0;
const only = process.argv[2];
for (const l of TV.LEVELS) {
  if (only && !l.id.includes(only)) continue;
  const run = spec => { const d = TV.answerDesign(l, spec); const v = TV.validate(l, d); return v.length ? {err: v} : TV.simulate(l, d).res; };
  const a = run();
  let line = `${l.id.padEnd(26)} budget ${l.budget}  ` + (a.err ? 'INVALID ' + a.err : fmt(a));
  if (a.err || !a.pass || a.stars < 3) bad++, line = '✗ ' + line; else line = '  ' + line;
  if (l.trap) { const b = run(l.trap.d); const ok = !b.err && (l.trap.expect === 'fail' ? !b.pass : b.pass ? b.stars < 3 : true);
    line += `\n     trap(${l.trap.expect}) ` + (b.err ? 'INVALID ' + b.err : fmt(b)) + (ok ? '' : '  <-- trap not working'); if (!ok) bad++; }
  if (l.start) { const b = run(l.start); const ok = !b.err && !b.pass; line += `\n     start ` + (b.err ? 'INVALID ' + b.err : fmt(b)) + (ok ? '' : '  <-- start already passes'); if (!ok) bad++; }
  for (const k of ['id','name','lesson','exam','learn','day','story']) if (!l[k]) { bad++; line += `\n     missing ${k}`; }
  console.log(line);
}
console.log(bad ? `\n${bad} problem(s)` : '\nall levels ok'); process.exit(bad ? 1 : 0);
