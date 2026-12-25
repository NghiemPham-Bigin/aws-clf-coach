/* Trụ Vững · AWS — gom màn chơi của năm chứng chỉ: levels/clf.js, saa.js, dva.js, soa.js, sap.js (mỗi file một khoá, kèm bản đồ STUDY của khoá).
   course: 'clf' (CLF-C02), 'saa' (SAA-C03), 'dva' (DVA-C02), 'soa' (SOA-C03) hoặc 'sap' (SAP-C02); day = ngày học liên quan trong khoá. Đáp án được kiểm bằng test/check-levels.js. */
(function (root) {
  const ORDER = ['clf', 'saa', 'dva', 'soa', 'sap'];
  const node = typeof module !== 'undefined' && module.exports;
  const parts = node ? ORDER.map(c => require('./levels/' + c + '.js')) : ORDER.map(c => (root.TV_COURSES || []).find(p => p.course === c)).filter(Boolean);
  const L = parts.flatMap(p => p.levels);
  const STUDY = Object.fromEntries(parts.map(p => [p.course, p.study]));
  /* Bài cần học trước: ngày học của màn, rồi các ngày dạy từng khối, cài đặt và sự cố mà đáp án và màn dùng.
     study = [{ day, by: [khoá] }], khoá là loại khối, tên cài đặt hoặc tên sự cố. Kiểm bằng test/check-levels.js. */
  const MAX_STUDY = 8;
  for (const l of L) {
    const map = STUDY[l.course], by = new Map([[l.day, ['main']]]);
    const add = (key, days) => [].concat(days == null ? [] : days).forEach(d => { if (!by.has(d)) by.set(d, []); const k = by.get(d); if (!k.includes(key) && !k.includes('main')) k.push(key); });
    for (const spec of l.answer[0]) {
      const [, type, props = ''] = spec.split(':');
      add(type, map[type]);
      for (const kv of props.split(',').filter(Boolean)) {
        const [k, v] = kv.split('=');
        if (k === 'asg' && v === 'true') add('asg', map.asg);
        else if (k === 'zone' && v === 'AB') add('zone', map.zone);
        else if (k === 'buy' && v !== 'od') add('buy', map.buy);
        else if (k === 'tier' && type === 'app') add('tier', map.tier);
        else if (['standby', 'conc', 'pc', 'mem', 'mode', 'policy'].includes(k)) add(k, map[k]);
      }
    }
    for (const e of l.events) add(e.e, map[e.e]);
    if (l.rules.some(r => r.m === 'cost')) add('cost', map.cost);
    const rest = [...by.keys()].filter(d => d !== l.day).sort((a, b) => a - b);
    l.study = [l.day, ...rest].slice(0, MAX_STUDY).map(day => ({ day, by: by.get(day) }));
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.TV.addLevels(L);
})(this);
