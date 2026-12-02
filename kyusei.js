/* まいにち占い箱 九星気学（本命星のみ）：生年月日 → 本命星（9種）と性格の傾向
 * 計算（このサイトの決め方）：
 *   1. 立春区切り：2月4日より前（1月1日〜2月3日）に生まれた場合は、前の年として計算する。
 *      実際の立春の日は年によって2月3日〜5日でずれるが、このサイトでは毎年2月4日に固定している。
 *   2. 計算に使う西暦年の各桁を、1桁になるまで足す。
 *   3. 11 からその数を引く。10 以上になったら 9 を引く。→ 1〜9 が本命星の番号。
 *   例：2024年5月1日 → 2+0+2+4 = 8 → 11−8 = 3（三碧木星）
 *       1990年5月1日 → 1+9+9+0 = 19 → 1+9 = 10 → 1+0 = 1 → 11−1 = 10 → 10−9 = 1（一白水星）
 * 方位・吉凶・時期の良し悪しは扱わない。性格の傾向の文だけを、新規に書いて載せる。
 * 入力された生年月日は計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var seitan = isNode ? require('./seitan.js') : global.MAINICHI_SEITAN;

  var RISSHUN = [2, 4]; // このサイトで使う立春の日（固定）

  var STARS = {
    1: { name: '一白水星', yomi: 'いっぱくすいせい',
      text: '水が器に合わせて形を変えるように、場面に応じてしなやかに動ける傾向があるかもしれません。人の話を静かに受けとめ、じっくり考えを深めていく一面もありそうです。',
      hint: '水のように、まわりに合わせながら自分のペースを保つ工夫をしてみるのもよさそうです。' },
    2: { name: '二黒土星', yomi: 'じこくどせい',
      text: '畑の土のように、まわりの人や物事をじっくり育てていく傾向があるかもしれません。目立つことよりも、支える役割にやりがいを感じる一面もありそうです。',
      hint: '育てるのが得意な一面を活かして、身近なことを少しずつ整えてみるのもよさそうです。' },
    3: { name: '三碧木星', yomi: 'さんぺきもくせい',
      text: '若い芽がぐんと伸びるように、思いついたことに元気よく取りかかる傾向があるかもしれません。明るい声や行動で、場に動きを生む一面もありそうです。',
      hint: '思いついたことを、まず小さく始めてみるのもよさそうです。' },
    4: { name: '四緑木星', yomi: 'しろくもくせい',
      text: '風がやさしく通り抜けるように、人と人とをなめらかにつなぐ傾向があるかもしれません。相手に合わせながら、穏やかに話を進めていく一面もありそうです。',
      hint: '人と人をつなぐ場面では、相手の話をゆっくり聞いてみるのもよさそうです。' },
    5: { name: '五黄土星', yomi: 'ごおうどせい',
      text: 'まん中にどっしり構えるように、まわりをまとめる力をもっている傾向があるかもしれません。いざというときに、みんなの頼りにされる一面もありそうです。',
      hint: 'まわりをまとめるときは、みんなの意見をひとつずつ確かめてみるのもよさそうです。' },
    6: { name: '六白金星', yomi: 'ろっぱくきんせい',
      text: '高い空を見上げるように、理想や目標をしっかり持って進む傾向があるかもしれません。責任を引き受けて、物事をやりとげようとする一面もありそうです。',
      hint: '目標に向かうときは、段取りを紙に書き出してみるのもよさそうです。' },
    7: { name: '七赤金星', yomi: 'しちせききんせい',
      text: '人との会話や楽しい時間を大切にし、場をなごやかにする傾向があるかもしれません。身近な楽しみを見つけるのが上手な一面もありそうです。',
      hint: '楽しみを見つけたら、身近な人と分け合ってみるのもよさそうです。' },
    8: { name: '八白土星', yomi: 'はっぱくどせい',
      text: '山のように落ち着いて、物事をこつこつ積み重ねていく傾向があるかもしれません。ひと区切りごとに立ち止まり、次の段取りを整える一面もありそうです。',
      hint: '積み重ねてきたことを振り返って、ひと区切りを確かめてみるのもよさそうです。' },
    9: { name: '九紫火星', yomi: 'きゅうしかせい',
      text: '灯りがまわりを照らすように、ひらめきや美しいものへの感覚が光る傾向があるかもしれません。自分の考えを、まっすぐ表現していく一面もありそうです。',
      hint: '心がぱっと明るくなったものを、写真やスケッチなど自分らしい形で残してみるのもよさそうです。' }
  };

  var NOTICE =
    'この九星気学の読み物は、楽しむための娯楽コンテンツです。生まれた年から出す本命星で読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  function digitSum(n) {
    return String(n).split('').reduce(function (acc, c) { return acc + Number(c); }, 0);
  }

  /* 立春区切りで計算に使う年 */
  function calcYear(y, m, d) {
    if (m < RISSHUN[0] || (m === RISSHUN[0] && d < RISSHUN[1])) return y - 1;
    return y;
  }

  /* 西暦年 → { star, steps } */
  function starOfYear(year) {
    var n = digitSum(year);
    var steps = [String(year).split('').join('+') + ' = ' + n];
    while (n > 9) {
      var next = digitSum(n);
      steps.push(String(n).split('').join('+') + ' = ' + next);
      n = next;
    }
    var star = 11 - n;
    steps.push('11−' + n + ' = ' + star);
    if (star >= 10) {
      steps.push(star + '−9 = ' + (star - 9));
      star -= 9;
    }
    return { star: star, steps: steps };
  }

  /* 生年月日 'YYYY-MM-DD' → { ok, star, info, year, calcYear, shifted, steps } */
  function compute(birth, today) {
    var v = seitan.validate(birth, today);
    if (!v.ok) return v;
    var cy = calcYear(v.y, v.m, v.d);
    var r = starOfYear(cy);
    return {
      ok: true,
      star: r.star,
      info: STARS[r.star],
      year: v.y,
      calcYear: cy,
      shifted: cy !== v.y,
      steps: r.steps
    };
  }

  var api = {
    STARS: STARS,
    RISSHUN: RISSHUN,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    ERROR_MESSAGES: seitan.ERROR_MESSAGES,
    MIN_YEAR: seitan.MIN_YEAR,
    calcYear: calcYear,
    starOfYear: starOfYear,
    compute: compute
  };

  if (isNode) {
    module.exports = api;
  }
  global.MAINICHI_KYUSEI = api;
})(typeof window !== 'undefined' ? window : globalThis);
