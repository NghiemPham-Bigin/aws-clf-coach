// Kiểm trùng giữa các màn trong cùng một chứng chỉ (khoá):
//  1. hai màn có cùng loại khối và số khối trong đáp án (ví dụ API Gateway×1 + Lambda×1 + DynamoDB×1) → lỗi
//  2. hai màn cùng chủ đề `learn` → lỗi
//  3. hai màn có cùng chữ ký đầy đủ (kèm cỡ, số instance, min–max, cài đặt) ở hai khoá khác nhau → cảnh báo
//  4. hai màn cùng ngày học chính trong một khoá → cảnh báo (thường là dạy lại một kiến thức)
// node web-app/game/test/check-duplicates.js [--list] [--course clf]   (--list in chữ ký của từng màn)
const signature = require('./signature.js');
const L = require('../levels.js');

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('--course');
const blocks = l => { const c = {}; for (const sp of l.answer[0]) { const t = sp.split(':')[1]; if (t !== 'client') c[t] = (c[t] || 0) + 1; } return Object.keys(c).sort().map(t => `${t}×${c[t]}`).join(' + '); };
const group = (list, f) => { const m = {}; for (const l of list) (m[f(l)] ||= []).push(l.id); return Object.entries(m).filter(([, v]) => v.length > 1); };

const courses = [...new Set(L.map(l => l.course))].filter(c => !only || c === only);
let bad = 0;
for (const c of courses) {
  const list = L.filter(l => l.course === c);
  if (process.argv.includes('--list')) for (const l of list) console.log(c.padEnd(4), l.id.padEnd(28), blocks(l).padEnd(70), signature(l.answer));
  const sameBlocks = group(list, blocks), sameLearn = group(list, l => l.learn.trim().toLowerCase()), sameDay = group(list, l => 'day ' + l.day);
  console.log(`${c}: ${list.length} levels, ${new Set(list.map(blocks)).size} distinct block sets`);
  for (const [k, v] of sameBlocks) console.log(`  ✗ same blocks (${k}): ${v.join(', ')}`);
  for (const [k, v] of sameLearn) console.log(`  ✗ same topic "${k}": ${v.join(', ')}`);
  for (const [k, v] of sameDay) console.log(`  ! same main lesson (${k}): ${v.join(', ')}`);
  bad += sameBlocks.length + sameLearn.length;
}
if (!only) for (const [k, v] of group(L, l => signature(l.answer)).filter(([, v]) => new Set(v.map(id => L.find(l => l.id === id).course)).size > 1))
  console.log(`! same full answer in two courses (${k}): ${v.join(', ')}`);
console.log(bad ? `\n${bad} duplicate group(s)` : '\nno duplicates');
process.exit(bad ? 1 : 0);
