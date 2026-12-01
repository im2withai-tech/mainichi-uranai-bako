/* まいにち占い箱 名前の画数診断（ひらがな・カタカナのみ）
 * 計算（このサイトの決め方）：
 *   1. 入力できるのは ひらがな・カタカナ・長音「ー」・空白だけ。漢字の画数データは持たないので、漢字は計算しない。
 *   2. 1文字ずつ STROKES の画数を足す。画数は、このサイトで決めた数え方（書き順にもとづく、よく使われる数え方のひとつ）を使う。かなの画数に公的に定められた基準はない。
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
    1: { title: 'すっと届く響きの数',
      text: '短く呼びやすい音で、呼ばれたときにすっと耳に届く響きがあるかもしれません。初めて会う場でも、名前を覚えてもらいやすい一面がありそうです。',
      hint: '名前を呼ばれたら、まず笑顔で返してみると、呼びかけた人との距離が縮まりやすいかもしれません。' },
    2: { title: 'やわらかく丸みのある響きの数',
      text: '丸みのある音が並んで、やわらかく耳になじむ響きがあるかもしれません。呼びかける側も、やさしい気持ちになりやすい一面がありそうです。',
      hint: '名前の響きに合う、やわらかな言葉をひとつ添えてみるのもよさそうです。' },
    3: { title: 'はずむ明るい響きの数',
      text: 'はずむような音で、明るく元気な印象を与える響きがあるかもしれません。呼ばれたときに、場の空気がぱっと軽くなる場面もありそうです。',
      hint: '明るい響きに合わせて、声のトーンを少しだけ上げてみるのもよさそうです。' },
    4: { title: '落ち着いた安定感のある響きの数',
      text: '落ち着いた音がそろって、安定感のある印象を与える響きがあるかもしれません。何度呼ばれても、ぶれにくい印象が残りやすい一面がありそうです。',
      hint: '落ち着いた響きを活かして、ゆっくり話す時間をとってみるのもよさそうです。' },
    5: { title: '軽やかに広がる響きの数',
      text: '軽やかな音が広がるように、風通しのよい印象を与える響きがあるかもしれません。新しい場でも、名前がすんなり受け入れられやすい一面がありそうです。',
      hint: '軽やかな響きに合わせて、新しい場所へ一歩出てみるのもよさそうです。' },
    6: { title: 'あたたかく寄りそう響きの数',
      text: 'あたたかい音が重なって、寄りそってくれるような印象を与える響きがあるかもしれません。呼ばれた人が、ほっとする場面もありそうです。',
      hint: 'あたたかい響きに合わせて、身近な人にひとこと声をかけてみるのもよさそうです。' },
    7: { title: '静かに深みのある響きの数',
      text: '静かな音が並んで、深みのある印象を与える響きがあるかもしれません。ゆっくりと呼ぶほど、味わいが増す一面がありそうです。',
      hint: '静かな響きに合わせて、ひとりの時間をゆっくり味わってみるのもよさそうです。' },
    8: { title: 'しっかり頼もしさを感じる響きの数',
      text: 'しっかりとした音で、頼もしさを感じさせる響きがあるかもしれません。大事な場面で呼ばれたときに、存在感が出やすい一面がありそうです。',
      hint: '頼もしい響きに合わせて、任されたことをひと区切りまで進めてみるのもよさそうです。' },
    9: { title: 'ゆったりおおらかな響きの数',
      text: 'ゆったりとした音が広がって、おおらかな印象を与える響きがあるかもしれません。どんな場でも、落ち着いて受けとめられる一面がありそうです。',
      hint: 'おおらかな響きに合わせて、今日の予定をゆったり見わたしてみるのもよさそうです。' },
    11: { title: 'きらりと光る響きの数',
      text: '耳に残る音があって、きらりと印象に残る響きがあるかもしれません。名前を聞いた人が、もう一度確かめたくなる場面もありそうです。',
      hint: '光る響きに合わせて、ひらめいたことをその日のうちに書き留めてみるのもよさそうです。' },
    22: { title: '大きくゆったり広がる響きの数',
      text: '大きくゆったりとした音で、広がりを感じさせる響きがあるかもしれません。ゆっくりと呼ばれるほど、落ち着いた印象になる一面がありそうです。',
      hint: '大きな響きに合わせて、目標を小さな段階に分けて書き出してみるのもよさそうです。' }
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
