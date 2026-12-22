// Lưu tiến độ lên tài khoản người chơi (kho dữ liệu riêng của trang), để không mất khi trình duyệt xoá bộ nhớ.
// Mỗi người một tài liệu riêng: data/users/<id>/game (tiến độ khoá học của AWS Coach nằm ở .../progress). Bản trên trình duyệt vẫn giữ làm dự phòng.
import { toRaw } from 'vue';
import { S, fix, save, onSave, sync, toast, totalStars , tr } from './store.js';

let doc = null, ready = false, busy = false, again = false, timer = 0;

// Gộp hai bản: sao, số lần thử, gợi ý lấy giá trị lớn nhất; thiết kế và giao diện lấy theo bản mới hơn
function merge(a, b){
  const [old, neu] = (a.at || 0) > (b.at || 0) ? [b, a] : [a, b];
  const out = {...old, ...neu, designs: {...old.designs, ...neu.designs}, ui: neu.ui || old.ui};
  for (const k of ['stars', 'tries', 'hints']) {
    out[k] = {...(old[k] || {})};
    for (const [id, v] of Object.entries(neu[k] || {})) out[k][id] = Math.max(out[k][id] || 0, v);
  }
  out.at = Math.max(a.at || 0, b.at || 0);
  return fix(out);
}

async function push(){
  if (!ready || !doc) return;
  if (busy) { again = true; return; }
  busy = true; sync.value = 'saving';
  try {
    await doc.set({state: JSON.stringify(toRaw(S)), at: S.at});
    sync.value = 'saved';
  } catch (e) { sync.value = 'error'; }
  busy = false;
  if (again) { again = false; push(); }
}
const later = () => { clearTimeout(timer); timer = setTimeout(push, 1200); };
onSave(later);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(timer); push(); } });
addEventListener('pagehide', () => { clearTimeout(timer); push(); });

// Đọc bản trên tài khoản một lần (bỏ qua câu trả lời chỉ từ bộ nhớ đệm khi chưa thấy gì)
function firstRead(d){
  return new Promise((res, rej) => {
    let off = null, done = false;
    const t = setTimeout(() => { if (!done) { done = true; off && off(); rej(new Error('timeout')); } }, 10000);
    off = d.onSnapshot(snap => {
      if (done || (snap.metadata?.fromCache && !snap.exists)) return;
      done = true; clearTimeout(t); setTimeout(() => off && off(), 0); res(snap);
    }, err => { if (!done) { done = true; clearTimeout(t); rej(err); } });
  });
}

export async function startCloud(){
  const c = window.claude;
  if (!c?.use) return;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  if (!db || !user) return;
  const id = await user.id();
  if (!id) return;
  doc = db.doc(`data/users/${id}/game`);
  sync.value = 'loading';
  let snap;
  try { snap = await firstRead(doc); } catch (e) { sync.value = 'error'; return; }
  const before = totalStars();
  if (snap.exists) {
    let remote = null;
    try { remote = JSON.parse(snap.data().state); } catch (e) {}
    if (remote && remote.designs) {
      const m = merge(JSON.parse(JSON.stringify(toRaw(S))), remote);
      for (const k of Object.keys(S)) if (!(k in m)) delete S[k];
      Object.assign(S, m);
    }
  }
  ready = true;
  save();        // ghi bản đã gộp vào trình duyệt và lên tài khoản
  if (totalStars() > before) toast(tr(`Đã tải tiến độ từ tài khoản của bạn: ${totalStars()} sao.`, `Loaded your progress from your account: ${totalStars()} stars.`));
}
