/* まいにち占い箱 今日の一枚（このサイトのオリジナルカード 12枚）
 * - 名前（和語）と記号（幾何学の記号）は、このサイトで作ったもの。既存のカード占い・文字体系の名前や意味は使わない。
 * - ローカル日付（YYYY-MM-DD）だけをもとに、決定的に1枚選ぶ。同じ日なら全員同じカード。
 * - 選び方：daily.js と同じ方式。1970-01-01 からの日数 n を使い (n × STEP + OFFSET) mod 枚数。
 *   STEP は枚数と互いに素なので、枚数ぶんの日数で全カードが1回ずつ出て、連続する日に同じカードは出ない。
 * - 文体ルール：前向き・「〜かもしれません」「〜もよさそうです」。吉凶、効果の保証、助言（健康・お金・法律）は書かない。
 * 個人データは使わない・保存しない・外部へ送らない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var daily = isNode ? require('./daily.js') : global.MAINICHI_DAILY;

  var CARDS = [
    { name: 'ひかり', mark: '○', theme: '気づく', text: 'ふだん見過ごしている小さなよいところに、目を向けてみる日にしてもよさそうです。' },
    { name: 'しずく', mark: '●', theme: '満たす', text: 'のどがかわく前に水を飲むように、早めにひと休みを入れてみるのもよさそうです。' },
    { name: 'かぜ', mark: '△', theme: '動く', text: '気になっていたことに、軽い気持ちで手をつけてみると、流れが生まれるかもしれません。' },
    { name: 'つぼみ', mark: '▲', theme: '育てる', text: 'まだ形になっていない思いつきを、そっとメモに残しておくのもよさそうです。' },
    { name: 'こみち', mark: '◇', theme: '寄り道', text: '通り過ぎていた場所に、ふと足を止めてみる日にしてもよさそうです。' },
    { name: 'いし', mark: '◆', theme: '支える', text: '自分が大事にしていることを1つ思い出してみると、気持ちが落ち着きやすいかもしれません。' },
    { name: 'まど', mark: '□', theme: 'ながめる', text: '窓枠で景色を切りとるように、目に入るものの中から、気に入った形や色を1つ見つけてみるのもよさそうです。' },
    { name: 'はこ', mark: '■', theme: 'しまう', text: '使い終わったものを元の場所に戻すだけで、気分がすっきりするかもしれません。' },
    { name: 'わ', mark: '◎', theme: 'つながる', text: 'だれかと小さなものを分け合うと、会話がはずみやすいかもしれません。' },
    { name: 'ほし', mark: '☆', theme: '願う', text: '「こうなったらうれしいな」と思うことを、1つ言葉にしてみるのもよさそうです。' },
    { name: 'むすび', mark: '＋', theme: '合わせる', text: '結び目をほどくように、ややこしいことを一つずつ整理してみるのもよさそうです。' },
    { name: 'つき', mark: '◐', theme: 'ひと息', text: '月が見える場所を探して、夜空を少し見上げるひとときを持つのもよさそうです。' }
  ];

  var STEP = 5;   // CARDS.length（12）と互いに素
  var OFFSET = 2;
  var NOTE = '※このサイトのオリジナルカードです。日付をもとに選んだ一枚で、その日の出来事を言い当てたり保証したりするものではありません。';

  var NOTICE =
    'この「今日の一枚」は、楽しむための娯楽コンテンツです。日付をもとに選ぶオリジナルカードのテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  function indexForDate(s) {
    var n = daily.dayNumber(s);
    if (n === null) return null;
    var len = CARDS.length;
    return (((n * STEP + OFFSET) % len) + len) % len;
  }

  function pickForDate(s) {
    var i = indexForDate(s);
    return i === null ? null : CARDS[i];
  }

  var api = {
    CARDS: CARDS,
    NOTE: NOTE,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    indexForDate: indexForDate,
    pickForDate: pickForDate
  };

  if (isNode) {
    module.exports = api;
  }
  global.MAINICHI_RUNE = api;
})(typeof window !== 'undefined' ? window : globalThis);
