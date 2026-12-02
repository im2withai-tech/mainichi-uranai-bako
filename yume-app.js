/* まいにち占い箱 夢占い辞典ページの画面制御
 * yume.js（MAINICHI_YUME）に依存する。入力された言葉は画面の中で絞り込みに使うだけで、保存・送信しない。
 */
(function () {
  'use strict';

  var yume = window.MAINICHI_YUME;
  var extras = window.MAINICHI_EXTRAS;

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
      // 第4次改修：もうひとつの楽しみ方・ラッキー提案（表示のみ）
      var more = document.createElement('p');
      more.className = 'line-more';
      more.textContent = e.more;
      card.appendChild(more);
      (e.lucky || []).forEach(function (it) {
        var lk = document.createElement('p');
        lk.className = 'line-more';
        lk.appendChild(extras.kindLabel(it.kind, document));
        lk.appendChild(document.createTextNode(it.text));
        card.appendChild(lk);
      });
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

  document.getElementById('yume-lucky-note').textContent = extras.LUCKY_NOTE;
  document.getElementById('yume-about').textContent = yume.ABOUT;

  render();
})();
