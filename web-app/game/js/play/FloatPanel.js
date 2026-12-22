// Ô nổi kéo được bằng thanh tiêu đề; vị trí được nhớ cho lần sau
import { reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { S, save, narrow } from '../store.js';
import { P, G, front } from './game.js';

const win = reactive({w: innerWidth, h: innerHeight});
addEventListener('resize', () => { win.w = innerWidth; win.h = innerHeight; });
const live = reactive({});   // vị trí lúc đang kéo, theo từng ô

function defaultPos(p){
  const W = win.w, T = (G.tb || 64) + 8;
  if (p === 'set') {
    const pal = document.querySelector('.panel[data-p="pal"]');
    return {x: W - 302, y: pal ? pal.offsetTop + pal.offsetHeight + 8 : T};
  }
  return {brief: {x: 76, y: T}, pal: {x: W - 302, y: T}, lvls: {x: 376, y: T}, help: {x: 376, y: T}, wire: {x: 376, y: T}, res: {x: Math.max(76, W / 2 - 150), y: T + 24}, ans: {x: Math.max(76, W / 2 - 170), y: T}}[p];
}

export default {
  props: {p: String, title: String, mark: String, extra: String, fixed: Boolean},
  emits: ['close'],
  setup(props, {emit}){
    const start = reactive({x: 0, y: 0});
    onMounted(() => { Object.assign(start, (props.p !== 'set' && S.ui.pos[props.p]) || defaultPos(props.p)); front(props.p); });
    const pos = computed(() => live[props.p] || start);
    const style = computed(() => narrow.value ? {zIndex: P.z[props.p] || 10} : {
      left: Math.max(4, Math.min(win.w - 120, pos.value.x)) + 'px',
      top: Math.max((G.tb || 64) + 8, Math.min(win.h - 60, pos.value.y)) + 'px',
      zIndex: P.z[props.p] || 10,
    });
    let d = null;
    const down = ev => {
      if (ev.target.closest('button') || narrow.value) return;
      const el = ev.currentTarget.parentElement;
      d = {sx: ev.clientX, sy: ev.clientY, x: el.offsetLeft, y: el.offsetTop};
      ev.currentTarget.setPointerCapture(ev.pointerId);
    };
    const move = ev => { if (d) live[props.p] = {x: d.x + ev.clientX - d.sx, y: d.y + ev.clientY - d.sy}; };
    const up = ev => {
      if (!d) return; d = null;
      const el = ev.currentTarget.parentElement, q = {x: el.offsetLeft, y: el.offsetTop};
      Object.assign(start, q); delete live[props.p];
      if (props.p !== 'set') { S.ui.pos[props.p] = q; save(); }
    };
    onBeforeUnmount(() => { delete live[props.p]; });
    return {style, down, move, up, front: () => front(props.p), close: () => emit('close')};
  },
  template: `<section :class="['float', 'panel', extra]" :data-p="p" :style="style" @pointerdown="front" :aria-label="title">
    <header @pointerdown="down" @pointermove="move" @pointerup="up"><span><i>{{ mark }}</i>{{ title }}</span><button v-if="!fixed" class="x" @click="close" :aria-label="tr('Đóng', 'Close')">✕</button></header>
    <slot/>
  </section>`,
};
