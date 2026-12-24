// Chạy thử một thiết kế trên một màn, không cần trình duyệt.
//   node web-app/game/test/probe.js <level-id>                      → đáp án của màn
//   node web-app/game/test/probe.js <level-id> trap|start           → bẫy hoặc thiết kế ban đầu
//   node web-app/game/test/probe.js <level-id> '<json [nodes, edges]>'
//   node web-app/game/test/probe.js --file draft.js '<json>'        → màn nháp (module.exports = một màn)
// Thiết kế dùng cú pháp của levels.js: [['a:app:tier=M,count=2', 'd:db'], ['c>a', 'a>d']], 'x>y!' là đường dự phòng.
// In: hợp lệ hay không, qua màn, sao, chi phí, từng luật, hoá đơn từng khối và chỗ mất yêu cầu.
const path = require('path');
const TV = require('../sim.js');
const args = process.argv.slice(2);
let level;
if (args[0] === '--file') {
  const draft = require(path.resolve(args[1]));
  TV.addLevels([{ t: 120, hit: 0.85, events: [], hints: [], why: [], course: 'saa', ch: 'draft', topic: '', ...draft }]);
  level = TV.LEVELS.find(l => l.id === draft.id); args.splice(0, 2, draft.id);
} else {
  TV.addLevels(require('../levels.js'));
  level = TV.LEVELS.find(l => l.id === args[0]);
}
if (!level) { console.error('no level ' + args[0]); process.exit(2); }
const which = args[1];
const spec = !which ? undefined : which === 'trap' ? level.trap && level.trap.d : which === 'start' ? level.start : JSON.parse(which);
const d = TV.answerDesign(level, spec);
const errs = TV.validate(level, d);
if (errs.length) { console.log('INVALID: ' + errs.join(' | ')); process.exit(1); }
const r = TV.simulate(level, d).res;
console.log(`${level.id}: ${r.pass ? 'PASS' : 'FAIL'} ${r.stars}★  cost $${r.cost}  budget ${level.budget ? level.budget.join('/') : '-'}`);
for (const x of r.rules) console.log(`  ${x.met ? '✓' : '✗'} ${TV.ruleText(x)}: ${(+x.actual).toFixed(1)}`);
console.log('  bill: ' + Object.entries(r.bill || {}).filter(([, v]) => v).map(([k, v]) => `${k} $${v}`).join(', '));
if (r.inst) console.log('  avg instances: ' + JSON.stringify(r.inst));
if (r.lost.length) console.log('  lost: ' + r.lost.map(x => `${x.id} (${x.why}) ${Math.round(x.v)}`).join('; '));
