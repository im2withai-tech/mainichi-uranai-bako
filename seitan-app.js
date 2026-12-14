/* まいにち占い箱 誕生日運勢（誕生数）ページの画面制御
 * seitan.js（MAINICHI_SEITAN）と daily.js（日付ユーティリティ）に依存する。
 * 入力された生年月日は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  // OS の「視差効果を減らす」設定のときは、CSS 側と揃えてスクロールのアニメーションを止める
  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var seitan = window.MAINICHI_SEITAN;
  var daily = window.MAINICHI_DAILY;
  var extras = window.MAINICHI_EXTRAS;

  var inputEl = document.getElementById('birthdate');
  var errorEl = document.getElementById('seitan-error');
  var resultEl = document.getElementById('seitan-result');

  var today = daily.localDateString(new Date());
  inputEl.max = today;
  inputEl.min = seitan.MIN_YEAR + '-01-01';

  function showError(reason) {
    errorEl.textContent = seitan.ERROR_MESSAGES[reason] || seitan.ERROR_MESSAGES.format;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  document.getElementById('seitan-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = seitan.lifePath(inputEl.value, today);
    if (!r.ok) {
      showError(r.reason);
      inputEl.focus();
      return;
    }
    errorEl.hidden = true;

    var res = seitan.RESULTS[r.number];
    var emblem = document.getElementById('seitan-number');
    emblem.textContent = String(r.number);
    emblem.classList.toggle('master', r.master);
    document.getElementById('seitan-title').textContent = res.title;
    document.getElementById('seitan-steps').textContent = '計算：' + r.steps.join(' → ');
    document.getElementById('seitan-master').hidden = !r.master;
    extras.setLeadText(document.getElementById('seitan-text'), res.text);
    extras.setLeadText(document.getElementById('seitan-hint'), res.hint);
    // 第4次改修：観点分け・ラッキー提案・この占いについて（表示のみ）
    extras.setLeadText(document.getElementById('seitan-relations'), res.relations);
    extras.setLeadText(document.getElementById('seitan-work'), res.work);
    extras.fillLucky(document.getElementById('seitan-lucky'), res.lucky);
    document.getElementById('seitan-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('seitan-about').textContent = seitan.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('seitan-retry').addEventListener('click', function () {
    inputEl.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    inputEl.focus();
  });
})();
