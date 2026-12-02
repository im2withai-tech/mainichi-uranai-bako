/* まいにち占い箱 星座占いページの画面制御
 * seiza.js（MAINICHI_SEIZA）・seitan.js（入力チェック）・daily.js（日付ユーティリティ）に依存する。
 * 入力された生年月日は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var seiza = window.MAINICHI_SEIZA;
  var daily = window.MAINICHI_DAILY;

  var inputEl = document.getElementById('birthdate');
  var errorEl = document.getElementById('seiza-error');
  var resultEl = document.getElementById('seiza-result');

  var today = daily.localDateString(new Date());
  inputEl.max = today;
  inputEl.min = seiza.MIN_YEAR + '-01-01';

  // 12星座の一覧
  var listEl = document.getElementById('seiza-list');
  seiza.SIGNS.forEach(function (s) {
    var card = document.createElement('div');
    card.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = s.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = seiza.periodText(s);
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function showError(reason) {
    errorEl.textContent = seiza.ERROR_MESSAGES[reason] || seiza.ERROR_MESSAGES.format;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  document.getElementById('seiza-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = seiza.compute(inputEl.value, today);
    if (!r.ok) {
      showError(r.reason);
      inputEl.focus();
      return;
    }
    errorEl.hidden = true;

    // 星座の記号（飾り。aria-hidden）。U+FE0E を付けて絵文字ではなく文字の形で出す
    document.getElementById('seiza-symbol').textContent = r.sign.symbol ? r.sign.symbol + '\uFE0E' : '';
    document.getElementById('seiza-name').textContent = r.sign.name;
    document.getElementById('seiza-period').textContent = r.period;
    document.getElementById('seiza-text').textContent = r.sign.text;
    document.getElementById('seiza-theme-date').textContent = '（' + daily.formatJa(today) + '）';
    document.getElementById('seiza-theme').textContent = r.theme;
    document.getElementById('seiza-theme-note').textContent = seiza.THEME_NOTE;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('seiza-retry').addEventListener('click', function () {
    inputEl.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    inputEl.focus();
  });
})();
