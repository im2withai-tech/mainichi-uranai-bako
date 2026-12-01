/* まいにち占い箱 誕生日運勢（誕生数）の計算と結果文
 * 計算方法（このサイトの決め方）：
 *   生年月日 YYYY-MM-DD の数字8つをすべて足す → 1桁になるまで各桁を足し続ける。
 *   途中で 11 または 22 になったら、それ以上は足さずにその数で読む（マスターナンバーとして残す）。
 *   例：1990-01-01 → 1+9+9+0+0+1+0+1 = 21 → 2+1 = 3
 * 結果文は新規に書いたもの。断定しない（「〜傾向があるかもしれません」）、吉凶・効果の保証をしない、
 * 健康・お金・法律の助言をしない。
 * 入力された生年月日は計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var MIN_YEAR = 1900;
  var MASTER = [11, 22];

  var RESULTS = {
    1: {
      title: 'はじめの一歩の数',
      text: '自分で道を選び、最初の一歩を踏み出すことに、やりがいを感じやすい傾向があるかもしれません。まだ誰も手をつけていないことに、自然と目が向く場面もありそうです。',
      hint: '一人で決めて進めたあとに「ここまで来たよ」と身近な人に共有してみると、心強い味方が増えやすくなるかもしれません。'
    },
    2: {
      title: 'となりに寄りそう数',
      text: '相手の気持ちや場の空気をていねいに受けとめて、そっと支えることが得意な傾向があるかもしれません。誰かと協力して進める場面で、持ち味が出やすいかもしれません。',
      hint: '相手に合わせる前に「わたしはどうしたいか」を心の中でひとこと確かめておくと、寄りそう力を無理なく続けやすくなるかもしれません。'
    },
    3: {
      title: 'たのしさを広げる数',
      text: '思いついたことを言葉や形にして、まわりと楽しさを分かち合うことが得意な傾向があるかもしれません。場がぱっと明るくなるきっかけをつくる場面もありそうです。',
      hint: '楽しいアイデアが浮かんだら、メモに1行だけ残しておくと、あとで形にしやすくなるかもしれません。'
    },
    4: {
      title: 'こつこつ積み上げる数',
      text: '決めたことを一歩ずつ積み上げ、土台をしっかり整えることが得意な傾向があるかもしれません。地道な作業を続けられる粘り強さが、周りの安心感につながりやすいかもしれません。',
      hint: '積み上げたものをときどき振り返って「ここまでできた」と確かめてみると、続ける楽しさが増えやすくなるかもしれません。'
    },
    5: {
      title: '変化を楽しむ数',
      text: '新しい場所や人、いつもと違う流れを楽しみながら、身軽に動くことが得意な傾向があるかもしれません。予定が変わっても、そこから面白さを見つけやすい一面もありそうです。',
      hint: '動きたい気持ちが強いときほど「今週の中心はこれ」と1つ決めておくと、身軽さを活かしやすくなるかもしれません。'
    },
    6: {
      title: '身近な人を大切にする数',
      text: '家族や友人など、身近な人との時間や居心地のよさを大切にする傾向があるかもしれません。誰かの役に立てたと感じたときに、やる気が湧きやすいかもしれません。',
      hint: '人のために動いた日は、自分のための時間も少しだけ予定に入れておくと、温かさが長続きしやすくなるかもしれません。'
    },
    7: {
      title: 'じっくり探究する数',
      text: '気になったことを深く調べたり、一人で考えを深めたりすることが得意な傾向があるかもしれません。物事の奥にある仕組みに目が向きやすい一面もありそうです。',
      hint: '考えたことを短い言葉で誰かに話してみると、自分の中でも整理が進みやすくなるかもしれません。'
    },
    8: {
      title: '形にしてまとめる数',
      text: '目標に向けて全体を見わたし、物事を形にしてまとめ上げることが得意な傾向があるかもしれません。任された役割に、責任感を持って取り組みやすいかもしれません。',
      hint: 'がんばりどきが続いたら、ひと区切りの日を先に決めておくと、自分のペースを保ちやすくなるかもしれません。'
    },
    9: {
      title: '広く見わたす数',
      text: 'いろいろな立場や考え方を広く受けとめ、全体のことを考えて動くことが得意な傾向があるかもしれません。人の話を聞いて、視野を広げることを楽しめる一面もありそうです。',
      hint: 'みんなのことを考えすぎたと感じたら、「今日は自分の好きなこと」と決めた時間をつくってみるのもよさそうです。'
    },
    11: {
      title: 'ふとした気づきを大切にする数',
      text: 'ふとした気づきや、まだ言葉になる前の感覚を大切にする傾向があるかもしれません。人が見過ごしがちな小さな変化に気づき、それをまわりと分かち合う場面もありそうです。',
      hint: '心に引っかかったことを、その日のうちにひとことメモしておくと、気づきを形にしやすくなるかもしれません。'
    },
    22: {
      title: '大きな絵を形にする数',
      text: '大きな理想を思い描きながら、それを現実的な手順に落としこんでいくことが得意な傾向があるかもしれません。時間をかけて何かを育てる取り組みに、やりがいを感じやすいかもしれません。',
      hint: '大きな目標は「今月できる小さな一歩」に分けて書き出してみると、進んでいる手ごたえを感じやすくなるかもしれません。'
    }
  };

  var NOTICE =
    'この誕生日運勢は、楽しむための娯楽コンテンツです。生年月日の数字から読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';

  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function digitSum(n) {
    return String(n).split('').reduce(function (acc, c) { return acc + Number(c); }, 0);
  }

  function isMaster(n) { return MASTER.indexOf(n) !== -1; }

  /* 'YYYY-MM-DD' を検査する。today（'YYYY-MM-DD'）より後の日付・MIN_YEAR より前は不可。
   * 戻り値：{ ok: true, y, m, d } または { ok: false, reason } */
  function validate(s, today) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return { ok: false, reason: 'format' };
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    var check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
      return { ok: false, reason: 'invalid' };
    }
    if (y < MIN_YEAR) return { ok: false, reason: 'too_old' };
    if (today && String(s) > String(today)) return { ok: false, reason: 'future' };
    return { ok: true, y: y, m: mo, d: d };
  }

  /* 誕生数を計算する。不正な入力なら { ok: false, reason }。
   * 成功時：{ ok: true, number, master, steps: ['1+9+9+0+0+1+0+1 = 21', '2+1 = 3'] } */
  function lifePath(s, today) {
    var v = validate(s, today);
    if (!v.ok) return v;
    var digits = (v.y + pad2(v.m) + pad2(v.d)).split('');
    var n = digits.reduce(function (acc, c) { return acc + Number(c); }, 0);
    var steps = [digits.join('+') + ' = ' + n];
    while (n > 9 && !isMaster(n)) {
      var next = digitSum(n);
      steps.push(String(n).split('').join('+') + ' = ' + next);
      n = next;
    }
    return { ok: true, number: n, master: isMaster(n), steps: steps };
  }

  var ERROR_MESSAGES = {
    format: '生年月日を選んでください。',
    invalid: '存在しない日付のようです。もう一度選んでください。',
    too_old: MIN_YEAR + '年以降の日付を選んでください。',
    future: '今日より後の日付は選べません。'
  };

  var api = {
    MIN_YEAR: MIN_YEAR,
    RESULTS: RESULTS,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    ERROR_MESSAGES: ERROR_MESSAGES,
    validate: validate,
    lifePath: lifePath
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_SEITAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
