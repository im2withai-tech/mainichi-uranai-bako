/* まいにち占い箱 トップページの画面制御
 * - 今日のひとこと（daily.js / MAINICHI_DAILY）：端末のローカル日付で選ぶ。保存・送信はしない。
 * - 8タイプ一覧（shelf.js / MAINICHI_SHELF）
 */
(function () {
  'use strict';

  var daily = window.MAINICHI_DAILY;
  var now = new Date();
  var today = daily.localDateString(now);

  // 夜空ヒーロー：日付と月齢（実算出）
  document.getElementById('hero-date').textContent = daily.formatJa(today);
  document.getElementById('hero-moon').textContent = window.MAINICHI_MOON.moonAge(now).toFixed(1);
  var msg = daily.pickForDate(today);

  if (msg) {
    document.getElementById('daily-date').textContent = daily.formatJa(today);
    document.getElementById('daily-item').textContent = '今日の道具：' + msg.item;
    document.getElementById('daily-text').textContent = msg.text;
    // 第4次改修：人とのやりとり・ラッキーフード・決め方（表示のみ）
    var extras = window.MAINICHI_EXTRAS;
    document.getElementById('daily-people').textContent = msg.people;
    extras.fillLucky(document.getElementById('daily-lucky'), msg.lucky);
    // 注記は1段にまとめる：娯楽の明記（NOTE）＋決め方（HOW_NOTE）＋ラッキー提案の注記
    document.getElementById('daily-note').textContent =
      daily.NOTE + daily.HOW_NOTE + extras.LUCKY_NOTE.replace(/^※/, '');
    document.getElementById('daily').hidden = false;
  }

  window.MAINICHI_SHELF.render(document.getElementById('type-shelf'), window.DOGUBAKO_DATA);
})();
