/* まいにち占い箱 返信のクセ診断ページの画面制御（2026-12-07）
 * henshin.js（MAINICHI_HENSHIN）・extras.js（MAINICHI_EXTRAS）に依存する。
 * 判定は henshin.js の computeResult のみで行う。color-app.js と同じ作り。
 * 回答は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var henshin = window.MAINICHI_HENSHIN;
  var extras = window.MAINICHI_EXTRAS;

  var formEl = document.getElementById('henshin-form');
  var errorEl = document.getElementById('henshin-error');
  var resultEl = document.getElementById('henshin-result');

  function syncChecked(scope) {
    var labels = scope.querySelectorAll('.choice');
    for (var i = 0; i < labels.length; i++) {
      var input = labels[i].querySelector('input');
      labels[i].classList.toggle('is-checked', !!(input && input.checked));
    }
  }

  henshin.QUESTIONS.forEach(function (q, qi) {
    var fieldset = document.createElement('fieldset');
    fieldset.className = 'question';
    fieldset.id = 'hq-' + qi;

    var legend = document.createElement('legend');
    var num = document.createElement('span');
    num.className = 'q-num';
    num.textContent = 'Q' + (qi + 1);
    legend.appendChild(num);
    legend.appendChild(document.createTextNode(q.text));
    fieldset.appendChild(legend);

    q.choices.forEach(function (choice, ci) {
      var label = document.createElement('label');
      label.className = 'choice';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'hq' + qi;
      input.value = String(ci);
      input.addEventListener('change', function () {
        syncChecked(fieldset);
        fieldset.classList.remove('missing');
      });
      var span = document.createElement('span');
      span.textContent = choice.text;
      label.appendChild(input);
      label.appendChild(span);
      fieldset.appendChild(label);
    });

    formEl.appendChild(fieldset);
  });

  // 4タイプの一覧
  var listEl = document.getElementById('henshin-list');
  henshin.TYPE_ORDER.forEach(function (id) {
    var t = henshin.TYPES[id];
    var card = document.createElement('div');
    card.className = 'shelf-card';
    card.setAttribute('data-type', id);
    var dot = document.createElement('span');
    dot.className = 'emblem';
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = t.short;
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = t.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = t.tagline + '（速さ：' + t.speed + '／温度：' + t.temp + '）';
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(dot);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function collectAnswers() {
    return henshin.QUESTIONS.map(function (_, qi) {
      var checked = formEl.querySelector('input[name="hq' + qi + '"]:checked');
      return checked ? Number(checked.value) : null;
    });
  }

  document.getElementById('henshin-submit').addEventListener('click', function () {
    var r = henshin.computeResult(collectAnswers());

    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });

    if (!r.ok) {
      r.missing.forEach(function (qi) {
        document.getElementById('hq-' + qi).classList.add('missing');
      });
      errorEl.textContent = 'まだ答えていない質問があります（' +
        r.missing.map(function (qi) { return 'Q' + (qi + 1); }).join('・') + '）。すべて選んでから「結果を見る」を押してください。';
      errorEl.hidden = false;
      resultEl.hidden = true;
      document.getElementById('hq-' + r.missing[0]).scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      return;
    }
    errorEl.hidden = true;

    var t = henshin.TYPES[r.type];
    document.getElementById('henshin-card').setAttribute('data-type', t.id);
    extras.setTexts({
      'henshin-emblem': t.short,
      'henshin-name': t.name,
      'henshin-tagline': t.tagline,
      'henshin-axes': '返信の速さ：' + t.speed + '／返信の温度：' + t.temp,
      'henshin-text': t.text,
      'henshin-send': t.send,
      'henshin-receive': t.receive,
      'henshin-hint': t.hint,
      'henshin-lucky-note': extras.LUCKY_NOTE,
      'henshin-about': henshin.ABOUT
    });
    extras.setLeadText(document.getElementById('henshin-text'), t.text);
    extras.setLeadText(document.getElementById('henshin-send'), t.send);
    extras.setLeadText(document.getElementById('henshin-receive'), t.receive);
    extras.setLeadText(document.getElementById('henshin-hint'), t.hint);
    extras.fillLucky(document.getElementById('henshin-lucky'), t.lucky);

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('henshin-retry').addEventListener('click', function () {
    formEl.querySelectorAll('input').forEach(function (i) { i.checked = false; });
    syncChecked(formEl);
    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });
    resultEl.hidden = true;
    errorEl.hidden = true;
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  });
})();
