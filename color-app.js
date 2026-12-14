/* まいにち占い箱 カラー診断ページの画面制御
 * color.js（MAINICHI_COLOR）に依存する。判定は color.js の computeResult のみで行う。
 * 回答は、この画面の中で計算に使うだけで保存・送信しない。
 */
(function () {
  'use strict';

  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var color = window.MAINICHI_COLOR;
  var extras = window.MAINICHI_EXTRAS;

  var formEl = document.getElementById('color-form');
  var errorEl = document.getElementById('color-error');
  var resultEl = document.getElementById('color-result');

  function syncChecked(scope) {
    var labels = scope.querySelectorAll('.choice');
    for (var i = 0; i < labels.length; i++) {
      var input = labels[i].querySelector('input');
      labels[i].classList.toggle('is-checked', !!(input && input.checked));
    }
  }

  color.QUESTIONS.forEach(function (q, qi) {
    var fieldset = document.createElement('fieldset');
    fieldset.className = 'question';
    fieldset.id = 'cq-' + qi;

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
      input.name = 'cq' + qi;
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

  // 6色の一覧
  var listEl = document.getElementById('color-list');
  color.COLOR_ORDER.forEach(function (id) {
    var c = color.COLORS[id];
    var card = document.createElement('div');
    card.className = 'shelf-card';
    card.setAttribute('data-color', id);
    var dot = document.createElement('span');
    dot.className = 'emblem';
    dot.setAttribute('aria-hidden', 'true');
    dot.textContent = c.name;
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = c.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = c.tagline;
    body.appendChild(name);
    body.appendChild(tag);
    card.appendChild(dot);
    card.appendChild(body);
    listEl.appendChild(card);
  });

  function collectAnswers() {
    return color.QUESTIONS.map(function (_, qi) {
      var checked = formEl.querySelector('input[name="cq' + qi + '"]:checked');
      return checked ? Number(checked.value) : null;
    });
  }

  document.getElementById('color-submit').addEventListener('click', function () {
    var r = color.computeResult(collectAnswers());

    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });

    if (!r.ok) {
      r.missing.forEach(function (qi) {
        document.getElementById('cq-' + qi).classList.add('missing');
      });
      errorEl.textContent = 'まだ答えていない質問があります（' +
        r.missing.map(function (qi) { return 'Q' + (qi + 1); }).join('・') + '）。すべて選んでから「結果を見る」を押してください。';
      errorEl.hidden = false;
      resultEl.hidden = true;
      document.getElementById('cq-' + r.missing[0]).scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      return;
    }
    errorEl.hidden = true;

    var c = color.COLORS[r.color];
    document.getElementById('color-card').setAttribute('data-color', c.id);
    document.getElementById('color-emblem').textContent = c.name;
    document.getElementById('color-name').textContent = c.name;
    document.getElementById('color-tagline').textContent = c.tagline;
    extras.setLeadText(document.getElementById('color-text'), c.text);
    extras.setLeadText(document.getElementById('color-hint'), c.hint);
    // 第4次改修：観点分け・ラッキー提案・この診断について（表示のみ）
    extras.setLeadText(document.getElementById('color-people'), c.people);
    extras.setLeadText(document.getElementById('color-alone'), c.alone);
    extras.fillLucky(document.getElementById('color-lucky'), c.lucky);
    document.getElementById('color-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('color-about').textContent = color.ABOUT;

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  });

  document.getElementById('color-retry').addEventListener('click', function () {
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
