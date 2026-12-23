// Ô chat Coach AI: nút nổi góc phải dưới, hỏi đáp về AWS, các chứng chỉ AWS và màn đang chơi
import { reactive, computed, nextTick, ref, watch } from 'vue';
import { TV, TYPES, KNAME, COURSES, route, narrow, tr, sub } from './store.js';
import { studyText } from './study.js';
import { OUT, REFUSAL } from './coach-prompt.js';
import { G, L, D, hintsOpen } from './play/game.js';
import { askCoach, renderMd, CoachError } from './coach.js';

const C = reactive({open: false, msgs: [], busy: false, err: '', input: ''});
let ctrl = null;

const EVN = {spike: 'lưu lượng tăng', ramp: 'lưu lượng tăng dần', zoneDown: 'AZ gián đoạn', provOut: 'SES gián đoạn ở Region', dbDown: 'RDS primary hỏng', cacheFlush: 'ElastiCache mất cache', spotReclaim: 'AWS thu hồi Spot', regionDown: 'Region chính gián đoạn', bots: 'bot gửi dồn lượt đọc'};
// Tóm tắt màn đang chơi để Coach góp ý đúng chỗ
function playContext() {
  if (!route.value.startsWith('play-')) return '';
  const l = L.value, d = D(), lines = [];
  lines.push(`Lộ trình ${COURSES[l.course].code}, màn "${l.name}" (${l.t} giây): ${l.story}`);
  if (l.lesson) lines.push(`Kiến thức màn này dạy (${l.learn || ""}): ${l.lesson}`);
  if (l.exam) lines.push(`Mẹo thi của màn: ${l.exam}`);
  lines.push('Lưu lượng mỗi giây: ' + Object.entries(l.traffic).map(([k, v]) => `${KNAME[k]} ${v}`).join(', ') + (l.hit != null ? `; ElastiCache trúng ${Math.round(l.hit * 100)}%` : ''));
  if ((l.events || []).length) lines.push('Sự cố: ' + l.events.map(e => e.at != null ? `giây ${e.at} ${EVN[e.e]}` : `giây ${e.from}–${e.to} ${EVN[e.e]}${e.x ? ' ×' + e.x : ''}${e.zone ? ' 1' + e.zone.toLowerCase() : ''}${e.flavor ? ' ' + e.flavor : ''}`).join('; '));
  lines.push('Luật qua màn: ' + l.rules.map(TV.ruleText).join('; '));
  lines.push(`Ngân sách: 3 sao ≤ $${l.budget[1]}, 2 sao ≤ $${l.budget[0]}`);
  lines.push(`Khối được dùng: ${l.palette.map(t => TYPES[t].name).join(', ')}; tối đa ${l.maxNodes} khối (không tính Người dùng)`);
  const describe = (x, label) => {
    const by = Object.fromEntries(x.nodes.map(n => [n.id, n])), name = n => n ? TYPES[n.type].name + (n.type !== 'client' && sub(n) ? ` [${sub(n)}]` : '') : '?';
    lines.push(label + ': ' + (x.nodes.length > 1 ? x.nodes.filter(n => n.type !== 'client').map(name).join(', ') : 'mới có Người dùng'));
    if (x.edges.length) lines.push('  Đường nối: ' + x.edges.map(e => `${TYPES[by[e.a]?.type]?.name} → ${TYPES[by[e.b]?.type]?.name}${e.fb ? ' (dự phòng)' : ''}`).join(', '));
  };
  describe(d, 'Thiết kế hiện tại của người chơi');
  const r = G.play && G.play.done && G.play.res;
  if (r) {
    lines.push(`Lần chạy gần nhất: ${r.pass ? 'qua màn ' + r.stars + ' sao' : 'chưa qua'}, chi phí $${r.cost}; ` + r.rules.map(x => `${TV.ruleText(x)}: ${x.actual.toFixed(1)} ${x.met ? '(đạt)' : '(chưa đạt)'}`).join('; '));
    const byId = Object.fromEntries(d.nodes.map(n => [n.id, n]));
    if (r.lost && r.lost.length) lines.push('Yêu cầu bị mất: ' + r.lost.slice(0, 6).map(x => `${byId[x.id] ? TYPES[byId[x.id].type].name : x.id} (${x.why}): ${Math.round(x.v)}`).join('; '));
  }
  const opened = hintsOpen();
  lines.push(`Gợi ý của màn (người chơi đã mở ${opened}/${l.hints.length}):\n` + l.hints.map((h, i) => `${i + 1}. ${h}`).join('\n'));
  const st = studyText(l);
  if (st) lines.push('Bài cần học để qua màn:\n' + st);
  try { describe(TV.answerDesign(l), 'Đáp án mẫu (chỉ nêu đầy đủ khi người chơi xin đáp án)'); } catch (e) {}
  if (l.why.length) lines.push('Lý do của đáp án mẫu: ' + l.why.join(' '));
  return lines.join('\n');
}

export default {
  setup() {
    const box = ref(null), field = ref(null);
    const inPlay = computed(() => route.value.startsWith('play-'));
    const tips = computed(() => [
      tr('Khác nhau giữa RDS Multi-AZ và Read Replica?', 'What is the difference between RDS Multi-AZ and a Read Replica?'),
      tr('Khi nào nên dùng Lambda thay vì EC2?', 'When should I use Lambda instead of EC2?'),
      tr('Spot, Savings Plans hay On-Demand: chọn thế nào trong đề thi?', 'Spot, Savings Plans or On-Demand: how do I choose on the exam?'),
    ]);
    const levelTips = computed(() => !inPlay.value ? [] : [
      tr('Gợi ý hướng đi cho màn mình đang chơi', 'Give me a direction for the level I am playing'),
      G.play && G.play.done && !G.play.res.pass ? tr('Vì sao thiết kế của mình chưa qua màn?', 'Why did my design not pass?') : tr('Màn này kiểm tra kiến thức gì trong đề thi?', 'Which exam knowledge does this level test?'),
      tr('Mình cần học bài nào để qua màn này?', 'Which lessons should I study to pass this level?'),
    ]);
    const down = () => nextTick(() => { const el = box.value; if (el) el.scrollTop = el.scrollHeight; });
    const toggle = v => { C.open = v; if (v) nextTick(() => { field.value && field.value.focus(); down(); }); };

    async function send(text) {
      const q = (text ?? C.input).trim();
      if (!q || C.busy) return;
      C.input = ''; C.err = '';
      C.msgs.push({role: 'user', content: q});
      const a = reactive({role: 'assistant', content: '', live: true});
      C.msgs.push(a); C.busy = true; down();
      ctrl = new AbortController();
      try {
        const hist = C.msgs.filter(m => m !== a && m.content);
        const full = await askCoach(hist, playContext(), {signal: ctrl.signal, onText: t => { a.content = String(t).trim().startsWith(OUT) ? '' : t; down(); }});
        a.content = full || a.content;
        if (String(a.content).trim().startsWith(OUT) || String(full || '').trim().startsWith(OUT)) { a.content = REFUSAL; a.refused = true; }
        if (!a.content) throw new CoachError(tr('Coach không trả lời được, thử hỏi lại nhé.', 'Coach could not answer, please ask again.'));
      } catch (e) {
        if (ctrl && ctrl.signal.aborted) { if (!a.content) C.msgs.splice(C.msgs.indexOf(a), 1); }
        else {
          C.err = e instanceof CoachError ? e.message : tr('Coach đang gặp lỗi, thử lại sau nhé.', 'Coach ran into an error, try again later.');
          if (!a.content) C.msgs.splice(C.msgs.indexOf(a) - 1, 2);   // bỏ câu hỏi lỗi để hỏi lại
          C.input = C.input || q;
        }
      } finally { a.live = false; C.busy = false; ctrl = null; down(); }
    }
    const stop = () => ctrl && ctrl.abort();
    const clear = () => { stop(); C.msgs.splice(0); C.err = ''; };
    const key = ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); send(); } };
    watch(() => C.open, v => { if (v) down(); });
    return {C, box, field, inPlay, tips, levelTips, narrow, toggle, send, stop, clear, key, renderMd};
  },
  template: `<div :class="['coachai', {inplay: inPlay}]">
    <button v-if="!C.open" class="cfab" @click="toggle(true)" :aria-label="tr('Mở Coach AI', 'Open Coach AI')">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/></svg><span>Coach AI</span>
    </button>
    <section v-else class="cbox" role="dialog" aria-label="Coach AI">
      <header><span><i>AI</i>Coach AWS</span>
        <button v-if="C.msgs.length" class="cl" @click="clear" :title="tr('Xoá cuộc trò chuyện', 'Clear the conversation')">{{ tr('Làm mới', 'Clear') }}</button>
        <button class="x" @click="toggle(false)" :aria-label="tr('Đóng Coach AI', 'Close Coach AI')">✕</button></header>
      <div ref="box" class="cmsgs" aria-live="polite">
        <div v-if="!C.msgs.length" class="chello">
          <p v-if="LANG === 'en'">Ask me about <b>AWS</b> and the AWS certifications (CLF, SAA, DVA, SOA, SAP): services, architecture, exam tips… <span v-if="inPlay">I can see the level you are playing: your design, your last run, the hints and the lessons it needs, so ask me anything about it.</span></p>
          <p v-else>Hỏi mình về <b>AWS</b> và các chứng chỉ AWS (CLF, SAA, DVA, SOA, SAP): dịch vụ, kiến trúc, mẹo thi… <span v-if="inPlay">Mình thấy màn bạn đang chơi: thiết kế, lần chạy gần nhất, gợi ý và các bài cần học, nên cứ hỏi mọi điều về màn này.</span></p>
          <button v-for="t in levelTips" :key="t" class="ctip lv" @click="send(t)">{{ t }}</button>
          <button v-for="t in (inPlay ? tips.slice(0, 1) : tips)" :key="t" class="ctip" @click="send(t)">{{ t }}</button>
        </div>
        <div v-for="(m, i) in C.msgs" :key="i" :class="['cm', m.role]">
          <div v-if="m.role === 'user'" class="bub">{{ m.content }}</div>
          <div v-else class="bub md"><span v-if="!m.content" class="think">{{ tr('Đang suy nghĩ', 'Thinking') }}<i>.</i><i>.</i><i>.</i></span><div v-else v-html="renderMd(m.content)"></div></div>
        </div>
        <p v-if="C.err" class="cerr" role="alert">{{ C.err }}</p>
      </div>
      <form class="cin" @submit.prevent="send()">
        <textarea ref="field" v-model="C.input" rows="2" maxlength="2000" :placeholder="tr('Ví dụ: vì sao màn này cần Multi-AZ?', 'For example: why does this level need Multi-AZ?')" @keydown="key" :aria-label="tr('Câu hỏi cho Coach', 'Question for Coach')"></textarea>
        <button v-if="C.busy" type="button" class="btn sm" @click="stop">{{ tr('Dừng', 'Stop') }}</button>
        <button v-else type="submit" class="btn go sm" :disabled="!C.input.trim()">{{ tr('Gửi', 'Send') }}</button>
      </form>
      <small class="cnote">{{ tr('Chỉ trả lời về AWS, các chứng chỉ AWS và màn đang chơi, không tìm web. AI có thể sai: giá và hạn mức hãy kiểm tra trang AWS chính thức.', 'Answers only about AWS, AWS certifications and the level you are playing, no web search. AI can be wrong: check prices and quotas on the official AWS pages.') }}</small>
    </section>
  </div>`,
};
