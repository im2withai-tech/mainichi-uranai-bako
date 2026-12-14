/* まいにち占い箱 タロット1枚引きページの画面制御
 * tarot.js（MAINICHI_TAROT）と daily.js（日付ユーティリティ）に依存する。
 * 端末のローカル日付で選ぶ。個人データは使わず、保存・送信はしない。文はすべて textContent で入れる。
 */
(function () {
  'use strict';

  var tarot = window.MAINICHI_TAROT;
  var daily = window.MAINICHI_DAILY;

  var today = daily.localDateString(new Date());
  var card = tarot.pickForDate(today);

  if (card) {
    document.getElementById('tarot-date').textContent = '（' + daily.formatJa(today) + '）';
    document.getElementById('tarot-no').textContent = String(card.no);
    document.getElementById('tarot-name').textContent = card.name;
    document.getElementById('tarot-theme').textContent = 'テーマ：' + card.theme;
    var nameNote = document.getElementById('tarot-name-note');
    nameNote.textContent = card.nameNote;
    nameNote.hidden = !card.nameNote;
    document.getElementById('tarot-text').textContent = card.text;
    document.getElementById('tarot-scene').textContent = card.scene;
    document.getElementById('tarot-care').textContent = card.care;
    document.getElementById('tarot-how').textContent = '※' + tarot.HOW_NOTE;
    document.getElementById('tarot-about').textContent = tarot.ABOUT;
    document.getElementById('tarot-diff').textContent = tarot.DIFF_NOTE;
    document.getElementById('tarot-result').hidden = false;
  }

  // 22枚の一覧（番号・名前・テーマ）
  var listEl = document.getElementById('tarot-list');
  tarot.CARDS.forEach(function (c) {
    var item = document.createElement('div');
    item.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = c.no + '　' + c.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = 'テーマ：' + c.theme;
    body.appendChild(name);
    body.appendChild(tag);
    item.appendChild(body);
    listEl.appendChild(item);
  });
})();
