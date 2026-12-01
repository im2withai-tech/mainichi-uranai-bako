/* まいにち占い箱 干支占い：生まれ年の干支（十二支）・性格の傾向・今年のテーマ
 * 年の区切り（このサイトの決め方）：
 *   暦年（1月1日〜12月31日）で判定する。旧暦や立春で区切る考え方もあるが、ここでは使わない。
 *   干支の順番：(西暦年 − 4) を 12 で割った余り → 0=子、1=丑、… 11=亥（例：2020年=子、2024年=辰）。
 * 今年のテーマ：(今年 × 5 + 干支の順番 × 7 + 1) mod 12。5・7 は 12 と互いに素なので、
 *   同じ年なら干支ごとに違う文、同じ干支なら年ごとに違う文になる。同じ年・同じ干支なら全員同じ文。
 * 文案は新規に書いたもの。断定しない・吉凶やランキングをつけない・健康/お金/法律の助言をしない。
 * 入力された生年月日は計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var seitan = isNode ? require('./seitan.js') : global.MAINICHI_SEITAN;

  var ETO = [
    { id: 'ne', kanji: '子', yomi: 'ね', animal: 'ねずみ',
      text: 'こまやかな気配りと、ちょっとした変化にすばやく気づく観察力をもっている傾向があるかもしれません。身近なところから、こつこつ準備を進めていく一面もありそうです。' },
    { id: 'ushi', kanji: '丑', yomi: 'うし', animal: 'うし',
      text: '落ち着いたペースで、決めたことを着実に続けていく傾向があるかもしれません。時間をかけて育てたものを、大切にしていく一面もありそうです。' },
    { id: 'tora', kanji: '寅', yomi: 'とら', animal: 'とら',
      text: 'やりたいことが見つかると、まっすぐに向かっていく勢いをもっている傾向があるかもしれません。思いきった一歩で、まわりに勇気を分ける場面もありそうです。' },
    { id: 'u', kanji: '卯', yomi: 'う', animal: 'うさぎ',
      text: 'やわらかな雰囲気で、人と穏やかな関係を築いていく傾向があるかもしれません。その場の空気を感じとって、軽やかに動ける一面もありそうです。' },
    { id: 'tatsu', kanji: '辰', yomi: 'たつ', animal: 'たつ',
      text: '大きな夢や理想を思い描き、そこに向けて動き出す力をもっている傾向があるかもしれません。人を引きつける、のびやかな存在感もありそうです。' },
    { id: 'mi', kanji: '巳', yomi: 'み', animal: 'へび',
      text: '物事をじっくり観察し、自分なりに考えを深めてから動く傾向があるかもしれません。ひとつのことを長く大事に続けていく一面もありそうです。' },
    { id: 'uma', kanji: '午', yomi: 'うま', animal: 'うま',
      text: '明るく行動的で、いろいろな場所や人との出会いを楽しむ傾向があるかもしれません。気持ちが乗ると、ぐんぐん進めていく一面もありそうです。' },
    { id: 'hitsuji', kanji: '未', yomi: 'ひつじ', animal: 'ひつじ',
      text: 'まわりとの調和を大切にし、穏やかに人を支えていく傾向があるかもしれません。仲間と同じ方向を向いて進むことに、心地よさを感じる一面もありそうです。' },
    { id: 'saru', kanji: '申', yomi: 'さる', animal: 'さる',
      text: '好奇心が旺盛で、新しいやり方をすぐに試してみる傾向があるかもしれません。工夫しながら物事を楽しくしていく、器用さもありそうです。' },
    { id: 'tori', kanji: '酉', yomi: 'とり', animal: 'にわとり',
      text: '身のまわりをきちんと整え、段取りよく物事を進めていく傾向があるかもしれません。思ったことをはっきり言葉にできる一面もありそうです。' },
    { id: 'inu', kanji: '戌', yomi: 'いぬ', animal: 'いぬ',
      text: '信頼した人や約束を大切にし、誠実に向き合う傾向があるかもしれません。困っている人に自然と手を差しのべる場面もありそうです。' },
    { id: 'i', kanji: '亥', yomi: 'い', animal: 'いのしし',
      text: 'これと決めたことに、まっすぐ力を注いでいく傾向があるかもしれません。裏表のない率直さで、まわりから頼りにされる一面もありそうです。' }
  ];

  var YEAR_THEMES = [
    '小さな習慣をひとつ育ててみる年にしてもよさそうです。',
    '気になっていた場所へ、少し足をのばしてみる年にしてもよさそうです。',
    '身近な人との時間を、いつもより大切にしてみる年にしてもよさそうです。',
    '「やってみたいこと」を書き出して、1つずつ試してみる年にしてもよさそうです。',
    '好きなことを、もう一歩深めてみる年にしてもよさそうです。',
    '身のまわりを少しずつ整えて、居心地をよくしていく年にしてもよさそうです。',
    '新しく出会う人や考え方を、楽しみながら受けとめる年にしてもよさそうです。',
    'これまで続けてきたことを振り返り、自分をほめてあげる年にしてもよさそうです。',
    'いつもと違うやり方を、気軽に試してみる年にしてもよさそうです。',
    '自分のペースを見直して、ゆとりを持てる形を探してみる年にしてもよさそうです。',
    '「ありがとう」を伝える機会を、意識して増やしてみる年にしてもよさそうです。',
    '思いついたアイデアを、小さく形にしてみる年にしてもよさそうです。'
  ];

  var THEME_NOTE = '※今年のテーマは、今年と干支の組み合わせで選んだひとことです。その年の出来事を言い当てたり保証したりするものではありません。';

  var NOTICE =
    'この干支占いは、楽しむための娯楽コンテンツです。生まれた年の干支から読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  function etoIndexOfYear(y) {
    return (((y - 4) % 12) + 12) % 12;
  }

  function yearThemeIndex(currentYear, etoIdx) {
    return (((currentYear * 5 + etoIdx * 7 + 1) % 12) + 12) % 12;
  }

  /* 生年月日 'YYYY-MM-DD' と今日の日付 → { ok, year, index, eto, currentYear, yearTheme } */
  function compute(birth, today) {
    var v = seitan.validate(birth, today);
    if (!v.ok) return v;
    var idx = etoIndexOfYear(v.y);
    var currentYear = Number(String(today).slice(0, 4));
    return {
      ok: true,
      year: v.y,
      index: idx,
      eto: ETO[idx],
      currentYear: currentYear,
      yearTheme: YEAR_THEMES[yearThemeIndex(currentYear, idx)]
    };
  }

  var api = {
    ETO: ETO,
    YEAR_THEMES: YEAR_THEMES,
    THEME_NOTE: THEME_NOTE,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    ERROR_MESSAGES: seitan.ERROR_MESSAGES,
    MIN_YEAR: seitan.MIN_YEAR,
    etoIndexOfYear: etoIndexOfYear,
    yearThemeIndex: yearThemeIndex,
    compute: compute
  };

  if (isNode) {
    module.exports = api;
  }
  global.MAINICHI_ETO = api;
})(typeof window !== 'undefined' ? window : globalThis);
