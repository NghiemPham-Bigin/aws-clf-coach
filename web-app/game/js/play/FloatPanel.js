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
    // dưới ô Thêm khối nếu còn đủ chỗ (ít nhất 320px), không thì đặt từ trên cùng, che ô Thêm khối
    const pal = document.querySelector('.panel[data-p="pal"]'), below = pal ? pal.offsetTop + pal.offsetHeight + 8 : T;
    return {x: W - 302, y: win.h - below - 76 >= 320 ? below : T};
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
    // Chiều cao tối đa tính từ chỗ ô bắt đầu, chừa chỗ cho nút Coach AI ở đáy: ô dài thì cuộn bên trong, không tràn khỏi màn hình
    const BOTTOM = 76, MIN_H = 180;
    const style = computed(() => {
      if (narrow.value) return {zIndex: P.z[props.p] || 10};
      const T = (G.tb || 64) + 8, top = Math.max(T, Math.min(win.h - BOTTOM - MIN_H, pos.value.y));
      return {left: Math.max(4, Math.min(win.w - 120, pos.value.x)) + 'px', top: top + 'px',
        maxHeight: Math.max(MIN_H, win.h - top - BOTTOM) + 'px', zIndex: P.z[props.p] || 10};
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
