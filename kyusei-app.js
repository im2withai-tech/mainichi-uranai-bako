/* まいにち占い箱 九星気学（本命星）ページの画面制御
 * kyusei.js（MAINICHI_KYUSEI）・seitan.js（入力チェック）・daily.js（日付ユーティリティ）に依存する。
 * 入力された生年月日は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var kyusei = window.MAINICHI_KYUSEI;
  var daily = window.MAINICHI_DAILY;
  var extras = window.MAINICHI_EXTRAS;

  var inputEl = document.getElementById('birthdate');
  var errorEl = document.getElementById('kyusei-error');
  var resultEl = document.getElementById('kyusei-result');

  var today = daily.localDateString(new Date());
  inputEl.max = today;
  inputEl.min = kyusei.MIN_YEAR + '-01-01';

  // 九星の一覧
  var listEl = document.getElementById('kyusei-list');
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (num) {
    var s = kyusei.STARS[num];
    var card = document.createElement('div');
    card.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = num + '　' + s.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = s.yomi;
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function showError(reason) {
    errorEl.textContent = kyusei.ERROR_MESSAGES[reason] || kyusei.ERROR_MESSAGES.format;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  document.getElementById('kyusei-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = kyusei.compute(inputEl.value, today);
    if (!r.ok) {
      showError(r.reason);
      inputEl.focus();
      return;
    }
    errorEl.hidden = true;

    document.getElementById('kyusei-number').textContent = String(r.star);
    document.getElementById('kyusei-name').textContent = r.info.name + '（' + r.info.yomi + '）';
    document.getElementById('kyusei-steps').textContent = '計算：' + r.calcYear + '年 → ' + r.steps.join(' → ');
    var shiftEl = document.getElementById('kyusei-shift');
    shiftEl.textContent = r.shifted
      ? '2月4日より前の生まれなので、立春区切りのルールで前の年（' + r.calcYear + '年）として計算しています。'
      : '';
    shiftEl.hidden = !r.shifted;
    extras.setLeadText(document.getElementById('kyusei-text'), r.info.text);
    extras.setLeadText(document.getElementById('kyusei-hint'), r.info.hint);
    // 第4次改修：観点分け・ラッキー提案・この占いについて（表示のみ）
    extras.setLeadText(document.getElementById('kyusei-relations'), r.info.relations);
    extras.setLeadText(document.getElementById('kyusei-work'), r.info.work);
    extras.fillLucky(document.getElementById('kyusei-lucky'), r.info.lucky);
    document.getElementById('kyusei-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('kyusei-about').textContent = kyusei.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('kyusei-retry').addEventListener('click', function () {
    inputEl.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    inputEl.focus();
  });
})();
