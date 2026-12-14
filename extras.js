/* まいにち占い箱 結果の追加項目の共通部品（2026-12-02 第4次改修）
 * - ラッキー提案（ラッキーフード／アイテム／アクション／カラー）の箇条を描く。
 * - 結果画面の読みやすさ（2026-12-14）：要点段落の第1文だけを太字・金色にする表示処理。
 *   文そのものは一字も変えず、textContent／createTextNode で入れる（HTML として解釈しない）。
 * - 判定・計算には一切かかわらない。表示だけの部品。保存・送信はしない。
 * ブラウザでは window.MAINICHI_EXTRAS、Node では module.exports として読み込める。
 */
(function (global) {
  'use strict';

  // ラッキー提案の欄に添える固定の注記（効能をうたわない・楽しみとしての提案であることの明記）
  var LUCKY_NOTE = '※ラッキー提案は、毎日をちょっと楽しくするための遊びの提案です。何かの働きや結果を約束するものではありません。';

  /* 種類名（ラッキーフード等）の見出し。「：」を付け、.lucky-kind（独立した行・太字）で描く */
  function kindLabel(kind, doc) {
    var d = doc || global.document;
    var el = d.createElement('span');
    el.className = 'lucky-kind';
    el.textContent = kind + '：';
    return el;
  }

  /* items：[{ kind: 'ラッキーフード', text: '…' }, …] を ul（.lucky-list）に描く */
  function fillLucky(listEl, items, doc) {
    var d = doc || global.document;
    listEl.textContent = '';
    (items || []).forEach(function (it) {
      var li = d.createElement('li');
      li.appendChild(kindLabel(it.kind, d));
      li.appendChild(d.createTextNode(it.text));
      listEl.appendChild(li);
    });
  }

  /* id → textContent を、要素があるものだけ入れる */
  function setTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  /* 第1文と残りに分ける（2026-12-14 結果画面の読みやすさ）。
   * - 「。」 「！」 「？」 のうち、引用（「」『」）の外にある最初の文末で分ける。
   *   引用の中の文末（例：「今日中に返事する」と置く）では切らない。
   * - 文が1つだけ（残りが無い）ときは lead を空にする。段落全体を太字にしないため。
   * - 返す lead + rest は元の text と一字一句同じ（文意・文言は変えない）。 */
  function splitFirstSentence(text) {
    var t = typeof text === 'string' ? text : '';
    var depth = 0;
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      if (ch === '「' || ch === '『') depth += 1;
      else if (ch === '」' || ch === '』') depth = Math.max(0, depth - 1);
      else if (depth === 0 && (ch === '。' || ch === '！' || ch === '？')) {
        var rest = t.slice(i + 1);
        if (rest.replace(/\s/g, '') !== '') return { lead: t.slice(0, i + 1), rest: rest };
        return { lead: '', rest: t };
      }
    }
    return { lead: '', rest: t };
  }

  /* 要点段落を入れる：第1文だけ <strong class="lead-strong">、残りは通常のテキスト。
   * innerHTML は使わないので、文に < や & があってもそのまま表示される。 */
  function setLeadText(el, text, doc) {
    if (!el) return false;
    var d = doc || global.document;
    var parts = splitFirstSentence(text);
    el.textContent = '';
    if (!parts.lead) {
      el.textContent = parts.rest;
      return false;
    }
    var strong = d.createElement('strong');
    strong.className = 'lead-strong';
    strong.textContent = parts.lead;
    el.appendChild(strong);
    el.appendChild(d.createTextNode(parts.rest));
    return true;
  }

  /* id → 要点段落（setLeadText）を、要素があるものだけ入れる */
  function setLeadTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) setLeadText(el, map[id], d);
    });
  }

  var api = {
    LUCKY_NOTE: LUCKY_NOTE, kindLabel: kindLabel, fillLucky: fillLucky, setTexts: setTexts,
    splitFirstSentence: splitFirstSentence, setLeadText: setLeadText, setLeadTexts: setLeadTexts
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_EXTRAS = api;
})(typeof window !== 'undefined' ? window : globalThis);
