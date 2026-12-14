/* まいにち占い箱 「結果をコピー」
 * - buildShareText(type)：性格タイプ診断のコピー文面を作る（DOM 非依存・Node でテスト可能）
 * - buildTarotShareText(card, dateLabel)：タロット1枚引きのコピー文面（2026-12-14 追加）
 * - copyText(text)：クリップボードへコピー。navigator.clipboard が使えない環境
 *   （file:// で開いた場合や古いブラウザなど）では textarea＋execCommand で代替する。
 * 外部への送信はしない。コピー先をどう使うかは利用者に任せる。
 */
(function (global) {
  'use strict';

  var SITE_NAME = 'まいにち占い箱';

  function buildShareText(type) {
    return [
      '【' + SITE_NAME + '｜性格タイプ診断】',
      'わたしのメインタイプは「' + type.name + '」',
      type.tagline,
      'ひとことヒント：' + type.hint,
      '※楽しむための娯楽診断です（AIを使って作成）。'
    ].join('\n');
  }

  /* タロット1枚引き（2026-12-14 結果画面の読みやすさで追加。型は性格タイプ診断と同じ）
   * card：tarot.js のカード（no / name / theme / text）。dateLabel は「2026年12月14日（月）」等、無くてもよい。 */
  function buildTarotShareText(card, dateLabel) {
    var lines = ['【' + SITE_NAME + '｜タロット1枚引き】'];
    lines.push((dateLabel ? dateLabel + 'の' : '今日の') + 'カードは「' + card.no + ' ' + card.name + '」');
    lines.push('テーマ：' + card.theme);
    lines.push('カードからのひとこと：' + card.text);
    lines.push('※楽しむための娯楽コンテンツです（AIを使って作成）。');
    return lines.join('\n');
  }

  function legacyCopy(text) {
    if (typeof document === 'undefined') return false;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length); // iOS Safari 向け
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  /* 成功なら true、失敗なら false で解決する Promise を返す */
  function copyText(text) {
    var nav = global.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function' && global.isSecureContext) {
      return nav.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  var api = { SITE_NAME: SITE_NAME, buildShareText: buildShareText, buildTarotShareText: buildTarotShareText, copyText: copyText };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_SHARE = api;
})(typeof window !== 'undefined' ? window : globalThis);
