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
// Bản tiếng Anh: đủ trường, số gợi ý và lý do khớp bản tiếng Việt
const EN = require('../levels-en.js');
for (const l of TV.LEVELS) {
  const t = EN.T[l.id]; if (!t) { bad++; console.log('✗ no English text for ' + l.id); continue; }
  for (const k of ['name','learn','story','lesson','exam']) if (!t[k]) { bad++; console.log(`✗ ${l.id}: English ${k} missing`); }
  for (const k of ['hints','why']) if ((t[k] || []).length !== l[k].length) { bad++; console.log(`✗ ${l.id}: English ${k} has ${(t[k]||[]).length}, Vietnamese ${l[k].length}`); }
  if (!EN.CH[l.ch]) { bad++; console.log(`✗ chapter "${l.ch}" has no English name`); }
}
// Bài cần học: ngày đầu là ngày học của màn, mọi ngày có trong giáo trình của khoá
const SYL = {clf: 'syllabus.json', saa: 'syllabus-saa.json', dva: 'syllabus-dva.json', soa: 'syllabus-soa.json', sap: 'syllabus-sap.json'};
for (const l of TV.LEVELS) {
  const syl = require('../../' + SYL[l.course]);
  if (!l.study || !l.study.length || l.study[0].day !== l.day) { bad++; console.log(`✗ ${l.id}: study list must start with day ${l.day}`); continue; }
  for (const x of l.study) if (!syl[x.day - 1]) { bad++; console.log(`✗ ${l.id}: ${l.course} day ${x.day} is not in the syllabus`); }
}
console.log(bad ? `\n${bad} problem(s)` : '\nall levels ok'); process.exit(bad ? 1 : 0);
