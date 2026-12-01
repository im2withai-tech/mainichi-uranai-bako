/* まいにち占い箱 「結果をコピー」
 * - buildShareText(type)：コピーする文面を作る（DOM 非依存・Node でテスト可能）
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

  var api = { SITE_NAME: SITE_NAME, buildShareText: buildShareText, copyText: copyText };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_SHARE = api;
})(typeof window !== 'undefined' ? window : globalThis);
