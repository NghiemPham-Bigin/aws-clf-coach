// Chơi các màn trong trình duyệt thật (Playwright + Chromium): mở màn, dựng đáp án, chạy mô phỏng, đọc số sao.
// Bắt lỗi trang và lỗi console, và chữ tiếng Việt còn sót khi chơi bằng tiếng Anh.
//   node web-app/game/test/play-browser.js [--lang vi|en] [--theme light|dark] [--only <id,id|course>] [--shots <dir>] [--design <id> '<json>']
// --shots: chụp ô Đề bài và ô Kết quả của từng màn vào thư mục đó (deviceScaleFactor 1).
// --design: chơi một thiết kế của bạn thay cho đáp án trên một màn (đặt thiết kế qua localStorage).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');          // web-app/
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const lang = arg('--lang') || 'en', theme = arg('--theme') || 'light', only = arg('--only'), shots = arg('--shots');
const dIdx = process.argv.indexOf('--design'), design = dIdx > 0 ? {id: process.argv[dIdx + 1], spec: JSON.parse(process.argv[dIdx + 2])} : null;
const VI = /[ạảãầấậẩẫăằắặẳẵẹẻẽềếệểễịỉĩọỏõồốộổỗơờớợởỡụủũưừứựửữỳỵỷỹđĐ]/;
const KEEP_VI = /Trụ Vững|Tiếng Việt|Hà Thành|phở/;           // tên riêng, không phải chữ chưa dịch

const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png'};
const server = http.createServer((q, s) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(s);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/game/index.html`;
  const all = require('../levels.js');
  const pick = only ? all.filter(l => only.split(',').some(o => l.id === o || l.course === o)) : all;
  const ids = (design ? all.filter(l => l.id === design.id) : pick).map(l => l.id);
  if (shots) fs.mkdirSync(shots, {recursive: true});
  const b = await chromium.launch(), errs = [], viLeft = new Set(), out = [];
  const ctx = await b.newContext({viewport: {width: 1366, height: 900}, deviceScaleFactor: 1});
  await ctx.addInitScript(([allIds, lang, theme]) => {
    localStorage.setItem('clf-lang', lang); localStorage.setItem('clf-theme', theme);
    if (!localStorage.getItem('truvung-aws.v1')) localStorage.setItem('truvung-aws.v1', JSON.stringify({lv: 0, designs: {}, stars: {}, tries: Object.fromEntries(allIds.map(i => [i, 3])), hints: {},
      ui: {open: {brief: true, pal: true, lvls: false, help: false}, pos: {}, coach: true}}));
  }, [all.map(l => l.id), lang, theme]);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(`${p.url().split('#')[1]}: PAGE ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') errs.push(`${p.url().split('#')[1]}: CONSOLE ${m.text()}`); });
  const scanVi = async where => { if (lang !== 'en') return;
    (await p.evaluate(() => document.body.innerText)).split('\n').filter(x => VI.test(x) && !KEEP_VI.test(x)).forEach(x => viLeft.add(`${where}: ${x.slice(0, 100)}`)); };
  for (const id of ids) {
    await p.goto(base + '#play-' + id); await p.waitForSelector('.topbar');
    if (!(await p.isVisible('.brief'))) await p.click('.dock button >> nth=0');
    await scanVi(id);
    if (shots) await p.locator('.panel[data-p="brief"]').screenshot({path: path.join(shots, `${id}-brief.png`)});
    if (design) {
      // dựng thiết kế bằng đúng hàm của game rồi nạp vào bảng
      await p.evaluate(([id, spec]) => { const TV = window.TV, l = TV.LEVELS.find(x => x.id === id), S = JSON.parse(localStorage.getItem('truvung-aws.v1'));
        S.designs[id] = TV.answerDesign(l, spec); localStorage.setItem('truvung-aws.v1', JSON.stringify(S)); }, [id, design.spec]);
      await p.reload(); await p.waitForSelector('.topbar');
    } else { await p.click('.brief .btn.pink'); await p.click('.float.ans .btn.go'); }
    await p.click('.topbar .btn.go'); await p.waitForTimeout(150);
    await p.click('.topbar .skip'); await p.waitForSelector('.float.res');
    const stars = await p.locator('.float.res .stars span:not(.off)').count();
    const res = (await p.locator('.float.res').innerText()).replace(/\s+/g, ' ');
    await scanVi(id + ' result');
    if (shots) await p.locator('.float.res').screenshot({path: path.join(shots, `${id}-result.png`)});
    out.push({id, stars, res: res.slice(0, 220)});
  }
  for (const o of out) console.log(`${o.stars === 3 ? ' ' : '✗'} ${o.id.padEnd(26)} ${o.stars}★  ${design ? o.res : ''}`);
  const notThree = out.filter(o => o.stars < 3);
  console.log(`\n${out.length} level(s) played (${lang}, ${theme}); ${design ? 'custom design' : notThree.length ? notThree.length + ' answer(s) below 3★' : 'every answer 3★'}`);
  if (viLeft.size) console.log('Vietnamese text left in English:\n  ' + [...viLeft].join('\n  '));
  console.log(errs.length ? 'Errors:\n  ' + errs.join('\n  ') : 'No page or console errors');
  await b.close(); server.close();
  process.exit(errs.length || (!design && notThree.length) ? 1 : 0);
})();
