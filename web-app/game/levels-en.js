/* Trụ Vững AWS: gom bản tiếng Anh của mọi màn từ levels/<khoá>-en.js. */
(function (root) {
  const ORDER = ['clf', 'saa', 'dva', 'soa', 'sap'];
  const node = typeof module !== 'undefined' && module.exports;
  const parts = node ? ORDER.map(c => require('./levels/' + c + '-en.js')) : (root.TV_EN || []);
  const out = { CH: Object.assign({}, ...parts.map(p => p.CH)), T: Object.assign({}, ...parts.map(p => p.T)) };
  if (node) module.exports = out; else root.TV.addText('en', out);
})(this);
