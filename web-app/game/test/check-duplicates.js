// Kiểm trùng giữa các màn:
//  1. đáp án trùng chữ ký (cùng số lượng mỗi loại khối, cỡ, min–max, cài đặt) → lỗi
//  2. hai màn cùng chủ đề `learn` → lỗi
//  3. hai màn cùng ngày học chính trong cùng khoá → cảnh báo (thường là dạy lại một kiến thức)
// node web-app/game/test/check-duplicates.js [--list]   (--list in chữ ký của mọi màn)
const signature = require('./signature.js');
const L = require('../levels.js');

const group = f => { const m = {}; for (const l of L) (m[f(l)] ||= []).push(l.id); return Object.entries(m).filter(([, v]) => v.length > 1); };
const sameAnswer = group(l => signature(l.answer));
const sameLearn = group(l => l.learn.trim().toLowerCase());
const sameDay = group(l => l.course + ' day ' + l.day);

if (process.argv.includes('--list')) for (const l of L) console.log(l.course.padEnd(4), l.id.padEnd(26), l.learn.padEnd(32), signature(l.answer));
console.log(`${L.length} levels, ${L.length - sameAnswer.reduce((a, [, v]) => a + v.length - 1, 0)} distinct answers`);
for (const [k, v] of sameAnswer) console.log(`✗ same answer (${k}): ${v.join(', ')}`);
for (const [k, v] of sameLearn) console.log(`✗ same topic "${k}": ${v.join(', ')}`);
for (const [k, v] of sameDay) console.log(`! same main lesson (${k}): ${v.join(', ')}`);
const bad = sameAnswer.length + sameLearn.length;
console.log(bad ? `\n${bad} duplicate group(s)` : '\nno duplicates');
process.exit(bad ? 1 : 0);
