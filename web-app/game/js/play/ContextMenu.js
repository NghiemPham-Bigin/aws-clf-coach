// Menu chuột phải trên bảng: nhân bản, xoá khối; xoá đường nối; sắp xếp tầng
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { TYPES, tr } from '../store.js';
import { G, byId, duplicate, removeNode, removeEdge, arrange, fit, setOpen } from './game.js';

const I = {
  dup: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  del: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  lay: '<rect x="3" y="4" width="5" height="5" rx="1"/><rect x="3" y="15" width="5" height="5" rx="1"/><rect x="16" y="9.5" width="5" height="5" rx="1"/><path d="M8 6.5h3v11H8M11 12h5"/>',
  add: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
};

export default {
  setup(){
    const el = ref(null), pos = ref({left: 0, top: 0});
    const items = computed(() => {
      const m = G.menu; if (!m) return [];
      if (m.node) {
        const n = byId(m.node); if (!n) return [];
        const c = n.type === 'client';
        return [
          {h: TYPES[n.type].name},
          {k: 'dup', t: tr('Nhân bản', 'Duplicate'), kb: 'Ctrl D', off: c, run: () => duplicate(n.id)},
          {k: 'set', t: tr('Thuộc tính', 'Properties'), run: () => { G.sel = {node: n.id}; }},
          {k: 'del', t: tr('Xoá khối', 'Delete block'), kb: 'Delete', off: c, danger: true, run: () => removeNode(n.id)},
        ];
      }
      if (m.edge != null) return [{h: tr('Đường nối', 'Connection')}, {k: 'del', t: tr('Xoá đường nối', 'Delete connection'), kb: 'Delete', danger: true, run: () => removeEdge(m.edge)}];
      return [
        {h: tr('Bảng', 'Board')},
        {k: 'add', t: tr('Thêm khối', 'Add blocks'), run: () => setOpen('pal', true)},
        {k: 'lay', t: tr('Sắp xếp theo tầng', 'Arrange by tier'), run: arrange},
        {k: 'fit', t: tr('Vừa màn hình', 'Fit to screen'), run: fit},
      ];
    });
    watch(() => G.menu, async m => {
      if (!m) return;
      pos.value = {left: m.x, top: m.y};
      await nextTick();
      const r = el.value && el.value.getBoundingClientRect(); if (!r) return;
      pos.value = {left: Math.max(6, Math.min(m.x, innerWidth - r.width - 6)), top: Math.max(6, Math.min(m.y, innerHeight - r.height - 6))};
      el.value.querySelector('button:not([disabled])')?.focus();
    });
    const pick = it => { if (it.off) return; G.menu = null; it.run(); };
    const away = ev => { if (G.menu && el.value && !el.value.contains(ev.target)) G.menu = null; };
    const key = ev => { if (ev.key === 'Escape') G.menu = null; };
    onMounted(() => { addEventListener('pointerdown', away, true); addEventListener('keydown', key); });
    onBeforeUnmount(() => { removeEventListener('pointerdown', away, true); removeEventListener('keydown', key); });
    return {G, el, pos, items, pick, I};
  },
  template: `<div v-if="G.menu && items.length" ref="el" class="cmenu" role="menu" :style="{left: pos.left + 'px', top: pos.top + 'px'}" @contextmenu.prevent>
    <template v-for="(it, i) in items" :key="i">
      <div v-if="it.h" class="cm-h">{{ it.h }}</div>
      <button v-else role="menuitem" :class="{danger: it.danger}" :disabled="it.off" @click="pick(it)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="I[it.k]"></svg>
        <span>{{ it.t }}</span><kbd v-if="it.kb">{{ it.kb }}</kbd>
      </button>
    </template>
  </div>`,
};
