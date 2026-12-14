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
  var extras = window.MAINICHI_EXTRAS;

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
    extras.setLeadText(document.getElementById('seiza-text'), r.sign.text);
    document.getElementById('seiza-theme-date').textContent = '（' + daily.formatJa(today) + '）';
    extras.setLeadText(document.getElementById('seiza-theme'), r.theme);
    // 決め方の注記は1か所にまとめる（テーマの注記＋決め方・明日は別・天体計算ではないこと）
    document.getElementById('seiza-theme-note').textContent = seiza.THEME_NOTE + seiza.HOW_NOTE;
    // 第4次改修：観点分け・ラッキー提案・決め方・この占いについて（表示のみ。
    // 今日の追加項目は、既存の themeIndex が選んだ番号の THEME_DETAILS を出すだけ）。
    // 品質審査1回目の指摘で、ラッキー提案は「今日のラッキー提案」の1か所に寄せた（星座ごとの固定の提案は表示しない）
    extras.setLeadText(document.getElementById('seiza-relations'), r.sign.relations);
    extras.setLeadText(document.getElementById('seiza-work'), r.sign.work);
    var td = seiza.THEME_DETAILS[seiza.themeIndex(today, r.index)];
    extras.setLeadText(document.getElementById('seiza-today-people'), td.people);
    extras.setLeadText(document.getElementById('seiza-today-work'), td.work);
    extras.fillLucky(document.getElementById('seiza-today-lucky'), td.lucky);
    document.getElementById('seiza-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('seiza-about').textContent = seiza.ABOUT;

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
