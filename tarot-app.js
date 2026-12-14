/* まいにち占い箱 タロット1枚引きページの画面制御
 * tarot.js（MAINICHI_TAROT）・daily.js（日付ユーティリティ）・
 * extras.js（第1文の強調）・share.js（結果をコピー）に依存する。
 * 端末のローカル日付で選ぶ。個人データは使わず、保存・送信はしない。
 * 文は textContent／extras.setLeadText（textContent 前提）で入れる。
 */
(function () {
  'use strict';

  var tarot = window.MAINICHI_TAROT;
  var daily = window.MAINICHI_DAILY;
  var extras = window.MAINICHI_EXTRAS;
  var share = window.MAINICHI_SHARE;

  var today = daily.localDateString(new Date());
  var card = tarot.pickForDate(today);

  if (card) {
    document.getElementById('tarot-date').textContent = '（' + daily.formatJa(today) + '）';
    document.getElementById('tarot-no').textContent = String(card.no);
    document.getElementById('tarot-name').textContent = card.name;
    document.getElementById('tarot-theme').textContent = 'テーマ：' + card.theme;
    var nameNote = document.getElementById('tarot-name-note');
    nameNote.textContent = card.nameNote;
    nameNote.hidden = !card.nameNote;
    extras.setLeadText(document.getElementById('tarot-text'), card.text);
    extras.setLeadText(document.getElementById('tarot-scene'), card.scene);
    extras.setLeadText(document.getElementById('tarot-care'), card.care);
    document.getElementById('tarot-how').textContent = '※' + tarot.HOW_NOTE;
    document.getElementById('tarot-about').textContent = tarot.ABOUT;
    document.getElementById('tarot-diff').textContent = tarot.DIFF_NOTE;
    document.getElementById('tarot-result').hidden = false;
  }

  // 結果をコピー（2026-12-14 追加。性格タイプ診断 app.js と同じ型）
  var copyBtn = document.getElementById('tarot-copy-btn');
  var copyStatusEl = document.getElementById('tarot-copy-status');
  var copyFallbackEl = document.getElementById('tarot-copy-fallback');
  var copyTimer = null;
  copyBtn.addEventListener('click', function () {
    if (!card) return;
    var text = share.buildTarotShareText(card, daily.formatJa(today));
    copyBtn.disabled = true;
    share.copyText(text).then(function (ok) {
      copyBtn.disabled = false;
      if (ok) {
        copyFallbackEl.hidden = true;
        copyBtn.textContent = 'コピーしました';
        copyStatusEl.textContent = 'クリップボードにコピーしました。';
        copyStatusEl.className = 'copy-status ok';
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.textContent = '結果をコピー';
          copyStatusEl.textContent = '';
          copyStatusEl.className = 'copy-status';
        }, 2500);
      } else {
        copyFallbackEl.value = text;
        copyFallbackEl.hidden = false;
        copyFallbackEl.focus();
        copyFallbackEl.select();
        copyStatusEl.textContent = '自動でコピーできませんでした。下の文を長押し（または選択）してコピーしてください。';
        copyStatusEl.className = 'copy-status ng';
      }
    });
  });

  // 22枚の一覧（番号・名前・テーマ）
  var listEl = document.getElementById('tarot-list');
  tarot.CARDS.forEach(function (c) {
    var item = document.createElement('div');
    item.className = 'shelf-card';
    var body = document.createElement('div');
    body.className = 'shelf-body';
    var name = document.createElement('p');
    name.className = 'shelf-name';
    name.textContent = c.no + '　' + c.name;
    var tag = document.createElement('p');
    tag.className = 'shelf-tag';
    tag.textContent = 'テーマ：' + c.theme;
    body.appendChild(name);
    body.appendChild(tag);
    item.appendChild(body);
    listEl.appendChild(item);
  });
})();
