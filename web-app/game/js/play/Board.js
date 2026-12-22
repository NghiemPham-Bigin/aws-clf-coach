// Bảng thiết kế: kéo khối, nối dây, kéo nền để di chuyển, lăn chuột để phóng to, chuột phải mở menu
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { NW, NH, PORTS, portsOf, TYPES, toast, tr } from '../store.js';
import { Diagram } from '../ui.js';
import { G, V, D, byId, running, clearResult, link, startMove, endMove, zoomAt } from './game.js';

export default {
  components: {Diagram},
  setup(){
    const svg = ref(null);
    const viewBox = computed(() => `${V.x} ${V.y} ${G.W / V.z} ${G.H / V.z}`);
    let ro = null, drag = null, press = 0;
    onMounted(() => {
      ro = new ResizeObserver(() => { G.W = svg.value.clientWidth || innerWidth; G.H = svg.value.clientHeight || innerHeight; });
      ro.observe(svg.value);
      G.W = svg.value.clientWidth || innerWidth; G.H = svg.value.clientHeight || innerHeight;
    });
    onBeforeUnmount(() => ro && ro.disconnect());

    const pt = ev => { const p = svg.value.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.value.getScreenCTM().inverse()); };
    const openMenu = (ev, target) => { G.menu = {x: ev.clientX, y: ev.clientY, ...target}; };

    function down(ev){
      if (ev.button === 2) return;           // chuột phải để cho menu
      G.menu = null;
      const port = ev.target.closest('[data-port]'), node = ev.target.closest('[data-node]'), hit = ev.target.closest('[data-edge]');
      const p = pt(ev), busy = running();
      if (!busy && port) {
        const q = PORTS[byId(port.dataset.port).type].find(x => x.p === port.dataset.p);
        drag = {kind: 'link', from: port.dataset.port, q};
        G.link = {id: port.dataset.port, p: q.p, to: q.to};
        svg.value.setPointerCapture(ev.pointerId); ev.preventDefault(); return;
      }
      if (!busy && node) {
        const n = byId(node.dataset.node);
        G.sel = {node: n.id}; clearResult(); startMove();
        drag = {kind: 'move', id: n.id, dx: p.x - n.x, dy: p.y - n.y, sx: ev.clientX, sy: ev.clientY, moved: false};
        svg.value.setPointerCapture(ev.pointerId); ev.preventDefault();
        if (ev.pointerType !== 'mouse') press = setTimeout(() => { if (drag && !drag.moved) { endMove(false); drag = null; openMenu(ev, {node: n.id}); } }, 550);
        return;
      }
      if (!busy && hit) { G.sel = {edge: +hit.dataset.edge}; clearResult(); return; }
      drag = {kind: 'pan', sx: ev.clientX, sy: ev.clientY, vx: V.x, vy: V.y, moved: false};
      svg.value.setPointerCapture(ev.pointerId); svg.value.classList.add('panning');
    }
    function move(ev){
      if (!drag) return;
      if (drag.kind === 'pan') {
        const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
        V.x = drag.vx - dx / V.z; V.y = drag.vy - dy / V.z; return;
      }
      const p = pt(ev);
      if (drag.kind === 'move') {
        if (!drag.moved && Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) < 4) return;
        clearTimeout(press);
        const n = byId(drag.id);
        n.x = Math.round((p.x - drag.dx) / 10) * 10; n.y = Math.round((p.y - drag.dy) / 10) * 10;
        drag.moved = true;
      } else {
        const a = byId(drag.from), q = portsOf(a.type).find(x => x.p === drag.q.p);
        G.tmp = `M${a.x + q.x} ${a.y + q.y}L${p.x} ${p.y}`;
      }
    }
    function up(ev){
      clearTimeout(press);
      if (!drag) return;
      const d = drag; drag = null; svg.value.classList.remove('panning');
      if (d.kind === 'pan') { if (!d.moved && !running()) G.sel = null; return; }
      if (d.kind === 'move') return endMove(d.moved);
      G.tmp = ''; G.link = null;
      const p = pt(ev);
      const tgt = D().nodes.find(n => p.x >= n.x - 8 && p.x <= n.x + NW + 8 && p.y >= n.y - 8 && p.y <= n.y + NH + 8);
      if (!tgt || tgt.id === d.from) return;
      if (!d.q.to.includes(tgt.type)) return toast(tr(`Cổng ${d.q.p} chỉ nối tới `, `The ${d.q.p} port only connects to `) + d.q.to.map(t => TYPES[t].name).join(', ') + '.');
      link(d.from, tgt.id);
    }
    function context(ev){
      ev.preventDefault();
      if (drag && drag.kind === 'move') { endMove(drag.moved); drag = null; }
      clearTimeout(press);
      const node = ev.target.closest('[data-node]'), hit = ev.target.closest('[data-edge]');
      if (node) { G.sel = {node: node.dataset.node}; clearResult(); openMenu(ev, {node: node.dataset.node}); }
      else if (hit) { G.sel = {edge: +hit.dataset.edge}; clearResult(); openMenu(ev, {edge: +hit.dataset.edge}); }
      else openMenu(ev, {});
    }
    function wheel(ev){ const r = svg.value.getBoundingClientRect(); zoomAt(ev.deltaY < 0 ? 1.12 : 1 / 1.12, ev.clientX - r.left, ev.clientY - r.top); }
    return {svg, viewBox, G, D, down, move, up, context, wheel};
  },
  template: `<svg id="board" ref="svg" :class="{linking: G.link}" :viewBox="viewBox" role="application" :aria-label="tr('Bảng thiết kế', 'Design board')"
      @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @contextmenu="context" @wheel.prevent="wheel">
    <defs><pattern id="g" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" style="stroke:var(--line)"/></pattern></defs>
    <rect x="-6000" y="-6000" width="12000" height="12000" fill="url(#g)"/>
    <Diagram :d="D()" :tick="G.tick" :sel="G.sel" :linking="G.link"/>
    <path v-if="G.tmp" class="edge" :d="G.tmp" style="stroke:var(--cyan);stroke-dasharray:5 5"/>
  </svg>`,
};
