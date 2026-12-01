/* まいにち占い箱 今日の一枚ページの画面制御
 * rune.js（MAINICHI_RUNE）と daily.js（日付ユーティリティ）に依存する。
 * 端末のローカル日付で選ぶ。個人データは使わず、保存・送信はしない。
 */
(function () {
  'use strict';

  var rune = window.MAINICHI_RUNE;
  var daily = window.MAINICHI_DAILY;

  var today = daily.localDateString(new Date());
  var card = rune.pickForDate(today);

  if (card) {
    document.getElementById('rune-date').textContent = '（' + daily.formatJa(today) + '）';
    document.getElementById('rune-mark').textContent = card.mark;
    document.getElementById('rune-name').textContent = card.name;
    document.getElementById('rune-theme').textContent = 'テーマ：' + card.theme;
    document.getElementById('rune-text').textContent = card.text;
    document.getElementById('rune-note').textContent = rune.NOTE;
    document.getElementById('rune-result').hidden = false;
  }

  // 12枚の一覧
  var listEl = document.getElementById('rune-list');
  rune.CARDS.forEach(function (c) {
    var item = document.createElement('div');
    item.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = c.mark + '　' + c.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = 'テーマ：' + c.theme;
    body.appendChild(name);
    body.appendChild(tag);
    item.appendChild(body);
    listEl.appendChild(item);
  });
})();
