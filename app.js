/* まいにち占い箱 診断ページの画面制御
 * data.js（DOGUBAKO_DATA）・logic.js（DOGUBAKO_LOGIC）・shelf.js（MAINICHI_SHELF）・
 * share.js（MAINICHI_SHARE）に依存する。判定は logic.js の computeResult のみで行う。
 */
(function () {
  'use strict';

  // OS の「視差効果を減らす」設定のときは、CSS 側と揃えてスクロールのアニメーションを止める
  function scrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  var data = window.DOGUBAKO_DATA;
  var logic = window.DOGUBAKO_LOGIC;
  var shelf = window.MAINICHI_SHELF;
  var share = window.MAINICHI_SHARE;
  var extras = window.MAINICHI_EXTRAS;

  var formEl = document.getElementById('quiz-form');
  var progressEl = document.getElementById('progress-count');
  var progressBarEl = document.getElementById('progress-bar');
  var errorEl = document.getElementById('quiz-error');
  var resultEl = document.getElementById('result');
  var shelfEl = document.getElementById('type-shelf');
  var copyBtn = document.getElementById('copy-btn');
  var copyStatusEl = document.getElementById('copy-status');
  var copyFallbackEl = document.getElementById('copy-fallback');

  var currentMainId = null;
  var copyTimer = null;

  function renderQuestions() {
    data.QUESTIONS.forEach(function (q, qi) {
      var fieldset = document.createElement('fieldset');
      fieldset.className = 'question';
      fieldset.id = 'q-' + qi;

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
        input.name = 'q' + qi;
        input.value = String(ci);
        input.addEventListener('change', function () {
          syncChecked(fieldset);
          fieldset.classList.remove('missing');
          updateProgress();
        });
        var span = document.createElement('span');
        span.textContent = choice.text;
        label.appendChild(input);
        label.appendChild(span);
        fieldset.appendChild(label);
      });

      formEl.appendChild(fieldset);
    });
  }

  /* :has() 非対応ブラウザ向けに、選択中の選択肢へ .is-checked を付ける */
  function syncChecked(scope) {
    var labels = scope.querySelectorAll('.choice');
    for (var i = 0; i < labels.length; i++) {
      var input = labels[i].querySelector('input');
      labels[i].classList.toggle('is-checked', !!(input && input.checked));
    }
  }

  function collectAnswers() {
    return data.QUESTIONS.map(function (_, qi) {
      var checked = formEl.querySelector('input[name="q' + qi + '"]:checked');
      return checked ? Number(checked.value) : null;
    });
  }

  function updateProgress() {
    var answers = collectAnswers();
    var answered = answers.filter(function (a) { return a !== null; }).length;
    var total = data.QUESTIONS.length;
    progressEl.textContent = answered + ' / ' + total + ' 問 回答済み';
    progressBarEl.style.width = Math.round((answered / total) * 100) + '%';
  }

  function setCopyStatus(text, kind) {
    copyStatusEl.textContent = text;
    copyStatusEl.className = 'copy-status' + (kind ? ' ' + kind : '');
  }

  function resetCopyUi() {
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = null;
    copyBtn.textContent = '結果をコピー';
    copyBtn.disabled = false;
    setCopyStatus('', '');
    copyFallbackEl.hidden = true;
    copyFallbackEl.value = '';
  }

  function showResult(result) {
    var main = data.TYPES[result.main];
    var sub = data.TYPES[result.sub];
    currentMainId = result.main;

    document.getElementById('result-main-card').setAttribute('data-type', main.id);
    // タイプ別の道具アイコン（shelf.js の定数 SVG。emblem の short とは別の要素）
    shelf.setTypeIcon(document.getElementById('result-main-icon'), main.id);
    document.getElementById('result-main-emblem').textContent = main.short;
    document.getElementById('result-main-name').textContent = main.name;
    document.getElementById('result-main-tagline').textContent = main.tagline;
    extras.setLeadText(document.getElementById('result-strengths'), main.strengths);
    extras.setLeadText(document.getElementById('result-pitfalls'), main.pitfalls);
    extras.setLeadText(document.getElementById('result-hint'), main.hint);
    // 第4次改修：観点分け・ラッキー提案・この診断について（表示のみ。判定には関わらない）
    extras.setLeadText(document.getElementById('result-relations'), main.relations);
    extras.setLeadText(document.getElementById('result-work'), main.work);
    extras.fillLucky(document.getElementById('result-lucky'), main.lucky);
    document.getElementById('result-lucky-note').textContent = extras.LUCKY_NOTE;
    document.getElementById('result-about').textContent = data.ABOUT;

    document.getElementById('result-sub-card').setAttribute('data-type', sub.id);
    shelf.setTypeIcon(document.getElementById('result-sub-icon'), sub.id);
    document.getElementById('result-sub-emblem').textContent = sub.short;
    document.getElementById('result-sub-name').textContent = sub.name;
    extras.setLeadText(document.getElementById('result-sub-comment'), sub.subComment);
    document.getElementById('result-close').hidden = !result.closeCall;

    resetCopyUi();
    shelf.markCurrent(shelfEl, main.id);

    resultEl.hidden = false;
    resultEl.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }

  document.getElementById('submit-btn').addEventListener('click', function () {
    var answers = collectAnswers();
    var result = logic.computeResult(data, answers);

    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });

    if (!result.ok) {
      result.missing.forEach(function (qi) {
        document.getElementById('q-' + qi).classList.add('missing');
      });
      errorEl.textContent =
        'まだ答えていない質問があります（あと ' + result.missing.length + ' 問）。全ての質問に答えてから結果を見てください。';
      errorEl.hidden = false;
      document.getElementById('q-' + result.missing[0]).scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
      return;
    }

    errorEl.hidden = true;
    showResult(result);
  });

  copyBtn.addEventListener('click', function () {
    if (!currentMainId) return;
    var text = share.buildShareText(data.TYPES[currentMainId]);
    copyBtn.disabled = true;
    share.copyText(text).then(function (ok) {
      copyBtn.disabled = false;
      if (ok) {
        copyFallbackEl.hidden = true;
        copyBtn.textContent = 'コピーしました';
        setCopyStatus('クリップボードにコピーしました。', 'ok');
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.textContent = '結果をコピー';
          setCopyStatus('', '');
        }, 2500);
      } else {
        // 自動コピーできない環境：文面を表示して手で選べるようにする
        copyFallbackEl.value = text;
        copyFallbackEl.hidden = false;
        copyFallbackEl.focus();
        copyFallbackEl.select();
        setCopyStatus('自動でコピーできませんでした。下の文を長押し（または選択）してコピーしてください。', 'ng');
      }
    });
  });

  document.getElementById('retry-btn').addEventListener('click', function () {
    formEl.reset();
    syncChecked(formEl);
    formEl.querySelectorAll('.question.missing').forEach(function (el) {
      el.classList.remove('missing');
    });
    resultEl.hidden = true;
    errorEl.hidden = true;
    currentMainId = null;
    resetCopyUi();
    shelf.markCurrent(shelfEl, null);
    updateProgress();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  });

  renderQuestions();
  shelf.render(shelfEl, data);
  updateProgress();
})();
