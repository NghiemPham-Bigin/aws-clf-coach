// Trang chơi: bảng toàn màn hình, thanh công cụ và các ô nổi
import { computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { TV, S, LEVELS, LEARN, COURSES, narrow, save, costFrom, costLabel, levelsOf, numOf, nextOf } from '../store.js';
import Board from '../play/Board.js';
import { SyncBadge, Tile } from '../ui.js';
import FloatPanel from '../play/FloatPanel.js';
import ContextMenu from '../play/ContextMenu.js';
import { BriefBody, PalBody, LvlsBody, HelpBody, SetBody, ResBody, AnsBody, WireBody, TodoLine } from '../play/panels.js';
import { wiringTodo, H, redo, addNode } from '../play/game.js';
import { G, P, L, D, enter, stop, fit, zoomAt, setOpen, run, skip, undo, clearAll, arrange, delSel, duplicate, running } from '../play/game.js';

const DOCK = [
  ['brief', 'Đề bài', '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'],
  ['lvls', 'Màn chơi', '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'],
  ['help', 'Hướng dẫn', '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4M12 17.5v.01"/>'],
];
const EVN = {spike: 'tăng tải', ramp: 'tải tăng dần', zoneDown: 'mất một AZ', provOut: 'SES gián đoạn', dbDown: 'RDS hỏng', cacheFlush: 'mất cache', spotReclaim: 'thu hồi Spot'};
const okColor = v => v >= .99 ? 'var(--ok)' : v >= .95 ? 'var(--warm)' : 'var(--bad)';

export default {
  components: {SyncBadge, Tile, Board, FloatPanel, ContextMenu, BriefBody, PalBody, LvlsBody, HelpBody, SetBody, ResBody, AnsBody, WireBody, TodoLine},
  props: {id: String},
  setup(props){
    const load = async id => {
      if (!enter(id)) { location.hash = 'levels'; return; }
      document.title = L.value.name + ' · Trụ Vững AWS';
      await nextTick(); requestAnimationFrame(fit);
    };
    watch(() => props.id, load, {immediate: true});
    onBeforeUnmount(stop);

    // Trên màn hẹp, mỗi lúc chỉ mở một ô
    watch(() => G.sel, s => { if (s && narrow.value) for (const k in P.open) if (k !== 'pal') P.open[k] = false; });

    const title = computed(() => `${COURSES[L.value.course].code} · Màn ${numOf(L.value)}/${levelsOf(L.value.course).length} · ${LEARN[L.value.id]}`);
    const live = computed(() => {
      const t = G.tick, hasQ = D().nodes.some(n => n.type === 'queue'), asg = D().nodes.filter(TV.isAsg);
      const inst = t && asg.length ? asg.reduce((a, n) => a + ((t.inst || {})[n.id]?.act || 0), 0) : 0;
      return [
        ['Thời gian', `${t ? t.t + 1 : 0}/${L.value.t}s`, null],
        ['Đang trả lời', t ? (t.ok * 100).toFixed(1) + '%' : '—', t ? okColor(t.ok) : null],
        ['Độ trễ', t ? Math.round(t.lat) + ' ms' : '—', null],
        hasQ ? ['Email chờ gửi', t ? Math.round(t.backlog) : 0, null] : asg.length ? ['EC2 trong ASG', t ? inst : '—', null] : ['Chi phí/giờ', '$' + TV.totalCost(D()) + (D().nodes.some(TV.usageBased) ? '+' : ''), null],
      ];
    });
    const cells = computed(() => {
      const p = G.play, upto = p ? p.i - 1 : -1;
      return Array.from({length: L.value.t}, (_, i) => p && i <= upto ? okColor(p.series[i].ok) : 'transparent');
    });
    const marks = computed(() => (L.value.events || []).map(e => ({l: ((e.from ?? e.at) / L.value.t) * 100 + '%', t: '▲ ' + EVN[e.e]})));
    const busy = computed(() => running());
    // đã qua màn này: hiện nút sang màn kế tiếp (màn cuối thì về danh sách)
    const done = computed(() => (S.stars[L.value.id] || 0) > 0);
    const nextLv = computed(() => nextOf(L.value));
    // dòng nhắc bước nối tiếp theo, ẩn khi đang chạy hoặc khi ô Nối dây đang mở
    const todo = computed(() => wiringTodo());
    const coach = computed(() => S.ui.coach && !G.play && !P.open.wire && !G.menu && !(narrow.value && (G.sel || Object.entries(P.open).some(([k, v]) => v && k !== 'pal'))) && todo.value.length ? todo.value[0] : null);
    const hideCoach = () => { S.ui.coach = false; save(); };
    const head = computed(() => G.play ? Math.min(100, G.play.i / L.value.t * 100) + '%' : '0%');

    const key = ev => {
      if (ev.target.closest('input,select,textarea')) return;
      const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && G.sel) { ev.preventDefault(); delSel(); }
      else if (mod && (k === 'y' || (k === 'z' && ev.shiftKey))) { ev.preventDefault(); redo(); }
      else if (mod && k === 'z') { ev.preventDefault(); undo(); }
      else if (mod && k === 'd' && G.sel && G.sel.node) { ev.preventDefault(); duplicate(G.sel.node); }
    };
    // chiều cao thanh trên: các ô nổi và vùng bảng nằm ngay dưới nó
    let ro = null;
    onMounted(() => {
      addEventListener('keydown', key);
      const tb = document.querySelector('#v-play .topbar');
      ro = new ResizeObserver(() => { const r = tb.getBoundingClientRect(); G.tb = Math.round(r.bottom); });
      ro.observe(tb);
    });
    onBeforeUnmount(() => { removeEventListener('keydown', key); ro && ro.disconnect(); });
    const TYPES = TV.TYPES;

    return {narrow, H, redo, addNode, TYPES, costFrom, costLabel, numOf, done, nextLv, G, P, L, DOCK, head, todo, coach, hideCoach, title, live, cells, marks, busy, setOpen, run, skip, undo, clearAll, arrange, fit, zoomAt};
  },
  template: `<div id="v-play" :style="{'--tick': Math.round(1000 / G.speed) + 'ms', '--tb': (G.tb || 72) + 'px'}">
  <Board/>

  <div class="float topbar">
    <a class="ib" href="#levels" aria-label="Về danh sách màn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></a>
    <div class="ttl"><small>{{ title }}</small><b>{{ L.name }}</b><SyncBadge short/></div>
    <div class="thud" role="status" aria-label="Trạng thái màn chơi">
      <div class="row"><div v-for="[s, v, c] in live" :key="s"><small>{{ s }}</small><strong :style="c ? {color: c} : null">{{ v }}</strong></div></div>
      <div class="tl" aria-label="Dải sức khoẻ theo từng giây"><i v-for="(c, i) in cells" :key="i" :style="{background: c}"></i><b v-if="G.play" class="head" :style="{left: head}"></b></div>
      <div class="tlx"><span v-for="m in marks" :key="m.l + m.t" :style="{left: m.l}" :title="m.t.slice(2)">{{ marks.length > 2 ? '▲' : m.t }}</span></div>
    </div>
    <div class="grp">
      <button class="btn go sm" :disabled="busy" @click="run">Chạy thử</button>
      <a v-if="done && nextLv" class="btn pink sm nextb" :href="'#play-' + nextLv.id" :title="'Sang màn ' + numOf(nextLv) + ': ' + nextLv.name">Màn kế tiếp<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>
      <a v-else-if="done" class="btn pink sm nextb" href="#levels">Xem tất cả màn</a>
      <button :class="['btn', 'sm', 'skip', {idle: !busy}]" :disabled="!busy" @click="skip">Xem kết quả</button>
      <select v-model.number="G.speed" aria-label="Tốc độ chạy"><option :value="6">Chậm</option><option :value="14">Vừa</option><option :value="30">Nhanh</option></select>
      <button class="ib" :disabled="busy" @click="clearAll" aria-label="Xoá hết" title="Xoá hết"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
    </div>
  </div>

  <nav class="float dock" aria-label="Các ô">
    <button v-for="[p, t, ic] in DOCK" :key="p" :aria-pressed="String(P.open[p])" @click="setOpen(p, !P.open[p])">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" v-html="ic"></svg>{{ t }}</button>
  </nav>

  <FloatPanel v-if="P.open.brief" p="brief" mark="01" title="Đề bài" @close="setOpen('brief', false)"><BriefBody/></FloatPanel>
  <FloatPanel v-if="!narrow" p="pal" mark="02" title="Thêm khối" fixed><PalBody/></FloatPanel>
  <div v-else class="float palstrip" aria-label="Thêm khối">
    <button v-for="t in L.palette" :key="t" :disabled="busy" @click="addNode(t)"><Tile :t="t" :size="28"/><span>{{ TYPES[t].name }}<small>{{ costLabel(t) }}</small></span></button>
  </div>
  <FloatPanel v-if="P.open.wire" p="wire" extra="wirep" mark="⇣" title="Nối dây" @close="setOpen('wire', false)"><WireBody/></FloatPanel>
  <FloatPanel v-if="P.open.lvls" p="lvls" mark="03" title="Màn chơi" @close="setOpen('lvls', false)"><LvlsBody/></FloatPanel>
  <FloatPanel v-if="P.open.help" p="help" mark="04" title="Hướng dẫn" @close="setOpen('help', false)"><HelpBody/></FloatPanel>
  <FloatPanel v-if="G.sel" :key="'set'" p="set" extra="set" mark="✦" title="Thuộc tính" @close="setOpen('set', false)"><SetBody/></FloatPanel>
  <FloatPanel v-if="P.open.res && G.play && G.play.done" p="res" extra="res" mark="★" title="Kết quả" @close="setOpen('res', false)"><ResBody/></FloatPanel>

  <FloatPanel v-if="P.open.ans" p="ans" extra="ans" mark="✓" title="Đáp án + giải thích" @close="setOpen('ans', false)"><AnsBody/></FloatPanel>
  <ContextMenu/>

  <div class="tools">
    <div v-if="coach" class="coach" role="status">
      <span class="ct">Nối tiếp<template v-if="todo.length > 1"> · {{ todo.length }}</template></span>
      <TodoLine :x="coach" short/>
      <button class="x" @click="hideCoach" aria-label="Tắt dòng nhắc nối dây" title="Tắt dòng nhắc">✕</button>
    </div>
    <div class="trow">
      <button :class="['float', 'pill', 'wireb', {on: P.open.wire}]" @click="setOpen('wire', !P.open.wire)" :aria-pressed="String(P.open.wire)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="18" r="2"/><path d="M8 17c6-1 4-9 10-10"/><circle cx="19" cy="6" r="1.2" fill="currentColor"/></svg><span>Cách nối dây</span></button>
      <div class="float pill tbar" role="toolbar" aria-label="Công cụ bảng">
        <button class="ib" :disabled="busy || !H.u" @click="undo" aria-label="Hoàn tác" title="Hoàn tác (Ctrl+Z)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/></svg></button>
        <button class="ib" :disabled="busy || !H.r" @click="redo" aria-label="Làm lại" title="Làm lại (Ctrl+Y)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/></svg></button>
        <i class="tsep"></i>
        <button class="ib" :disabled="busy" @click="arrange" aria-label="Sắp xếp theo tầng" title="Sắp xếp theo tầng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/></svg></button>
        <button class="ib" @click="fit" aria-label="Vừa màn hình" title="Vừa màn hình"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
        <i class="tsep"></i>
        <button class="ib" @click="zoomAt(1 / 1.2)" aria-label="Thu nhỏ" title="Thu nhỏ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M8 11h6M16 16l4 4"/></svg></button>
        <button class="ib" @click="zoomAt(1.2)" aria-label="Phóng to" title="Phóng to"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M8 11h6M11 8v6M16 16l4 4"/></svg></button>
      </div>
    </div>
  </div>
</div>`,
};
