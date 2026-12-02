/* まいにち占い箱 相性診断：ふたりの誕生数の組み合わせテーマ
 * 計算（このサイトの決め方）：
 *   1. それぞれの生年月日から、誕生日運勢と同じ方法で誕生数を出す（seitan.js の lifePath を使う）。
 *   2. 組み合わせでは 11 は 1+1 = 2、22 は 2+2 = 4 として読む（1〜9 の 81 通りにそろえるため）。
 *   3. 文は「1人目の数のテーマ」×「2人目の数のテーマ」＋「ふたりの数の和を1桁にした数」の関係のひとこと。
 * 相性の良し悪し・点数・順位はつけない。相手の気持ちや関係のゆくえを決めつけない。
 * 実在の人を傷つけたり、からかったりする表現は書かない。
 * 入力された生年月日は計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var isNode = typeof module !== 'undefined' && module.exports;
  var seitan = isNode ? require('./seitan.js') : global.MAINICHI_SEITAN;

  // 各数が組み合わせに持ち寄るもの
  var THEMES = {
    1: '最初に声をあげる思いきりのよさ',
    2: '相手の気持ちをくみとるやさしさ',
    3: '何気ない時間をはずませる明るさ',
    4: '同じことを続けていける根気づよさ',
    5: '知らない場所へ連れ出す軽やかさ',
    6: 'ほっとできる居場所をつくる心くばり',
    7: '静かに考えを深める落ち着き',
    8: 'ゴールを決めて動き出す実行力',
    9: 'どんな考えも受けとめるおおらかさ'
  };

  // ふたりの数の和を1桁にした数 → 関係のひとこと
  var RELATIONS = {
    1: { title: 'いっしょに始める組み合わせ',
      text: 'ふたりで新しいことを始めると、それぞれの持ち味が出やすい関係かもしれません。「やってみよう」の一言が、ふたりの合図になりそうです。' },
    2: { title: '歩幅を合わせる組み合わせ',
      text: 'おたがいの気持ちを確かめながら、同じ歩幅で進んでいける関係かもしれません。ゆっくり話す時間が、ふたりの心地よさにつながりそうです。' },
    3: { title: '笑いが生まれる組み合わせ',
      text: 'なんでもない会話から、楽しいアイデアや笑いが生まれやすい関係かもしれません。思いついたことを気軽に伝え合うと、さらに広がりそうです。' },
    4: { title: '土台を育てる組み合わせ',
      text: '小さな約束や習慣をふたりで積み重ねて、安心できる土台を育てていける関係かもしれません。続けてきたことを振り返ると、うれしい発見がありそうです。' },
    5: { title: '新しい風を呼ぶ組み合わせ',
      text: 'いっしょにいると、いつもと違う場所や出来事を楽しみやすい関係かもしれません。ときどき予定を変えてみることが、ふたりの刺激になりそうです。' },
    6: { title: 'ぬくもりを分け合う組み合わせ',
      text: 'おたがいを気づかい、あたたかい時間を分け合える関係かもしれません。「ありがとう」を言葉にすると、そのぬくもりがさらに伝わりそうです。' },
    7: { title: '深く語り合う組み合わせ',
      text: '好きなことや考えていることを、じっくり語り合える関係かもしれません。おたがいの一人の時間も大切にすると、話がいっそう深まりそうです。' },
    8: { title: '目標に向かう組み合わせ',
      text: '同じ目標に向かって、役割を分けながら進めていける関係かもしれません。ひと区切りごとに、おたがいをねぎらう時間をつくるのもよさそうです。' },
    9: { title: '視野を広げ合う組み合わせ',
      text: 'おたがいの違いを面白がりながら、視野を広げ合える関係かもしれません。相手の考えを「そういう見方もあるね」と受けとめると、楽しく話が進みそうです。' }
  };

  // ふたりの数の和を1桁にした数 → ふたりで次にできること（小さな行動の提案を1つ。押しつけない書き方）
  var NEXT_STEPS = {
    1: 'ふたりとも初めての小さなこと（行ったことのない散歩道、作ったことのない料理など）を1つ選んで、いっしょに試してみるのはどうでしょう。',
    2: '今週あったことを、ひとりずつ順番に話してみるのはどうでしょう。聞く側は最後まで口をはさまずに聞いてみると、話しやすさが変わるかもしれません。',
    3: 'さいきん笑ったことや面白かったことを、1つずつ教え合ってみるのはどうでしょう。',
    4: 'ふたりで続けられそうな小さな習慣（週に一度、ゆっくりお茶を飲む時間など）を1つ決めてみるのはどうでしょう。',
    5: 'いつもの道や週末の過ごし方を、1か所だけ変えてみるのはどうでしょう。',
    6: '最近うれしかった相手のふるまいを1つ思い出して、言葉にして伝えてみるのはどうでしょう。',
    7: 'おたがいの好きな本・映画・音楽を1つずつ紹介し合ってみるのはどうでしょう。',
    8: 'ふたりでやってみたいことを1つ決めて、それぞれの担当を分けてみるのはどうでしょう。',
    9: '相手が好きなものを1つ選んで、自分も体験してみるのはどうでしょう。'
  };

  // 「ふたりで次にできること」欄に、関係数によらず固定で1つ添える文（ura-writer 執筆。一字も変えない）
  var NEXT_STEP_CARE = '相手が気が進まないときや、自分が乗り気でないときは、無理に試さなくて大丈夫です。ふたりの関係がつらい、こわいと感じるときは、ひとりで抱え込まず、このページにある公的な相談窓口をご利用ください。';

  var SAME_NOTE ='同じ数どうしなので、大切にしたいことや感じ方が似ている場面も多いかもしれません。';

  var NOTICE =
    'この相性診断は、楽しむための娯楽コンテンツです。ふたりの生年月日の数字から読むテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';
  var RELATION_NOTE = 'ふたりの相性の良し悪しを決めたり、点数や順位をつけたりするものではありません。相手の気持ちや関係のゆくえを言い当てるものでもありません。実在の人を傷つけたり、からかったりする使い方はしないでください。';

  function digitRoot(n) {
    while (n > 9) {
      n = String(n).split('').reduce(function (acc, c) { return acc + Number(c); }, 0);
    }
    return n;
  }

  /* 11 → 2、22 → 4。1〜9 はそのまま */
  function baseNumber(n) { return digitRoot(n); }

  /* 1〜9 の2つの数 → { a, b, relation, relationInfo, text } */
  function pairText(a, b) {
    var rel = digitRoot(a + b);
    var text = 'ふたりの組み合わせは、1人目の「' + THEMES[a] + '」と、2人目の「' + THEMES[b] + '」の掛け合わせです。' +
      RELATIONS[rel].text;
    if (a === b) text += SAME_NOTE;
    return { a: a, b: b, relation: rel, relationInfo: RELATIONS[rel], text: text, next: NEXT_STEPS[rel] };
  }

  /* 2人の生年月日 → { ok, first, second, pair } または { ok: false, who: 1|2, reason } */
  function compute(birth1, birth2, today) {
    var r1 = seitan.lifePath(birth1, today);
    if (!r1.ok) return { ok: false, who: 1, reason: r1.reason };
    var r2 = seitan.lifePath(birth2, today);
    if (!r2.ok) return { ok: false, who: 2, reason: r2.reason };
    var b1 = baseNumber(r1.number);
    var b2 = baseNumber(r2.number);
    return {
      ok: true,
      first: { number: r1.number, master: r1.master, base: b1 },
      second: { number: r2.number, master: r2.master, base: b2 },
      pair: pairText(b1, b2)
    };
  }

  var api = {
    THEMES: THEMES,
    RELATIONS: RELATIONS,
    NEXT_STEPS: NEXT_STEPS,
    NEXT_STEP_CARE: NEXT_STEP_CARE,
    SAME_NOTE: SAME_NOTE,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    RELATION_NOTE: RELATION_NOTE,
    ERROR_MESSAGES: seitan.ERROR_MESSAGES,
    MIN_YEAR: seitan.MIN_YEAR,
    digitRoot: digitRoot,
    baseNumber: baseNumber,
    pairText: pairText,
    compute: compute
  };

  if (isNode) {
    module.exports = api;
  }
  global.MAINICHI_AISHO = api;
})(typeof window !== 'undefined' ? window : globalThis);
