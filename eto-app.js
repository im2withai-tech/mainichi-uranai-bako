/* まいにち占い箱 干支占いページの画面制御
 * eto.js（MAINICHI_ETO）・seitan.js（入力チェック）・daily.js（日付ユーティリティ）に依存する。
 * 入力された生年月日は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var eto = window.MAINICHI_ETO;
  var daily = window.MAINICHI_DAILY;
  var extras = window.MAINICHI_EXTRAS;

  var inputEl = document.getElementById('birthdate');
  var errorEl = document.getElementById('eto-error');
  var resultEl = document.getElementById('eto-result');

  var today = daily.localDateString(new Date());
  inputEl.max = today;
  inputEl.min = eto.MIN_YEAR + '-01-01';

  // 十二支の一覧
  var listEl = document.getElementById('eto-list');
  eto.ETO.forEach(function (e) {
    var card = document.createElement('div');
    card.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = e.kanji + '（' + e.yomi + '）';
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = e.animal;
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function showError(reason) {
    errorEl.textContent = eto.ERROR_MESSAGES[reason] || eto.ERROR_MESSAGES.format;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  document.getElementById('eto-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = eto.compute(inputEl.value, today);
    if (!r.ok) {
      showError(r.reason);
      inputEl.focus();
      return;
    }
    errorEl.hidden = true;

    document.getElementById('eto-kanji').textContent = r.eto.kanji;
    document.getElementById('eto-name').textContent = r.eto.kanji + '（' + r.eto.yomi + '）';
    document.getElementById('eto-year').textContent = r.year + '年生まれ（1月1日区切りの暦年で判定）';
    extras.setLeadText(document.getElementById('eto-text'), r.eto.text);
    document.getElementById('eto-current-year').textContent = String(r.currentYear);
    extras.setLeadText(document.getElementById('eto-year-theme'), r.yearTheme);
    document.getElementById('eto-theme-note').textContent = eto.THEME_NOTE;
    // 第4次改修：観点分け・ラッキー提案・はじめの一歩・この占いについて（表示のみ。
    // はじめの一歩は、既存の yearThemeIndex が選んだ番号の YEAR_STEPS を出すだけ）
    extras.setLeadText(document.getElementById('eto-relations'), r.eto.relations);
    extras.setLeadText(document.getElementById('eto-work'), r.eto.work);
    extras.fillLucky(document.getElementById('eto-lucky'), r.eto.lucky);
    document.getElementById('eto-lucky-note').textContent = extras.LUCKY_NOTE;
    extras.setLeadText(document.getElementById('eto-year-step'), eto.YEAR_STEPS[eto.yearThemeIndex(r.currentYear, r.index)]);
    document.getElementById('eto-about').textContent = eto.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('eto-retry').addEventListener('click', function () {
    inputEl.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    inputEl.focus();
  });
})();
