/* まいにち占い箱 「今日のひとこと」
 * - ローカル日付（YYYY-MM-DD）だけをもとに、決定的に1つ選ぶ。同じ日なら全員同じ文になる。
 * - 個人データは使わない・保存しない・外部へ送らない。
 * - 選び方：1970-01-01 からの日数 d を使い (d × STEP + OFFSET) mod 件数。
 *   STEP は件数と互いに素なので、件数ぶんの日数で全ての文が1回ずつ出て、連続する日に同じ文は出ない。
 * - 文体ルール：前向き・「〜かもしれません」「〜もよさそうです」。吉凶の断定、効果の保証、
 *   健康・お金・法律の助言、不安をあおる表現は書かない。
 * ブラウザでは window.MAINICHI_DAILY、Node では module.exports として読み込める。
 */
(function (global) {
  'use strict';

  var MESSAGES = [
    { item: '付箋', text: '気になっていることを1つだけ書き出してみると、頭の中が少し軽くなるかもしれません。' },
    { item: 'マグカップ', text: '予定と予定のあいだに、ひと息つく時間を小さく置いてみるのもよさそうです。' },
    { item: '鉛筆', text: '完ぺきを目指す前に、下書きのつもりで手を動かしてみる日にしてもよさそうです。' },
    { item: '引き出し', text: '引き出しを1つだけ整えてみると、気分を切り替えるきっかけになるかもしれません。' },
    { item: '便せん', text: '最近ありがたかったことを、ひとことだけ誰かに伝えてみるのもいいかもしれません。' },
    { item: '窓', text: 'いつもの道で、少しだけ違うところに目を向けてみると、小さな発見があるかもしれません。' },
    { item: 'しおり', text: 'やりかけのものを、ひとつだけ少し先に進めてみるのもよさそうです。' },
    { item: '時計', text: '今日やることを3つまでにしぼってみると、落ち着いて進めやすいかもしれません。' },
    { item: '傘', text: '自分のための「予備の時間」を少しだけ残しておくと、気持ちにゆとりが生まれやすいかもしれません。' },
    { item: '糸巻き', text: 'しばらく話していない人のことを、ふと思い出してみる日にしてもよさそうです。' },
    { item: 'ハサミ', text: '「今日はやらないこと」を1つ決めてみると、やりたいことに目が向きやすくなるかもしれません。' },
    { item: '種', text: 'ちょっと気になっていたことを、小さく調べてみるだけでも楽しい日になるかもしれません。' },
    { item: '土鍋', text: '身近な人と、なんでもない話をする時間を楽しんでみるのもよさそうです。' },
    { item: '鍵', text: '一人で考える時間を少しだけ取ってみると、考えがまとまりやすいかもしれません。' },
    { item: '道具箱', text: '手元にあるもので工夫してみると、思いがけない使い道が見つかるかもしれません。' },
    { item: 'ノート', text: '今日うまくいったことを、小さなことでも1つ書き残してみるのもいいかもしれません。' },
    { item: 'ほうき', text: '机の上を少しだけ片づけてみると、次にやることが見えやすくなるかもしれません。' },
    { item: 'ランプ', text: '一日の終わりに、好きなものを1つ思い浮かべてみるのもよさそうです。' }
  ];

  /* 追加項目（2026-12-02 第4次改修）。選び方には使わない表示用の文。新規に執筆。
   * DETAILS[item]：people（人とのやりとり）／lucky（ラッキーフード 1個）。 */
  var DETAILS = {
    '付箋': { people: '人と話すときも、伝えたいことを1つにしぼると、すっと届きやすいかもしれません。', lucky: [{ kind: 'ラッキーフード', text: 'ひと口でつまめる、小さなおにぎりやおやつ。' }] },
    'マグカップ': { people: '誰かにお茶やコーヒーをいれてあげると、ちょっとした会話が生まれるかもしれません。', lucky: [{ kind: 'ラッキーフード', text: 'マグカップでいただく、温かいスープやココア。' }] },
    '鉛筆': { people: '思いついたことを、まず身近な人に気軽に話してみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '手に持って気軽に食べられるサンドイッチ。' }] },
    '引き出し': { people: '借りていたものや渡しそびれていたものを思い出して、返すきっかけにしてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '冷蔵庫にあるもので作る、即席の一品。' }] },
    '便せん': { people: '「ありがとう」を送るなら、うれしかった場面をひとこと添えると伝わりやすいかもしれません。', lucky: [{ kind: 'ラッキーフード', text: '誰かといっしょに食べたい、季節のお菓子。' }] },
    '窓': { people: '会話の中でも、相手のいつもと違うところに気づいたら、ひとこと伝えてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '旬の野菜や果物をひとつ取り入れた料理。' }] },
    'しおり': { people: '途中になっている約束ややりとりを1つ思い出して、少し進めてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '読書のおともに、香りのよい紅茶とビスケット。' }] },
    '時計': { people: '人と会う約束は、終わりの時間も決めておくと、ゆったり楽しめるかもしれません。', lucky: [{ kind: 'ラッキーフード', text: 'いつもの時間に食べる、なじみの朝ごはん。' }] },
    '傘': { people: '頼まれごとには、「今日はここまでなら」と範囲を添えて引き受けてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '鞄に入れておける、小さなチョコレート。' }] },
    '糸巻き': { people: '思い出した人に、短いメッセージを送ってみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '糸のように細く長い、おそばやそうめん。' }] },
    'ハサミ': { people: '見送ってもよいお誘いは、お礼を添えて気持ちよく断ってみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '切り分けて楽しむ、ロールケーキやピザ。' }] },
    '種': { people: '気になったことを、詳しそうな人に質問してみるのも楽しいかもしれません。', lucky: [{ kind: 'ラッキーフード', text: 'ごまや豆など、小さな粒の入ったパンやお菓子。' }] },
    '土鍋': { people: '身近な人の話を、いつもよりゆっくり聞いてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: 'みんなで囲む鍋料理や、炊きこみごはん。' }] },
    '鍵': { people: 'ひとりで考えたいときは、「少し考えてから返事するね」と伝えてみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: 'ゆっくり味わう、香りのよいコーヒーや紅茶。' }] },
    '道具箱': { people: '誰かの「ちょっと困った」に、手元のもので手を貸せるかもしれません。', lucky: [{ kind: 'ラッキーフード', text: '残っている材料を組み合わせて作る、自分流のごはん。' }] },
    'ノート': { people: 'うまくいったことを、いっしょに動いてくれた人とも分かち合ってみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: 'がんばった日の、ちょっといいデザート。' }] },
    'ほうき': { people: 'みんなで使う場所を少しだけ整えておくと、使う人もほっとするかもしれません。', lucky: [{ kind: 'ラッキーフード', text: 'さっぱりした味の、おひたしや浅漬け。' }] },
    'ランプ': { people: '一日の終わりに、身近な人と「今日よかったこと」を話してみるのもよさそうです。', lucky: [{ kind: 'ラッキーフード', text: '夜のひとときに、温かいほうじ茶やミルク。' }] }
  };
  MESSAGES.forEach(function (m) {
    m.people = DETAILS[m.item].people;
    m.lucky = DETAILS[m.item].lucky;
  });

  // 日替わりの決め方（「日付で決まる・明日は変わる」ことを伝える）
  var HOW_NOTE = '同じ日なら誰が見ても同じ内容で、日付が変わると明日はまた別のひとことになります。';

  var STEP = 7;   // MESSAGES.length（18）と互いに素
  var OFFSET = 3;
  var NOTE = '※楽しむための娯楽コンテンツです。日付をもとに選んだひとことで、その日の出来事を言い当てたり保証したりするものではありません。';

  var WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* Date → ローカル日付の 'YYYY-MM-DD' */
  function localDateString(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  /* 'YYYY-MM-DD' → {y, m, d}。形式や日付が不正なら null */
  function parseDateString(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
    if (!m) return null;
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    var check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
      return null;
    }
    return { y: y, m: mo, d: d };
  }

  /* 'YYYY-MM-DD' → 1970-01-01 からの日数（タイムゾーンに左右されない） */
  function dayNumber(s) {
    var p = parseDateString(s);
    if (!p) return null;
    return Math.round(Date.UTC(p.y, p.m - 1, p.d) / 86400000);
  }

  function indexForDate(s) {
    var n = dayNumber(s);
    if (n === null) return null;
    var len = MESSAGES.length;
    return (((n * STEP + OFFSET) % len) + len) % len;
  }

  function pickForDate(s) {
    var i = indexForDate(s);
    return i === null ? null : MESSAGES[i];
  }

  /* 'YYYY-MM-DD' → '2026年12月1日（火）' */
  function formatJa(s) {
    var p = parseDateString(s);
    if (!p) return '';
    var w = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
    return p.y + '年' + p.m + '月' + p.d + '日（' + WEEKDAYS[w] + '）';
  }

  var api = {
    MESSAGES: MESSAGES,
    NOTE: NOTE,
    HOW_NOTE: HOW_NOTE,
    localDateString: localDateString,
    parseDateString: parseDateString,
    dayNumber: dayNumber,
    indexForDate: indexForDate,
    pickForDate: pickForDate,
    formatJa: formatJa
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_DAILY = api;
})(typeof window !== 'undefined' ? window : globalThis);
