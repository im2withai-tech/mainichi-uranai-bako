/* まいにち占い箱 名前の画数占いページの画面制御
 * kakusu.js（MAINICHI_KAKUSU）に依存する。入力された名前は画面の中で計算に使うだけで、保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var kakusu = window.MAINICHI_KAKUSU;
  var extras = window.MAINICHI_EXTRAS;

  var inputEl = document.getElementById('kakusu-name');
  var errorEl = document.getElementById('kakusu-error');
  var resultEl = document.getElementById('kakusu-result');

  // 画数表（このページで使っている数え方）
  var table = Object.keys(kakusu.STROKES).map(function (ch) { return ch + kakusu.STROKES[ch]; });
  document.getElementById('kakusu-table').textContent =
    'このページの画数表：' + table.join(' ') + '／濁点 +' + kakusu.DAKUTEN + '・半濁点 +' + kakusu.HANDAKUTEN + '・ー ' + kakusu.CHOON;

  document.getElementById('kakusu-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = kakusu.compute(inputEl.value);
    if (!r.ok) {
      var msg = kakusu.ERROR_MESSAGES[r.reason] || kakusu.ERROR_MESSAGES.empty;
      if (r.reason === 'chars' && r.bad && r.bad.length) {
        msg += '（計算できない文字：' + r.bad.slice(0, 5).join('・') + (r.bad.length > 5 ? ' など' : '') + '）';
      }
      errorEl.textContent = msg;
      errorEl.hidden = false;
      resultEl.hidden = true;
      inputEl.focus();
      return;
    }
    errorEl.hidden = true;

    var res = kakusu.RESULTS[r.number];
    var emblem = document.getElementById('kakusu-number');
    emblem.textContent = String(r.number);
    emblem.classList.toggle('master', r.master);
    document.getElementById('kakusu-title').textContent = res.title;
    document.getElementById('kakusu-chars').textContent =
      '画数：' + r.parts.map(function (p) { return p.ch + p.strokes; }).join('・');
    document.getElementById('kakusu-steps').textContent = '計算：' + r.steps.join(' → ');
    document.getElementById('kakusu-master').hidden = !r.master;
    extras.setLeadText(document.getElementById('kakusu-text'), res.text);
    extras.setLeadText(document.getElementById('kakusu-hint'), res.hint);
    // 第4次改修：観点分け・ラッキー提案・この占いについて（表示のみ）
    extras.setLeadText(document.getElementById('kakusu-people'), res.people);
    extras.setLeadText(document.getElementById('kakusu-daily'), res.daily);
    extras.fillLucky(document.getElementById('kakusu-lucky'), res.lucky);
    document.getElementById('kakusu-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('kakusu-about').textContent = kakusu.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('kakusu-retry').addEventListener('click', function () {
    inputEl.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    inputEl.focus();
  });
})();
