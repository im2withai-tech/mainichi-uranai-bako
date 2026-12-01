/* まいにち占い箱 判定ロジック（DOM非依存・Nodeでもテスト可能）
 * 判定ルール：
 * - 各選択肢は main に +2点、sub に +1点
 * - 最高点がメインタイプ、2番目がサブタイプ
 * - 同点時：+2配点を受けた回数が多い方を優先。それも同数なら、Q1から順に見て
 *   最初に+2配点を受けたタイプを優先する
 * - 全問回答が必須。未回答があれば判定しない（missing を返す）
 */
(function (global) {
  'use strict';

  function computeResult(data, answers) {
    var questions = data.QUESTIONS;
    var order = data.TYPE_ORDER;

    if (!Array.isArray(answers) || answers.length !== questions.length) {
      return { ok: false, missing: questions.map(function (_, i) { return i; }) };
    }
    var missing = [];
    answers.forEach(function (a, i) {
      if (a !== 0 && a !== 1) missing.push(i);
    });
    if (missing.length > 0) {
      return { ok: false, missing: missing };
    }

    var stats = {};
    order.forEach(function (id) {
      stats[id] = { points: 0, mainCount: 0, firstMainIndex: Infinity };
    });

    answers.forEach(function (choiceIndex, qi) {
      var choice = questions[qi].choices[choiceIndex];
      var m = stats[choice.main];
      m.points += 2;
      m.mainCount += 1;
      if (qi < m.firstMainIndex) m.firstMainIndex = qi;
      stats[choice.sub].points += 1;
    });

    var ranking = order.slice().sort(function (a, b) {
      var sa = stats[a];
      var sb = stats[b];
      if (sb.points !== sa.points) return sb.points - sa.points;
      if (sb.mainCount !== sa.mainCount) return sb.mainCount - sa.mainCount;
      if (sa.firstMainIndex !== sb.firstMainIndex) return sa.firstMainIndex - sb.firstMainIndex;
      return order.indexOf(a) - order.indexOf(b);
    });

    var mainId = ranking[0];
    var subId = ranking[1];
    var closeCall = stats[mainId].points - stats[subId].points <= 1;

    return {
      ok: true,
      main: mainId,
      sub: subId,
      closeCall: closeCall,
      ranking: ranking,
      stats: stats
    };
  }

  var api = { computeResult: computeResult };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.DOGUBAKO_LOGIC = api;
})(typeof window !== 'undefined' ? window : globalThis);
