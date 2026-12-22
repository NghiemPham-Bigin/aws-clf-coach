// Trang danh sách màn: hai lộ trình (CLF-C02, SAA-C03), mỗi lộ trình chia chương
import { computed, watch } from 'vue';
import { S, COURSES, levelsOf, starsOf, route, save } from '../store.js';
import { NavBar, LevelCard } from '../ui.js';

export default {
  components: {NavBar, LevelCard},
  setup(){
    // #levels-saa mở thẳng lộ trình SAA
    watch(route, r => { const c = r.split('-')[1]; if (COURSES[c] && S.course !== c) { S.course = c; save(); } }, {immediate: true});
    const pick = c => { S.course = c; save(); history.replaceState(null, '', '#levels-' + c); };
    const list = computed(() => levelsOf(S.course));
    const chs = computed(() => {
      const out = [];
      list.value.forEach(l => { let c = out[out.length - 1]; if (!c || c.name !== l.ch) out.push(c = {name: l.ch, topic: l.topic, items: []}); c.items.push(l); });
      return out;
    });
    const got = c => c.items.reduce((a, l) => a + (S.stars[l.id] || 0), 0);
    return {S, COURSES, list, chs, got, pick, starsOf, levelsOf};
  },
  template: `<div class="view grid-bg">
  <NavBar active="levels"/>
  <section class="wrap sec">
    <div class="sechead"><div><span class="eyebrow">{{ tr('Chọn lộ trình', 'Choose a track') }}</span><h2>{{ COURSES[S.course].code }}: <span class="hl">{{ list.length }} {{ tr('màn', 'levels') }}</span></h2>
      <p class="mute" style="margin:10px 0 0">{{ tr('Mỗi màn dạy một kiến thức AWS, có mẹo thi và liên kết tới ngày học trong khoá. Bạn đã đạt ', 'Each level teaches one AWS concept, with an exam tip and a link to the matching course day. You have ') + starsOf(S.course) + tr(' trên ', ' of ') + list.length * 3 + tr(' sao.', ' stars.') }}</p></div></div>
    <div class="ctabs" role="tablist" :aria-label="tr('Chứng chỉ', 'Certification')">
      <button v-for="(c, k) in COURSES" :key="k" role="tab" :aria-selected="String(S.course === k)" @click="pick(k)">
        <b>{{ c.code }}</b><span>{{ c.name }}</span><small>★ {{ starsOf(k) }}/{{ levelsOf(k).length * 3 }}</small></button>
    </div>
    <div v-for="(c, ci) in chs" :key="c.name" class="chap">
      <div class="chead"><span class="cnum">{{ tr('Chương', 'Chapter') }} {{ ci + 1 }}</span><h3>{{ c.name }}</h3><span class="ctopic">{{ c.topic }}</span><span class="cst">★ {{ got(c) }}/{{ c.items.length * 3 }}</span></div>
      <div class="lgrid"><LevelCard v-for="l in c.items" :key="l.id" :l="l"/></div>
    </div>
  </section>
</div>`,
};
