// Trang chủ
import { computed } from 'vue';
import { LEVELS, TYPES, S, COURSES, levelsOf, starsOf, nextLevel, save } from '../store.js';
import { NavBar, LevelCard, Tile, Diagram } from '../ui.js';

const DEMO = {nodes:[
  {id:'c', type:'client', x:275, y:14, s:{}}, {id:'l', type:'lb', x:275, y:142, s:{}},
  {id:'a', type:'app', x:150, y:270, s:{tier:'M', count:2, zone:'A'}}, {id:'b', type:'app', x:400, y:270, s:{tier:'M', count:2, zone:'B'}},
  {id:'d', type:'db', x:275, y:398, s:{tier:'M', standby:true}},
], edges:[{a:'c',b:'l'},{a:'l',b:'a'},{a:'l',b:'b'},{a:'a',b:'d'},{a:'b',b:'d'}]};
const TICK = {flows:{'c>l':300,'l>a':150,'l>b':150,'a>d':150,'b>d':150}, util:{l:.05,a:.62,b:.91,d:.4}, down:{}, backlog:0};
const FEATS = [
  ['app', 'EC2 & Auto Scaling', 'Chọn instance type, đặt ở nhiều AZ, bật Auto Scaling và chọn cách mua.'],
  ['lambda', 'Serverless', 'API Gateway, Lambda và DynamoDB: trả tiền theo dùng, tự co giãn.'],
  ['db', 'RDS & ElastiCache', 'Multi-AZ để chịu lỗi, Read Replica để đọc nhiều, cache để rẻ và nhanh.'],
  ['queue', 'SQS, Spot & SES', 'Tách rời bằng hàng đợi, chạy worker trên Spot, dự phòng sang Region khác.'],
];

export default {
  components: {NavBar, LevelCard, Tile, Diagram},
  setup(){
    const next = computed(() => nextLevel());
    const total = computed(() => starsOf('clf') + starsOf('saa'));
    const stats = computed(() => [[LEVELS.length, 'Màn chơi'], [`${total.value}/${LEVELS.length * 3}`, 'Sao đã đạt'], [Object.keys(TYPES).length - 1, 'Dịch vụ AWS']]);
    const courses = Object.entries(COURSES).map(([k, c]) => ({k, ...c, n: levelsOf(k).length, first: levelsOf(k)[0]}));
    const go = k => { S.course = k; save(); };
    return {LEVELS, S, next, stats, total, courses, go, starsOf, first: computed(() => levelsOf(S.course).slice(0, 4)), FEATS, DEMO, TICK, COURSES};
  },
  template: `<div class="view grid-bg">
  <NavBar active="home"/>
  <section class="wrap hero">
    <div>
      <span class="badge">{{ LEVELS.length }} màn · CLF-C02 + SAA-C03</span>
      <h1>Dựng kiến trúc AWS<br><span class="hl">trụ vững</span></h1>
      <p>Kéo thả EC2, ALB, Lambda, RDS, DynamoDB, CloudFront, SQS. Bật lưu lượng, rồi xem hệ thống có đứng vững qua giờ cao điểm, mất một AZ, Spot bị thu hồi hay không. Mỗi màn dạy một kiến thức đúng với đề thi.</p>
      <div class="ctas"><a class="btn go" :href="'#play-' + next.id">{{ total ? 'Chơi tiếp: ' + next.name : 'Chơi ngay' }}</a><a class="btn" href="#guide">Xem hướng dẫn</a></div>
      <div class="stats"><div v-for="[b, s] in stats" :key="s"><b>{{ b }}</b><span>{{ s }}</span></div></div>
    </div>
    <div class="shot" aria-hidden="true">
      <svg viewBox="90 0 520 480"><Diagram :d="DEMO" :tick="TICK" :ports="false"/></svg>
      <div class="chip" style="right:-10px;top:-14px">Đang trả lời<b class="hg">99.8%</b></div>
      <div class="chip" style="left:-14px;bottom:-16px">Sự cố<b class="hp">AZ 1a gián đoạn</b></div>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow">Hai lộ trình</span><h2>Chọn <span class="hl">chứng chỉ</span></h2></div></div>
    <div class="courses">
      <a v-for="c in courses" :key="c.k" class="card course" :href="'#levels-' + c.k" @click="go(c.k)">
        <span class="eyebrow">{{ c.code }}</span><h3>{{ c.name }}</h3>
        <p>{{ c.k === 'clf' ? 'Nền tảng: EC2, ELB, Auto Scaling, giá EC2, Lambda, S3 + CloudFront, RDS, SQS, Region và AZ.' : 'Nâng cao: thiết kế bền bỉ, hiệu năng cao, co giãn thông minh, tối ưu chi phí và các đề thực chiến.' }}</p>
        <div class="meta"><b>{{ c.n }} màn</b><span>★ {{ starsOf(c.k) }}/{{ c.n * 3 }}</span></div></a>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow">{{ COURSES[S.course].code }}</span><h2>Những màn <span class="hl">đầu tiên</span></h2></div><a class="btn" :href="'#levels-' + S.course">Xem tất cả màn</a></div>
    <div class="lgrid"><LevelCard v-for="l in first" :key="l.id" :l="l"/></div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <div style="text-align:center;margin-bottom:34px"><span class="eyebrow g">Bạn sẽ học</span><h2 style="font-size:clamp(28px,4vw,40px)">Mỗi màn <span class="hp">một bài học</span></h2></div>
      <div class="feats"><div v-for="[t, h, p] in FEATS" :key="t" class="feat"><div class="ic"><Tile :t="t" :size="60"/></div><h3>{{ h }}</h3><p>{{ p }}</p></div></div>
    </div>
  </section>
  <footer class="wrap foot">Trụ Vững AWS · game mô phỏng kiến trúc AWS, dựa trên Trụ Vững. Giá trong game là số tượng trưng để so sánh, không phải bảng giá AWS. <a href="../index.html">Về app học AWS Coach</a></footer>
</div>`,
};
