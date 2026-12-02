/* まいにち占い箱 星座占い：12星座の判定・性格の傾向・今日のテーマ
 * 星座の区切り（このサイトの決め方）：
 *   一般的な西洋占星術の区切りを、毎年同じ日付として使う。
 *   実際の太陽の位置による境目は年によって1日前後ずれることがあるが、ここでは固定の日付で判定する。
 * 今日のテーマ：daily.js と同じ方式。1970-01-01 からの日数 n を使い (n × STEP + OFFSET + 星座の順番) mod 件数。
 *   STEP は件数と互いに素なので、同じ星座で連続する日に同じ文は出ない。同じ日・同じ星座なら全員同じ文。
 * 文案は新規に書いたもの。断定しない・吉凶やランキングをつけない・健康/お金/法律の助言をしない。
 * 入力された生年月日は計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var daily = isNode ? require('./daily.js') : global.MAINICHI_DAILY;
  var seitan = isNode ? require('./seitan.js') : global.MAINICHI_SEITAN;

  // start / end は [月, 日]（両端を含む）
  // symbol は表示用の星座記号（Unicode の占星術記号（黄道十二宮）U+2648〜U+2653）。計算には使わない（2026-12-01 追加）
  var SIGNS = [
    {
      id: 'ohitsuji', name: 'おひつじ座', start: [3, 21], end: [4, 19], symbol: '\u2648',
      text: '思い立ったらまず動いてみる、軽やかな行動力をもっている傾向があるかもしれません。新しいことの最初の一歩を、まわりより先に踏み出す場面もありそうです。'
    },
    {
      id: 'oushi', name: 'おうし座', start: [4, 20], end: [5, 20], symbol: '\u2649',
      text: '自分のペースを大切にしながら、心地よいものをじっくり味わう傾向があるかもしれません。一度決めたことを、落ち着いて続けていける粘り強さもありそうです。'
    },
    {
      id: 'futago', name: 'ふたご座', start: [5, 21], end: [6, 21], symbol: '\u264A',
      text: '気になったことをすぐに調べたり、人と話したりして、情報を軽やかにつなげる傾向があるかもしれません。いくつかのことを同時に楽しめる器用さもありそうです。'
    },
    {
      id: 'kani', name: 'かに座', start: [6, 22], end: [7, 22], symbol: '\u264B',
      text: '身近な人の様子によく気がつき、居心地のよい場所をつくろうとする傾向があるかもしれません。大切なものを長く大事にする、あたたかさもありそうです。'
    },
    {
      id: 'shishi', name: 'しし座', start: [7, 23], end: [8, 22], symbol: '\u264C',
      text: '自分の好きなことや思いを、のびのびと表現する傾向があるかもしれません。場を明るくして、まわりの人を巻きこんでいく場面もありそうです。'
    },
    {
      id: 'otome', name: 'おとめ座', start: [8, 23], end: [9, 22], symbol: '\u264D',
      text: '細かなところまでていねいに目を配り、物事を整えていく傾向があるかもしれません。人の役に立つ工夫を、さりげなく重ねていく一面もありそうです。'
    },
    {
      id: 'tenbin', name: 'てんびん座', start: [9, 23], end: [10, 23], symbol: '\u264E',
      text: 'いろいろな立場の意見を聞きながら、ちょうどよいバランスを探す傾向があるかもしれません。見た目や雰囲気の心地よさを大切にする感覚もありそうです。'
    },
    {
      id: 'sasori', name: 'さそり座', start: [10, 24], end: [11, 22], symbol: '\u264F',
      text: '気になったことにじっくり向き合い、深く掘り下げていく傾向があるかもしれません。信頼した相手とは、長く丁寧な関係を育てていく一面もありそうです。'
    },
    {
      id: 'ite', name: 'いて座', start: [11, 23], end: [12, 21], symbol: '\u2650',
      text: '知らない場所や考え方に心ひかれ、視野を広げていくことを楽しむ傾向があるかもしれません。おおらかな前向きさで、まわりの空気を軽くする場面もありそうです。'
    },
    {
      id: 'yagi', name: 'やぎ座', start: [12, 22], end: [1, 19], symbol: '\u2651',
      text: '目標までの道のりを見通して、一段ずつ着実に進めていく傾向があるかもしれません。任されたことを最後までやりとげる、頼もしさもありそうです。'
    },
    {
      id: 'mizugame', name: 'みずがめ座', start: [1, 20], end: [2, 18], symbol: '\u2652',
      text: 'ほかの人とは少し違う角度から物事を見て、新しいやり方を思いつく傾向があるかもしれません。立場にとらわれず、人と気さくにつながれる一面もありそうです。'
    },
    {
      id: 'uo', name: 'うお座', start: [2, 19], end: [3, 20], symbol: '\u2653',
      text: '人の気持ちに寄りそい、想像をふくらませることが得意な傾向があるかもしれません。言葉にならない雰囲気を、やわらかく受けとめる感受性もありそうです。'
    }
  ];

  var THEMES = [
    'いつもより少し早めに動き出してみると、気持ちにゆとりが生まれるかもしれません。',
    '気になっていた小さな用事を1つ片づけてみるのもよさそうです。',
    'お気に入りの道具を1つ選んで、ていねいに手入れしてみると、愛着が深まるかもしれません。',
    '新しく知ったことを、誰かに話してみると楽しく広がるかもしれません。',
    '好きな音楽を1曲だけ、ていねいに聴いてみる時間をつくるのもよさそうです。',
    '迷っていることは、選択肢を紙に書き出してみると見えやすくなるかもしれません。',
    'お気に入りの場所へ、久しぶりに足を運んでみるのもよさそうです。',
    '今日だれかと交わした言葉の中から、心に残ったものを1つ思い返してみるのもよさそうです。',
    '思いついたことを、小さな声でひとりごとのようにつぶやいてみると、考えの輪郭が見えてくるかもしれません。',
    '急ぎではないけれど大事なことに、10分だけ手をつけてみるのもよさそうです。',
    '空や景色をゆっくり眺める時間が、気分転換のきっかけになるかもしれません。',
    '人の話をいつもより少しだけじっくり聞いてみると、新しい一面に気づけるかもしれません。',
    '鞄の中身を一度だけ見直してみると、忘れていたものが見つかるかもしれません。',
    '自分のための小さなごほうびを、1つ用意してみるのもよさそうです。',
    'まだ試したことのないものを、1つだけ選んでみると楽しい日になるかもしれません。'
  ];

  var STEP = 4;   // THEMES.length（15）と互いに素
  var OFFSET = 5;

  var NOTICE =
    'この星座占いは、楽しむための娯楽コンテンツです。生まれた日付から決まる星座で読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';
  var THEME_NOTE = '※今日のテーマは、日付と星座をもとに選んだひとことです。その日の出来事を言い当てたり保証したりするものではありません。';

  function mdValue(md) { return md[0] * 100 + md[1]; }

  /* 月・日 → 星座のインデックス（SIGNS の順番） */
  function signIndexOf(m, d) {
    var v = m * 100 + d;
    for (var i = 0; i < SIGNS.length; i++) {
      var s = mdValue(SIGNS[i].start);
      var e = mdValue(SIGNS[i].end);
      if (s <= e) {
        if (v >= s && v <= e) return i;
      } else if (v >= s || v <= e) { // 年をまたぐ（やぎ座）
        return i;
      }
    }
    return -1;
  }

  function periodText(sign) {
    return sign.start[0] + '月' + sign.start[1] + '日〜' + sign.end[0] + '月' + sign.end[1] + '日生まれ';
  }

  function themeIndex(dateStr, signIdx) {
    var n = daily.dayNumber(dateStr);
    if (n === null) return null;
    var len = THEMES.length;
    return (((n * STEP + OFFSET + signIdx) % len) + len) % len;
  }

  function themeFor(dateStr, signIdx) {
    var i = themeIndex(dateStr, signIdx);
    return i === null ? null : THEMES[i];
  }

  /* 生年月日 'YYYY-MM-DD' と今日の日付 → { ok, index, sign, period, theme } */
  function compute(birth, today) {
    var v = seitan.validate(birth, today);
    if (!v.ok) return v;
    var idx = signIndexOf(v.m, v.d);
    var sign = SIGNS[idx];
    return { ok: true, index: idx, sign: sign, period: periodText(sign), theme: themeFor(today, idx) };
  }

  var api = {
    SIGNS: SIGNS,
    THEMES: THEMES,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    THEME_NOTE: THEME_NOTE,
    ERROR_MESSAGES: seitan.ERROR_MESSAGES,
    MIN_YEAR: seitan.MIN_YEAR,
    signIndexOf: signIndexOf,
    periodText: periodText,
    themeIndex: themeIndex,
    themeFor: themeFor,
    compute: compute
  };

  if (isNode) {
    module.exports = api;
  }
  global.MAINICHI_SEIZA = api;
})(typeof window !== 'undefined' ? window : globalThis);
