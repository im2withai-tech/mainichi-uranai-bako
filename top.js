/* まいにち占い箱 トップページの画面制御
 * - 今日のひとこと（daily.js / MAINICHI_DAILY）：端末のローカル日付で選ぶ。保存・送信はしない。
 * - 8タイプ一覧（shelf.js / MAINICHI_SHELF）
 */
(function () {
  'use strict';

  var daily = window.MAINICHI_DAILY;
  var today = daily.localDateString(new Date());
  var msg = daily.pickForDate(today);

  if (msg) {
    document.getElementById('daily-date').textContent = daily.formatJa(today);
    document.getElementById('daily-item').textContent = '今日の道具：' + msg.item;
    document.getElementById('daily-text').textContent = msg.text;
    document.getElementById('daily-note').textContent = daily.NOTE;
    document.getElementById('daily').hidden = false;
  }

  window.MAINICHI_SHELF.render(document.getElementById('type-shelf'), window.DOGUBAKO_DATA);
})();
