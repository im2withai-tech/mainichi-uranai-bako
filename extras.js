/* まいにち占い箱 結果の追加項目の共通部品（2026-12-02 第4次改修）
 * - ラッキー提案（ラッキーフード／アイテム／アクション／カラー）の箇条を描く。
 * - 文はすべて textContent で入れる（HTML として解釈しない）。
 * - 判定・計算には一切かかわらない。表示だけの部品。保存・送信はしない。
 * ブラウザでは window.MAINICHI_EXTRAS、Node では module.exports として読み込める。
 */
(function (global) {
  'use strict';

  // ラッキー提案の欄に添える固定の注記（効能をうたわない・楽しみとしての提案であることの明記）
  var LUCKY_NOTE = '※ラッキー提案は、毎日をちょっと楽しくするための遊びの提案です。何かの働きや結果を約束するものではありません。';

  /* 種類名（ラッキーフード等）の見出し。「：」を付け、.lucky-kind（独立した行・太字）で描く */
  function kindLabel(kind, doc) {
    var d = doc || global.document;
    var el = d.createElement('span');
    el.className = 'lucky-kind';
    el.textContent = kind + '：';
    return el;
  }

  /* items：[{ kind: 'ラッキーフード', text: '…' }, …] を ul（.lucky-list）に描く */
  function fillLucky(listEl, items, doc) {
    var d = doc || global.document;
    listEl.textContent = '';
    (items || []).forEach(function (it) {
      var li = d.createElement('li');
      li.appendChild(kindLabel(it.kind, d));
      li.appendChild(d.createTextNode(it.text));
      listEl.appendChild(li);
    });
  }

  /* id → textContent を、要素があるものだけ入れる */
  function setTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  var api = { LUCKY_NOTE: LUCKY_NOTE, kindLabel: kindLabel, fillLucky: fillLucky, setTexts: setTexts };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_EXTRAS = api;
})(typeof window !== 'undefined' ? window : globalThis);
