/* まいにち占い箱 名前の画数診断（ひらがな・カタカナのみ）
 * 計算（このサイトの決め方）：
 *   1. 入力できるのは ひらがな・カタカナ・長音「ー」・空白だけ。漢字の画数データは持たないので、漢字は計算しない。
 *   2. 1文字ずつ STROKES の画数を足す。画数は、学校の書写で習う書き順にもとづく一般的な画数を使う。
 *   3. 濁点（゛）は +2画、半濁点（゜）は +1画（例：が = か3 + 2 = 5、ぱ = は3 + 1 = 4）。
 *   4. 小書き文字（ぁぃぅぇぉっゃゅょゎ・ァィゥェォッャュョヮヵヶ）は、ふつうの大きさの文字と同じ画数で数える。
 *   5. 長音「ー」は1画。空白（全角・半角）は数えない。半角カタカナは全角にそろえて数える。
 *   6. 合計を、誕生数と同じ方法で1桁になるまで足す。途中で 11 または 22 になったら、そこで止めてその数で読む。
 *   例：「あい」= 3 + 2 = 5
 * 結果文は新規に書いたもの。吉凶・良し悪しの判定はしない。
 * 入力された名前は画面の中で計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var MASTER = [11, 22];
  var MAX_LENGTH = 30;
  var DAKUTEN = 2;
  var HANDAKUTEN = 1;
  var CHOON = 1;

  // 清音の画数（ひらがな・カタカナ）
  var STROKES = {
    'あ': 3, 'い': 2, 'う': 2, 'え': 2, 'お': 3,
    'か': 3, 'き': 4, 'く': 1, 'け': 3, 'こ': 2,
    'さ': 3, 'し': 1, 'す': 2, 'せ': 3, 'そ': 1,
    'た': 4, 'ち': 2, 'つ': 1, 'て': 1, 'と': 2,
    'な': 4, 'に': 3, 'ぬ': 2, 'ね': 2, 'の': 1,
    'は': 3, 'ひ': 1, 'ふ': 4, 'へ': 1, 'ほ': 4,
    'ま': 3, 'み': 2, 'む': 3, 'め': 2, 'も': 3,
    'や': 3, 'ゆ': 2, 'よ': 2,
    'ら': 2, 'り': 2, 'る': 1, 'れ': 2, 'ろ': 1,
    'わ': 2, 'を': 3, 'ん': 1,
    'ア': 2, 'イ': 2, 'ウ': 3, 'エ': 3, 'オ': 3,
    'カ': 2, 'キ': 3, 'ク': 2, 'ケ': 3, 'コ': 2,
    'サ': 3, 'シ': 3, 'ス': 2, 'セ': 2, 'ソ': 2,
    'タ': 3, 'チ': 3, 'ツ': 3, 'テ': 3, 'ト': 2,
    'ナ': 2, 'ニ': 2, 'ヌ': 2, 'ネ': 4, 'ノ': 1,
    'ハ': 2, 'ヒ': 2, 'フ': 1, 'ヘ': 1, 'ホ': 4,
    'マ': 2, 'ミ': 3, 'ム': 2, 'メ': 2, 'モ': 3,
    'ヤ': 2, 'ユ': 2, 'ヨ': 3,
    'ラ': 2, 'リ': 2, 'ル': 2, 'レ': 1, 'ロ': 3,
    'ワ': 2, 'ヲ': 3, 'ン': 2
  };

  // 小書き文字 → ふつうの大きさの文字
  var SMALL = {
    'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お',
    'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ゎ': 'わ', 'ゕ': 'か', 'ゖ': 'け',
    'ァ': 'ア', 'ィ': 'イ', 'ゥ': 'ウ', 'ェ': 'エ', 'ォ': 'オ',
    'ッ': 'ツ', 'ャ': 'ヤ', 'ュ': 'ユ', 'ョ': 'ヨ', 'ヮ': 'ワ', 'ヵ': 'カ', 'ヶ': 'ケ'
  };

  var RESULTS = {
    1: { title: 'まっすぐ進む響きの数',
      text: '自分で決めた方向へ、まっすぐ進んでいくことに心地よさを感じる傾向があるかもしれません。最初のひと声をかける役まわりが、自然とめぐってくる場面もありそうです。',
      hint: '始めたことを誰かに話してみると、応援してくれる人が見つかりやすくなるかもしれません。' },
    2: { title: 'やわらかくつなぐ響きの数',
      text: '人と人のあいだに立って、やわらかく話をつないでいく傾向があるかもしれません。相手の言葉にていねいに耳をかたむける一面もありそうです。',
      hint: '自分の考えも、ひとことだけ添えてみると、おたがいに話しやすくなるかもしれません。' },
    3: { title: 'にぎやかに彩る響きの数',
      text: '明るい言葉や思いつきで、まわりをにぎやかに彩る傾向があるかもしれません。好きなことを話しているときに、いきいきとした表情が出やすそうです。',
      hint: 'おもしろいと思ったことを、写真やメモで残してみるのもよさそうです。' },
    4: { title: 'しっかり支える響きの数',
      text: '毎日のことをきちんと積み重ね、まわりを安心させる傾向があるかもしれません。順番や段取りを整えるのが得意な一面もありそうです。',
      hint: 'ときどき予定に「余白の時間」を入れておくと、ゆとりを保ちやすくなるかもしれません。' },
    5: { title: '軽やかに広がる響きの数',
      text: '新しいことや人との出会いを楽しみながら、軽やかに世界を広げていく傾向があるかもしれません。思いがけない流れも、面白がれる一面もありそうです。',
      hint: '気になったことは小さく試してみると、身軽さを活かしやすくなるかもしれません。' },
    6: { title: 'あたたかく包む響きの数',
      text: '身近な人を気づかい、あたたかい雰囲気で包みこむ傾向があるかもしれません。誰かの笑顔を見ることに、うれしさを感じやすそうです。',
      hint: '人に向けているやさしさを、自分にも少し向けてみるのもよさそうです。' },
    7: { title: '静かに深める響きの数',
      text: 'ひとつのことを静かに深め、自分なりの答えを見つけていく傾向があるかもしれません。落ち着いた雰囲気で、人の話を受けとめる一面もありそうです。',
      hint: '考えたことを短い文にまとめてみると、自分の中で整理しやすくなるかもしれません。' },
    8: { title: 'たのもしく形にする響きの数',
      text: '目標に向かって段取りを組み、物事をたのもしく形にしていく傾向があるかもしれません。任されたことを最後まで見届ける一面もありそうです。',
      hint: 'ひと区切りついたら、自分をねぎらう時間をとってみるのもよさそうです。' },
    9: { title: 'おおらかに見守る響きの数',
      text: 'いろいろな人や考え方を、おおらかに受けとめて見守る傾向があるかもしれません。全体を見わたして、そっと手を貸す場面もありそうです。',
      hint: '「今日は自分のための時間」と決めた日を、ときどきつくってみるのもよさそうです。' },
    11: { title: 'ひらめきが光る響きの数',
      text: 'ふとしたひらめきや感覚を大切にし、それを言葉にしてまわりに届ける傾向があるかもしれません。小さな変化に早く気づく一面もありそうです。',
      hint: '浮かんだイメージを、その日のうちにメモしておくと形にしやすくなるかもしれません。' },
    22: { title: '大きく描いて築く響きの数',
      text: '大きな絵を思い描きながら、それを一歩ずつ形にしていく傾向があるかもしれません。時間をかけて何かを育てることに、やりがいを感じやすそうです。',
      hint: '大きな目標を小さな段階に分けて書き出してみると、進み具合が見えやすくなるかもしれません。' }
  };

  var NOTICE =
    'この名前の画数占いは、楽しむための娯楽コンテンツです。かな文字の画数から読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  var ERROR_MESSAGES = {
    empty: 'お名前を、ひらがなかカタカナで入力してください。',
    chars: 'ひらがな・カタカナ以外の文字（漢字・英数字・記号など）が入っています。このページでは、ひらがな・カタカナだけで計算します。',
    too_long: MAX_LENGTH + '文字までで入力してください。'
  };

  function digitSum(n) {
    return String(n).split('').reduce(function (acc, c) { return acc + Number(c); }, 0);
  }

  function isMaster(n) { return MASTER.indexOf(n) !== -1; }

  /* 名前 → { ok, total, parts: [{ ch, strokes }], number, master, steps } または { ok: false, reason, bad } */
  function compute(name) {
    var raw = String(name || '');
    // 半角カタカナ・全角英数などをそろえ（NFKC）、濁点・半濁点を分ける（NFD）
    var s = raw.normalize('NFKC').normalize('NFD').replace(/[\s　]/g, '');
    if (!s) return { ok: false, reason: 'empty' };

    var parts = [];
    var bad = [];
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === '゙') { // 濁点
        if (parts.length) { parts[parts.length - 1].strokes += DAKUTEN; parts[parts.length - 1].ch = (parts[parts.length - 1].ch + ch).normalize('NFC'); }
        else bad.push('゛');
        continue;
      }
      if (ch === '゚') { // 半濁点
        if (parts.length) { parts[parts.length - 1].strokes += HANDAKUTEN; parts[parts.length - 1].ch = (parts[parts.length - 1].ch + ch).normalize('NFC'); }
        else bad.push('゜');
        continue;
      }
      if (ch === 'ー') { parts.push({ ch: ch, strokes: CHOON }); continue; }
      var base = SMALL[ch] || ch;
      if (Object.prototype.hasOwnProperty.call(STROKES, base)) {
        parts.push({ ch: ch, strokes: STROKES[base] });
      } else {
        bad.push(ch);
      }
    }
    if (bad.length) return { ok: false, reason: 'chars', bad: bad };
    if (!parts.some(function (p) { return p.ch !== 'ー'; })) return { ok: false, reason: 'empty' };
    if (parts.length > MAX_LENGTH) return { ok: false, reason: 'too_long' };

    var total = parts.reduce(function (acc, p) { return acc + p.strokes; }, 0);
    var n = total;
    var steps = [parts.map(function (p) { return p.strokes; }).join('+') + ' = ' + total];
    while (n > 9 && !isMaster(n)) {
      var next = digitSum(n);
      steps.push(String(n).split('').join('+') + ' = ' + next);
      n = next;
    }
    return { ok: true, total: total, parts: parts, number: n, master: isMaster(n), steps: steps };
  }

  var api = {
    STROKES: STROKES,
    SMALL: SMALL,
    DAKUTEN: DAKUTEN,
    HANDAKUTEN: HANDAKUTEN,
    CHOON: CHOON,
    MAX_LENGTH: MAX_LENGTH,
    RESULTS: RESULTS,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    ERROR_MESSAGES: ERROR_MESSAGES,
    compute: compute
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_KAKUSU = api;
})(typeof window !== 'undefined' ? window : globalThis);
