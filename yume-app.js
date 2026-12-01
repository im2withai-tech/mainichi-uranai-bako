/* まいにち占い箱 夢占い辞典ページの画面制御
 * yume.js（MAINICHI_YUME）に依存する。入力された言葉は画面の中で絞り込みに使うだけで、保存・送信しない。
 */
(function () {
  'use strict';

  var yume = window.MAINICHI_YUME;

  var inputEl = document.getElementById('yume-q');
  var listEl = document.getElementById('yume-list');
  var countEl = document.getElementById('yume-count');
  var emptyEl = document.getElementById('yume-empty');

  function render() {
    var q = inputEl.value;
    var hits = yume.search(q);
    listEl.textContent = '';
    hits.forEach(function (e) {
      var card = document.createElement('div');
      card.className = 'line-card';
      var name = document.createElement('p');
      name.className = 'line-name';
      name.appendChild(document.createTextNode(e.word));
      var yomi = document.createElement('span');
      yomi.className = 'yomi';
      yomi.textContent = e.yomi;
      name.appendChild(yomi);
      var desc = document.createElement('p');
      desc.className = 'line-desc';
      desc.textContent = e.text;
      card.appendChild(name);
      card.appendChild(desc);
      listEl.appendChild(card);
    });
    var filtered = yume.normalize(q) !== '';
    countEl.textContent = filtered
      ? '見つかったキーワード：' + hits.length + '件'
      : 'すべてのキーワード：' + hits.length + '件';
    emptyEl.hidden = hits.length > 0;
  }

  inputEl.addEventListener('input', render);
  document.getElementById('yume-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で絞り込むだけ）
    render();
  });

  render();
})();
