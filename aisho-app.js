/* まいにち占い箱 相性診断ページの画面制御
 * aisho.js（MAINICHI_AISHO）・seitan.js（誕生数の計算）・daily.js（日付ユーティリティ）に依存する。
 * 入力された生年月日は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var aisho = window.MAINICHI_AISHO;
  var daily = window.MAINICHI_DAILY;
  var extras = window.MAINICHI_EXTRAS;

  var input1 = document.getElementById('birthdate1');
  var input2 = document.getElementById('birthdate2');
  var errorEl = document.getElementById('aisho-error');
  var resultEl = document.getElementById('aisho-result');

  var today = daily.localDateString(new Date());
  [input1, input2].forEach(function (el) {
    el.max = today;
    el.min = aisho.MIN_YEAR + '-01-01';
  });

  function numberLabel(p) {
    return p.master ? p.number + '（組み合わせでは' + p.base + '）' : String(p.number);
  }

  document.getElementById('aisho-form').addEventListener('submit', function (ev) {
    ev.preventDefault(); // 送信はしない（画面内で計算するだけ）
    var r = aisho.compute(input1.value, input2.value, today);
    if (!r.ok) {
      errorEl.textContent = (r.who === 1 ? '1人目：' : '2人目：') +
        (aisho.ERROR_MESSAGES[r.reason] || aisho.ERROR_MESSAGES.format);
      errorEl.hidden = false;
      resultEl.hidden = true;
      (r.who === 1 ? input1 : input2).focus();
      return;
    }
    errorEl.hidden = true;

    var p = r.pair;
    document.getElementById('aisho-pair').textContent = p.a + '×' + p.b;
    document.getElementById('aisho-title').textContent = p.relationInfo.title;
    document.getElementById('aisho-steps').textContent =
      '1人目の誕生数：' + numberLabel(r.first) + '／2人目の誕生数：' + numberLabel(r.second) +
      '／ふたりの数：' + p.a + '+' + p.b + ' → ' + p.relation;
    document.getElementById('aisho-master').hidden = !(r.first.master || r.second.master);
    extras.setLeadText(document.getElementById('aisho-text'), p.text);
    extras.setLeadText(document.getElementById('aisho-next'), p.next);
    extras.setLeadText(document.getElementById('aisho-next-care'), aisho.NEXT_STEP_CARE);
    // 第4次改修：役回り・過ごし方・ラッキー提案・背景（表示のみ。計算は compute の結果をそのまま使う）
    extras.setLeadText(document.getElementById('aisho-role1'), '1人目（数' + p.a + '）：' + aisho.ROLES[p.a]);
    extras.setLeadText(document.getElementById('aisho-role2'), '2人目（数' + p.b + '）：' + aisho.ROLES[p.b]);
    var rd = aisho.RELATION_DETAILS[p.relation];
    extras.setLeadText(document.getElementById('aisho-scene'), rd.scene);
    extras.fillLucky(document.getElementById('aisho-lucky'), rd.lucky);
    document.getElementById('aisho-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('aisho-about').textContent = aisho.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('aisho-retry').addEventListener('click', function () {
    input1.value = '';
    input2.value = '';
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
    input1.focus();
  });
})();
