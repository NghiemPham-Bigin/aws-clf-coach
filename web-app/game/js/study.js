// Bài cần học trước cho mỗi màn: tên bài lấy từ giáo trình của app AWS Coach, đã học hay chưa lấy từ tiến độ của app
// (localStorage <khoá>-prog). Bài dùng chung giữa các khoá (cùng topic và part) chỉ cần học ở một khoá.
import { reactive } from 'vue';
import { TYPES, COURSES, LANG, tr } from './store.js';

const ALL = ['clf', 'saa', 'dva', 'soa', 'sap', 'dop', 'scs', 'aif', 'mla', 'dea', 'ans'];
const file = c => c === 'clf' ? '../syllabus.json' : `../syllabus-${c}.json`;
const SY = reactive({});      // khoá -> danh sách ngày trong giáo trình
const asked = {};
function load(c) {
  if (asked[c]) return; asked[c] = true;
  fetch(file(c)).then(r => r.ok ? r.json() : null).then(d => { if (Array.isArray(d)) SY[c] = d; }).catch(() => {});
}
function prog() {
  const out = {};
  for (const c of ALL) { try { const p = JSON.parse(localStorage.getItem(c + '-prog') || 'null'); if (p && p.done && Object.keys(p.done).length) out[c] = p.done; } catch (e) {} }
  return out;
}

const TAG = {
  main: ['Bài chính của màn', 'Main lesson for this level'],
  asg: ['Auto Scaling', 'Auto Scaling'], zone: ['Nhiều AZ', 'Multiple AZs'], buy: ['Cách mua EC2', 'EC2 purchase options'],
  tier: ['Chọn instance type', 'Picking an instance type'], standby: ['RDS Multi-AZ', 'RDS Multi-AZ'],
  conc: ['Hạn mức concurrency', 'Concurrency limit'], pc: ['Provisioned concurrency', 'Provisioned concurrency'], mem: ['Bộ nhớ Lambda', 'Lambda memory'],
  mode: ['DynamoDB provisioned', 'DynamoDB provisioned'], policy: ['Cache policy', 'Cache policy'], cost: ['Hạn mức hoá đơn', 'Budget limit'],
  zoneDown: ['Sự cố: AZ gián đoạn', 'Incident: AZ down'], regionDown: ['Sự cố: mất cả Region', 'Incident: Region down'],
  provOut: ['Sự cố: SES gián đoạn', 'Incident: SES down'], spotReclaim: ['Sự cố: thu hồi Spot', 'Incident: Spot reclaimed'],
  dbDown: ['Sự cố: RDS hỏng', 'Incident: RDS fails'], cacheFlush: ['Sự cố: mất cache', 'Incident: cache lost'], bots: ['Sự cố: bot', 'Incident: bots'],
};
const tagName = k => TAG[k] ? tr(TAG[k][0], TAG[k][1]) : TYPES[k] ? TYPES[k].name : k;

// "Tên bài — part 1: concepts & guided lab" -> "Tên bài (phần 1)"
const shortTitle = t => String(t).replace(/\s+—\s+(?:part|phần)\s+(\d+):.*$/i, (_, n) => tr(` (phần ${n})`, ` (part ${n})`));

// Danh sách bài cho một màn. Gọi trong computed: tự cập nhật khi giáo trình tải xong.
export function studyOf(level) {
  if (!level || !level.study) return [];
  load(level.course);
  const done = prog();
  for (const c of Object.keys(done)) if (c !== level.course) load(c);
  const syl = SY[level.course];
  return level.study.map(({day, by}) => {
    const s = syl && syl[day - 1];
    let ok = !!(done[level.course] && done[level.course][day]), where = '';
    if (!ok && s && s.topic) for (const c of Object.keys(done)) {
      if (c === level.course || !SY[c]) continue;
      const o = SY[c].find(x => x.topic === s.topic && (x.part || 1) === (s.part || 1));
      if (o && done[c][o.day]) { ok = true; where = c; break; }
    }
    return {day, main: by.includes('main'), done: ok, where,
      title: s ? shortTitle(s.title[LANG] || s.title.en) : tr('Ngày ' + day, 'Day ' + day),
      href: COURSES[level.course].day(day), tags: by.filter(k => k !== 'main').map(tagName)};
  });
}

// Bản chữ cho Coach AI
export function studyText(level) {
  const code = COURSES[level.course].code;
  return studyOf(level).map(x => `- ${code} ngày ${x.day}: ${x.title}${x.main ? ' (bài chính của màn)' : x.tags.length ? ' (cho: ' + x.tags.join(', ') + ')' : ''}; ${x.done ? 'người chơi đã học' : 'người chơi chưa học'}`).join('\n');
}
