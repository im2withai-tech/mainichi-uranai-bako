/* まいにち占い箱 結果の追加項目の共通部品（2026-12-02 第4次改修）
 * - ラッキー提案（ラッキーフード／アイテム／アクション／カラー）を1〜2行に圧縮して描く。
 * - 結果画面の作り直し（2026-12-14 v2）：各セクションは要点の第1文だけを初期表示し、
 *   残りは details（「もっと読む」）に畳む。第1文全体の太字・金色強調は廃止した
 *   （健の指摘「文字が多く、見た目がキモい」への対応）。
 * - v3（同日）：静かすぎる画面へ視線誘導を少しだけ足す。本文では引用句「…」
 *   （無ければ数字表現）を1セクション1か所・数語だけ span.kw で金色にし、
 *   ラッキー提案の種類名も金色ラベルにする。文そのものは変えない。
 *   文そのものは一字も変えず、textContent／createTextNode で入れる（HTML として解釈しない）。
 * - 判定・計算には一切かかわらない。表示だけの部品。保存・送信はしない。
 * ブラウザでは window.MAINICHI_EXTRAS、Node では module.exports として読み込める。
 */
(function (global) {
  'use strict';

  // ラッキー提案の欄に添える固定の注記（効能をうたわない・楽しみとしての提案であることの明記）
  var LUCKY_NOTE = '※ラッキー提案は、毎日をちょっと楽しくするための遊びの提案です。何かの働きや結果を約束するものではありません。';

  /* 種類名（ラッキーフード等）の見出し。「：」を付け、.lucky-kind で描く（折りたたみ内の全文用） */
  function kindLabel(kind, doc) {
    var d = doc || global.document;
    var el = d.createElement('span');
    el.className = 'lucky-kind';
    el.textContent = kind + '：';
    return el;
  }

  /* 「もっと読む」の折りたたみ（details.result-more）を作る。中身は呼び出し側が足す */
  function moreDetails(doc) {
    var d = doc || global.document;
    var details = d.createElement('details');
    details.className = 'result-more';
    var summary = d.createElement('summary');
    summary.textContent = 'もっと読む';
    details.appendChild(summary);
    return details;
  }

  /* items：[{ kind: 'ラッキーフード', text: '…' }, …] を .lucky-list（div）に描く。
   * 初期表示は「フード：…」「アクション：…」の1〜2行（種類名の「ラッキー」は見出しと
   * 重なるので省き、各提案は第1文だけ）。第2文以降がある提案は、全文を
   * 「もっと読む」の折りたたみに残す（文は一字も変えない）。 */
  function fillLucky(listEl, items, doc) {
    var d = doc || global.document;
    listEl.textContent = '';
    var list = items || [];
    var compact = d.createElement('p');
    compact.className = 'lucky-compact';
    list.forEach(function (it) {
      var parts = splitFirstSentence(it.text);
      var first = (parts.lead || parts.rest).replace(/。$/, '');
      var line = d.createElement('span');
      line.className = 'lucky-line';
      var label = d.createElement('span');
      label.className = 'lucky-kind';
      label.textContent = String(it.kind).replace(/^ラッキー/, '') + '：';
      line.appendChild(label);
      line.appendChild(d.createTextNode(first));
      compact.appendChild(line);
    });
    listEl.appendChild(compact);
    var hasRest = list.some(function (it) { return splitFirstSentence(it.text).lead !== ''; });
    if (hasRest) {
      var details = moreDetails(d);
      var ul = d.createElement('ul');
      ul.className = 'lucky-full';
      list.forEach(function (it) {
        var li = d.createElement('li');
        li.appendChild(kindLabel(it.kind, d));
        li.appendChild(d.createTextNode(it.text));
        ul.appendChild(li);
      });
      details.appendChild(ul);
      listEl.appendChild(details);
    }
  }

  /* id → textContent を、要素があるものだけ入れる */
  function setTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  /* 第1文と残りに分ける。
   * - 「。」 「！」 「？」 のうち、引用（「」『」）の外にある最初の文末で分ける。
   *   引用の中の文末（例：「今日中に返事する」と置く）では切らない。
   * - 文が1つだけ（残りが無い）ときは lead を空にする。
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

  /* 本文中のキーワード1か所を探す（v3）：引用句「…」『…』（中身2〜14字）を優先し、
   * 無ければ数字表現（「1つ」「月に一度」等）。見つからなければ null。
   * 1セクションにつき最大1か所・数語だけ色付けし、前版のような金色過多に戻さない。 */
  function findKeyword(text) {
    var t = typeof text === 'string' ? text : '';
    var m = t.match(/[「『][^」』]{2,14}[」』]/);
    if (!m) m = t.match(/(?:月に|週に)一度|\d+(?:つ|個|日|分|回|ページ目?|％|%)/);
    if (!m) return null;
    return { start: m.index, end: m.index + m[0].length, word: m[0] };
  }

  /* text を parent に入れ、キーワード1か所だけ span.kw で包む。
   * textContent の合計は元の text と一字一句同じ（innerHTML は使わない）。 */
  function appendHighlighted(parent, text, doc) {
    var d = doc || global.document;
    var kw = findKeyword(text);
    if (!kw) {
      parent.appendChild(d.createTextNode(text));
      return false;
    }
    if (kw.start > 0) parent.appendChild(d.createTextNode(text.slice(0, kw.start)));
    var span = d.createElement('span');
    span.className = 'kw';
    span.textContent = kw.word;
    parent.appendChild(span);
    if (kw.end < text.length) parent.appendChild(d.createTextNode(text.slice(kw.end)));
    return true;
  }

  /* 結果セクションの本文を入れる（v2／v3）：第1文だけを通常の文字で初期表示し、
   * 残りの文は details（「もっと読む」）に畳む。強調はキーワード数語の金色だけ（v3）。
   * 1文だけのときはそのまま全文を出す。innerHTML は使わないので、
   * 文に < や & があってもそのまま表示される。畳んだら true を返す。
   * 受け取る要素は div（details を中に入れるため p にはしない）。 */
  function setLeadText(el, text, doc) {
    if (!el) return false;
    var d = doc || global.document;
    var parts = splitFirstSentence(text);
    el.textContent = '';
    if (!parts.lead) {
      appendHighlighted(el, parts.rest, d);
      return false;
    }
    var lead = d.createElement('p');
    lead.className = 'result-lead';
    appendHighlighted(lead, parts.lead, d);
    el.appendChild(lead);
    var details = moreDetails(d);
    var rest = d.createElement('p');
    rest.className = 'result-rest';
    appendHighlighted(rest, parts.rest, d);
    details.appendChild(rest);
    el.appendChild(details);
    return true;
  }

  /* id → 結果本文（setLeadText）を、要素があるものだけ入れる */
  function setLeadTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) setLeadText(el, map[id], d);
    });
  }

  var api = {
    LUCKY_NOTE: LUCKY_NOTE, kindLabel: kindLabel, fillLucky: fillLucky, setTexts: setTexts,
    splitFirstSentence: splitFirstSentence, findKeyword: findKeyword, appendHighlighted: appendHighlighted,
    setLeadText: setLeadText, setLeadTexts: setLeadTexts,
    moreDetails: moreDetails
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_EXTRAS = api;
})(typeof window !== 'undefined' ? window : globalThis);
