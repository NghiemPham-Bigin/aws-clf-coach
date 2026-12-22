// Trang chủ
import { computed } from 'vue';
import { LEVELS, TYPES, S, COURSES, levelsOf, starsOf, nextLevel, save, tr } from '../store.js';
import { NavBar, LevelCard, Tile, Diagram } from '../ui.js';

const DEMO = {nodes:[
  {id:'c', type:'client', x:252, y:14, s:{}}, {id:'l', type:'lb', x:252, y:142, s:{}},
  {id:'a', type:'app', x:120, y:270, s:{tier:'M', count:2, zone:'A'}}, {id:'b', type:'app', x:384, y:270, s:{tier:'M', count:2, zone:'B'}},
  {id:'d', type:'db', x:252, y:398, s:{tier:'M', standby:true}},
], edges:[{a:'c',b:'l'},{a:'l',b:'a'},{a:'l',b:'b'},{a:'a',b:'d'},{a:'b',b:'d'}]};
const TICK = {flows:{'c>l':300,'l>a':150,'l>b':150,'a>d':150,'b>d':150}, util:{l:.05,a:.62,b:.91,d:.4}, down:{}, backlog:0};
const FEATS = [
  ['app', 'EC2 & Auto Scaling', tr('Chọn instance type, đặt ở nhiều AZ, bật Auto Scaling và chọn cách mua.', 'Pick instance types, spread across AZs, turn on Auto Scaling and choose how to buy.')],
  ['lambda', 'Serverless', tr('API Gateway, Lambda và DynamoDB: trả tiền theo dùng, tự co giãn.', 'API Gateway, Lambda and DynamoDB: pay per use, scale by themselves.')],
  ['db', 'RDS & ElastiCache', tr('Multi-AZ để chịu lỗi, Read Replica để đọc nhiều, cache để rẻ và nhanh.', 'Multi-AZ for failover, Read Replicas for heavy reads, caching to be cheap and fast.')],
  ['queue', 'SQS, Spot & SES', tr('Tách rời bằng hàng đợi, chạy worker trên Spot, dự phòng sang Region khác.', 'Decouple with queues, run workers on Spot, fall back to another Region.')],
];

export default {
  components: {NavBar, LevelCard, Tile, Diagram},
  setup(){
    const next = computed(() => nextLevel());
    const total = computed(() => starsOf('clf') + starsOf('saa'));
    const stats = computed(() => [[LEVELS.length, tr('Màn chơi', 'Levels')], [`${total.value}/${LEVELS.length * 3}`, tr('Sao đã đạt', 'Stars earned')], [Object.keys(TYPES).length - 1, tr('Dịch vụ AWS', 'AWS services')]]);
    const courses = Object.entries(COURSES).map(([k, c]) => ({k, ...c, n: levelsOf(k).length, first: levelsOf(k)[0]}));
    const go = k => { S.course = k; save(); };
    return {LEVELS, S, next, stats, total, courses, go, starsOf, first: computed(() => levelsOf(S.course).slice(0, 4)), FEATS, DEMO, TICK, COURSES};
  },
  template: `<div class="view grid-bg">
  <NavBar active="home"/>
  <section class="wrap hero">
    <div>
      <span class="badge">{{ LEVELS.length }} {{ tr('màn', 'levels') }} · CLF-C02 + SAA-C03</span>
      <h1 v-if="LANG === 'en'">Build AWS architectures<br><span class="hl">that stay standing</span></h1>
      <h1 v-else>Dựng kiến trúc AWS<br><span class="hl">trụ vững</span></h1>
      <p>{{ tr('Kéo thả EC2, ALB, Lambda, RDS, DynamoDB, CloudFront, SQS. Bật lưu lượng, rồi xem hệ thống có đứng vững qua giờ cao điểm, mất một AZ, Spot bị thu hồi hay không. Mỗi màn dạy một kiến thức đúng với đề thi.', 'Drag and drop EC2, ALB, Lambda, RDS, DynamoDB, CloudFront, SQS. Turn on the traffic and see whether the system survives rush hour, an AZ outage or a Spot reclaim. Each level teaches one concept that shows up on the exam.') }}</p>
      <div class="ctas"><a class="btn go" :href="'#play-' + next.id">{{ total ? tr('Chơi tiếp: ', 'Continue: ') + next.name : tr('Chơi ngay', 'Play now') }}</a><a class="btn" href="#guide">{{ tr('Xem hướng dẫn', 'Read the guide') }}</a></div>
      <div class="stats"><div v-for="[b, s] in stats" :key="s"><b>{{ b }}</b><span>{{ s }}</span></div></div>
    </div>
    <div class="shot" aria-hidden="true">
      <svg viewBox="100 0 500 480"><Diagram :d="DEMO" :tick="TICK" :ports="false"/></svg>
      <div class="chip" style="right:-10px;top:-14px">{{ tr('Đang trả lời', 'Answered') }}<b class="hg">99.8%</b></div>
      <div class="chip" style="left:-14px;bottom:-16px">{{ tr('Sự cố', 'Incident') }}<b class="hp">{{ tr('AZ 1a gián đoạn', 'AZ 1a is down') }}</b></div>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow">{{ tr('Hai lộ trình', 'Two tracks') }}</span><h2>{{ tr('Chọn', 'Choose a') }} <span class="hl">{{ tr('chứng chỉ', 'certification') }}</span></h2></div></div>
    <div class="courses">
      <a v-for="c in courses" :key="c.k" class="card course" :href="'#levels-' + c.k" @click="go(c.k)">
        <span class="eyebrow">{{ c.code }}</span><h3>{{ c.name }}</h3>
        <p>{{ c.k === 'clf' ? tr('Nền tảng: EC2, ELB, Auto Scaling, giá EC2, Lambda, S3 + CloudFront, RDS, SQS, Region và AZ.', 'Foundations: EC2, ELB, Auto Scaling, EC2 pricing, Lambda, S3 + CloudFront, RDS, SQS, Regions and AZs.') : tr('Nâng cao: thiết kế bền bỉ, hiệu năng cao, co giãn thông minh, tối ưu chi phí và các đề thực chiến.', 'Advanced: resilient design, high performance, smart scaling, cost optimization and exam-style scenarios.') }}</p>
        <div class="meta"><b>{{ c.n }} {{ tr('màn', 'levels') }}</b><span>★ {{ starsOf(c.k) }}/{{ c.n * 3 }}</span></div></a>
    </div>
  </section>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow">{{ COURSES[S.course].code }}</span><h2>{{ tr('Những màn', 'The first') }} <span class="hl">{{ tr('đầu tiên', 'levels') }}</span></h2></div><a class="btn" :href="'#levels-' + S.course">{{ tr('Xem tất cả màn', 'See all levels') }}</a></div>
    <div class="lgrid"><LevelCard v-for="l in first" :key="l.id" :l="l"/></div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <div style="text-align:center;margin-bottom:34px"><span class="eyebrow g">{{ tr('Bạn sẽ học', 'What you will learn') }}</span><h2 style="font-size:clamp(28px,4vw,40px)">{{ tr('Mỗi màn', 'Every level,') }} <span class="hp">{{ tr('một bài học', 'one lesson') }}</span></h2></div>
      <div class="feats"><div v-for="[t, h, p] in FEATS" :key="t" class="feat"><div class="ic"><Tile :t="t" :size="60"/></div><h3>{{ h }}</h3><p>{{ p }}</p></div></div>
    </div>
  </section>
  <footer class="wrap foot">Trụ Vững AWS · {{ tr('game mô phỏng kiến trúc AWS, dựa trên Trụ Vững. Giá trong game là số tượng trưng để so sánh, không phải bảng giá AWS.', 'an AWS architecture simulation game, based on Trụ Vững. Prices in the game are illustrative numbers for comparison, not AWS pricing.') }} <a href="../index.html">{{ tr('Về app học AWS Coach', 'Back to the AWS Coach study app') }}</a></footer>
</div>`,
};
