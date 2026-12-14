/* まいにち占い箱 血液型タイプ診断ページの画面制御（2026-12-07）
 * ketsueki.js（MAINICHI_KETSUEKI）・extras.js（MAINICHI_EXTRAS）に依存する。
 * 判定は ketsueki.js の computeResult のみで行う。color-app.js・henshin-app.js と同じ作り。実際の血液型はたずねない（入力欄を作らない）。
 * 回答は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var ketsueki = window.MAINICHI_KETSUEKI;
  var extras = window.MAINICHI_EXTRAS;

  var formEl = document.getElementById('ketsueki-form');
  var errorEl = document.getElementById('ketsueki-error');
  var resultEl = document.getElementById('ketsueki-result');

  function syncChecked(scope) {
    var labels = scope.querySelectorAll('.choice');
    for (var i = 0; i < labels.length; i++) {
      var input = labels[i].querySelector('input');
      labels[i].classList.toggle('is-checked', !!(input && input.checked));
    }
  }

  ketsueki.QUESTIONS.forEach(function (q, qi) {
    var fieldset = document.createElement('fieldset');
    fieldset.className = 'question';
    fieldset.id = 'kq-' + qi;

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
      input.name = 'kq' + qi;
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

  // 4タイプの一覧（並びは TYPE_ORDER の順で、優劣の順ではない）
  var listEl = document.getElementById('ketsueki-list');
  ketsueki.TYPE_ORDER.forEach(function (id) {
    var t = ketsueki.TYPES[id];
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
    tag.textContent = t.tagline;
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(dot);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function collectAnswers() {
    return ketsueki.QUESTIONS.map(function (_, qi) {
      var checked = formEl.querySelector('input[name="kq' + qi + '"]:checked');
      return checked ? Number(checked.value) : null;
    });
  }

  document.getElementById('ketsueki-submit').addEventListener('click', function () {
    var r = ketsueki.computeResult(collectAnswers());

    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });

    if (!r.ok) {
      r.missing.forEach(function (qi) {
        document.getElementById('kq-' + qi).classList.add('missing');
      });
      errorEl.textContent = 'まだ答えていない質問があります（' +
        r.missing.map(function (qi) { return 'Q' + (qi + 1); }).join('・') + '）。すべて選んでから「結果を見る」を押してください。';
      errorEl.hidden = false;
      resultEl.hidden = true;
      document.getElementById('kq-' + r.missing[0]).scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      return;
    }
    errorEl.hidden = true;

    var t = ketsueki.TYPES[r.type];
    document.getElementById('ketsueki-card').setAttribute('data-type', t.id);
    extras.setTexts({
      'ketsueki-emblem': t.short,
      'ketsueki-name': t.name,
      'ketsueki-tagline': t.tagline,
      'ketsueki-text': t.text,
      'ketsueki-strength': t.strength,
      'ketsueki-caution': t.caution,
      'ketsueki-people': t.people,
      'ketsueki-hint': t.hint,
      'ketsueki-lucky-note': extras.LUCKY_NOTE,
      'ketsueki-about': ketsueki.ABOUT
    });
    extras.setLeadText(document.getElementById('ketsueki-text'), t.text);
    extras.setLeadText(document.getElementById('ketsueki-strength'), t.strength);
    extras.setLeadText(document.getElementById('ketsueki-caution'), t.caution);
    extras.setLeadText(document.getElementById('ketsueki-people'), t.people);
    extras.setLeadText(document.getElementById('ketsueki-hint'), t.hint);
    extras.fillLucky(document.getElementById('ketsueki-lucky'), t.lucky);

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('ketsueki-retry').addEventListener('click', function () {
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
