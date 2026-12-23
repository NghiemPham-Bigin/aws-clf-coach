// Trạng thái dùng chung: tiến độ, thiết kế từng màn, vị trí ô nổi, thông báo nhanh
import { reactive, ref, toRaw, watch } from 'vue';

export const TV = window.TV;
export const { TYPES, TIERS, BUY, ZONES, CONC, ASG, FLAVORS, ALLOWED, PORTS, portFor, ORDER, LEVELS, KNAME, COMPUTE, STORE } = TV;
export const NW = 196, NH = 64;   // đủ rộng cho dòng phụ dài nhất, như "2× m7g.large · 1a · Spot"
// Ngôn ngữ và theme dùng chung với app AWS Coach (localStorage clf-lang, clf-theme)
export const LANG = TV.LANG, tr = TV.tr;
export const setLang = l => { try { localStorage.setItem('clf-lang', l); } catch (e) {} location.reload(); };
export const theme = ref(document.documentElement.dataset.theme || 'light');
export const toggleTheme = () => { theme.value = theme.value === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = theme.value;
  try { localStorage.setItem('clf-theme', theme.value); } catch (e) {} };
export const LEARN = {};
for (const l of LEVELS) LEARN[l.id] = l.learn;
// Năm lộ trình: mỗi chứng chỉ một bộ màn. Ngày học liên quan mở trong app AWS Coach (../index.html)
export const COURSES = {
  clf: {code: 'CLF-C02', name: 'Cloud Practitioner', day: d => `../index.html#day-${d}`},
  saa: {code: 'SAA-C03', name: 'Solutions Architect – Associate', day: d => `../index.html#saa-day-${d}`},
  dva: {code: 'DVA-C02', name: 'Developer – Associate', day: d => `../index.html#dva-day-${d}`},
  soa: {code: 'SOA-C03', name: 'CloudOps Engineer – Associate', day: d => `../index.html#soa-day-${d}`},
  sap: {code: 'SAP-C02', name: 'Solutions Architect – Professional', day: d => `../index.html#sap-day-${d}`},
};
// Mô tả ngắn của từng lộ trình (trang chủ game)
export const COURSE_DESC = {
  clf: ['Nền tảng: EC2, ELB, Auto Scaling, giá EC2, Lambda, S3 + CloudFront, RDS, SQS, Region và AZ, Budgets và Service Quotas.', 'Foundations: EC2, ELB, Auto Scaling, EC2 pricing, Lambda, S3 + CloudFront, RDS, SQS, Regions and AZs, Budgets and Service Quotas.'],
  saa: ['Thiết kế bền bỉ, hiệu năng cao, co giãn thông minh, tối ưu chi phí và các đề thực chiến.', 'Resilient design, high performance, smart scaling, cost optimization and exam-style scenarios.'],
  dva: ['Góc nhìn lập trình viên: ALB hay API Gateway, throttling, cache-aside, xử lý bất đồng bộ, DynamoDB, SAM.', 'A developer view: ALB or API Gateway, throttling, cache-aside, asynchronous processing, DynamoDB, SAM.'],
  soa: ['Góc nhìn vận hành: vá lỗi theo AZ, sự kiện AWS Health, scheduled scaling, Compute Optimizer, CloudFront, game day.', 'An operations view: patching by AZ, AWS Health events, scheduled scaling, Compute Optimizer, CloudFront, game day.'],
  sap: ['Cải tiến hệ thống có sẵn: bỏ điểm hỏng duy nhất, tìm nút thắt, cắt chi phí, hiện đại hoá, active-active.', 'Improving existing systems: remove single points of failure, find bottlenecks, cut cost, modernize, go active-active.'],
};
export const levelsOf = c => LEVELS.filter(l => l.course === c);
export const numOf = l => levelsOf(l.course).indexOf(l) + 1;
export const nextOf = l => { const a = levelsOf(l.course); return a[a.indexOf(l) + 1] || null; };

const KEY = 'truvung-aws.v1';
export const blank = () => ({nodes:[{id:'c', type:'client', x:330, y:40, s:{}}], edges:[]});

function load(){
  let v = null;
  try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!v || !v.designs) v = {lv:0, designs:{}, stars:{}};
  return fix(v);
}
function fix(v){
  v.stars ||= {};
  v.tries ||= {};   // số lần chạy chưa qua của từng màn
  v.hints ||= {};   // số gợi ý đã mở của từng màn
  v.ui ||= {};
  v.ui.open ||= {brief:true, pal:true, lvls:false, help:false};
  v.ui.pos ||= {};
  if (!('coach' in v.ui)) v.ui.coach = true;            // dòng nhắc bước nối tiếp theo
  v.at ||= 0;       // thời điểm lưu gần nhất, để so bản trên máy với bản trên tài khoản
  if (!COURSES[v.course]) v.course = 'clf';   // lộ trình đang xem
  return v;
}
export const S = reactive(load());
export const plain = () => JSON.parse(JSON.stringify(toRaw(S)));
// Lưu: ghi ngay vào trình duyệt, rồi báo cho phần lưu lên tài khoản (cloud.js)
let pushers = [];
export const onSave = f => pushers.push(f);
export function save(){
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(toRaw(S))); } catch (e) {}
  pushers.forEach(f => f());
}
export function restore(data){ if (data && data.designs) Object.assign(S, fix(data)); }
export { fix };
// Trạng thái lưu: local (chỉ trình duyệt), loading, saving, saved, error
export const sync = ref('local');
window.claude?.hot?.snapshot?.(plain);

export const totalStars = () => LEVELS.reduce((a, l) => a + (S.stars[l.id] || 0), 0);
export const nextLevel = (c = S.course) => levelsOf(c).find(l => !S.stars[l.id]) || levelsOf(c)[0];
export const starsOf = c => levelsOf(c).reduce((a, l) => a + (S.stars[l.id] || 0), 0);
export const designOf = id => S.designs[id] ||= blank();
// Các loại thử thách riêng của một màn
export const twists = l => [l.start && tr('Sửa hệ thống có sẵn', 'Fix an existing system'), l.rules.some(r => r.m === 'cost') && tr('Hạn mức hoá đơn', 'Bill limit'), l.tiers && tr('Giới hạn instance type', 'Limited instance types'),
  l.events.some(e => e.e === 'spotReclaim') && tr('Spot bị thu hồi', 'Spot reclaimed'), l.events.some(e => e.e === 'zoneDown') && tr('Mất một AZ', 'AZ outage'),
  l.events.some(e => e.e === 'regionDown') && tr('Mất cả Region', 'Region outage'), l.events.some(e => e.e === 'bots') && tr('Bot tấn công', 'Bot attack')].filter(Boolean);

// Thông báo nhanh ở đáy màn hình
export const toastMsg = ref('');
let th = 0;
export function toast(m){ toastMsg.value = m; clearTimeout(th); th = setTimeout(() => toastMsg.value = '', 3200); }

// Đường đi hiện tại (#home, #levels, #guide, #play-<id>)
export const route = ref(location.hash.slice(1) || 'home');
addEventListener('hashchange', () => route.value = location.hash.slice(1) || 'home');

export const narrow = ref(matchMedia('(max-width:860px)').matches);
matchMedia('(max-width:860px)').addEventListener('change', e => narrow.value = e.matches);

export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Vị trí cổng ra (cạnh dưới) và cổng vào (giữa cạnh trên) của một khối
export const portsOf = t => (PORTS[t] || []).map((x, i, a) => ({...x, x: Math.round(NW * (i + 1) / (a.length + 1)), y: NH}));
export const outPt = (n, bType) => { const q = portsOf(n.type).find(x => x.to.includes(bType)); return {x: n.x + (q ? q.x : NW / 2), y: n.y + NH}; };
export const inPt = n => ({x: n.x + NW / 2, y: n.y});
export const portTip = q => tr(`Cổng ${q.p}: nối tới `, `Port ${q.p}: connects to `) + q.to.map(t => TYPES[t].name).join(', ');
export const costFrom = t => TIERS[t] ? Object.values(TIERS[t])[0].cost : TYPES[t].cost || 0;
export const costLabel = t => TYPES[t].usage ? tr('theo dùng', 'pay per use') : tr(`từ $${costFrom(t)}`, `from $${costFrom(t)}`);
// Sức chịu của một loại khối, dùng cho tooltip và trang hướng dẫn
export const capText = t => TIERS[t] ? Object.values(TIERS[t]).map(v => `${v.n} ${v.cap}${tr('/giây', '/s')} $${v.cost}`).join(' · ')
  : TYPES[t].cap && TYPES[t].cap < 1e6 ? `${TYPES[t].cap}${tr('/giây', '/s')}${TYPES[t].max ? tr(' mỗi instance', ' per instance') : ''}` : '';
export const tierName = n => TIERS[n.type] ? TIERS[n.type][n.s.tier || 'S'].n : '';
export function sub(n){
  const s = n.s;
  const spot = s.buy === 'spot' ? ' · Spot' : s.buy === 'ri' ? ' · SP' : '';
  const z = (ZONES[s.zone || 'A'] || '').replace('AZ ', '').replace(' + ', '+');
  if (n.type === 'client') return tr('lưu lượng vào', 'incoming traffic');
  if (n.type === 'app') return s.asg ? `ASG ${s.min || 1}–${s.max || 4} · ${z}${spot}` : `${s.count || 1}× ${tierName(n)} · ${z}${spot}`;
  if (n.type === 'lambda') return [`concurrency ${s.conc || 1000}`, s.mem && +s.mem !== 1024 ? `${s.mem} MB` : '', s.pc ? `PC ${s.pc}` : ''].filter(Boolean).join(' · ');
  if (n.type === 'ecs') return `${s.min || 1}–${s.max || 4} task${spot}`;
  if (n.type === 'stream') return `${s.count || 1} shard`;
  if (n.type === 'aurora') return 'Serverless v2';
  if (n.type === 'proxy') return 'connection pool';
  if (n.type === 'waf') return 'rate-based rule';
  if (n.type === 'sns') return 'fan-out';
  if (n.type === 'dns') return 'health check';
  if (n.type === 'worker') return `${s.count || 1} instance${spot}`;
  if (n.type === 'replica') return `${s.count || 1}× ${tierName(n).replace('db.', '')}`;
  if (n.type === 'db') return `${tierName(n).replace('db.', '')}${s.standby ? ' · Multi-AZ' : ''}`;
  if (n.type === 'cache') return tierName(n).replace('cache.', '');
  if (n.type === 'ddb') return s.mode === 'prov' ? `provisioned ${s.units || 1000}` : 'on-demand';
  if (n.type === 'apigw') return s.cache ? tr('REST API · cache', 'REST API · cache') : 'REST API';
  if (n.type === 'cdn') return s.policy === 'off' ? 'CachingDisabled' : 'S3 + edge';
  if (n.type === 'prov') return s.flavor || FLAVORS[0];
  return '';
}
export { watch };
