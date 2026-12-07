/* まいにち占い箱 返信のクセ診断：8問（各4択）→ 4タイプ（2026-12-07 a-20261207）
 * このサイトで作ったオリジナルの診断。返信の「速さ」（はやめ／ゆっくりめ）と
 * 「温度」（あたたかめ／さらりめ）の2つの軸を組み合わせた4タイプで、
 * タイプ名は「手紙・便」のたとえで自作した（他サイトのタイプ名・質問文・結果文は使っていない）。
 *
 * 判定（このサイトの決め方。color.js と同じ方式）：
 *   各選択肢は main のタイプに +2点、sub のタイプに +1点（sub は軸を1つ共有するとなりのタイプ）。
 *   合計が最も高いタイプを結果にする。8問なので合計点は常に 8×3＝24 点。
 *   同点のときは ①+2点を受けた回数が多いタイプ → ②最初に+2点を受けた質問が早いタイプ → ③TYPE_ORDER の順。
 *   最後に TYPE_ORDER の順で必ず1タイプに決まる。
 *   どの質問でも4タイプが1回ずつ main になり、sub は奇数問＝速さが同じで温度が違うとなり／偶数問＝温度が同じで速さが違うとなり。
 * 結果は「あなた自身の返し方の傾向」を読む読み物。相手の気持ちや、ふたりの関係は判断しない。
 * 回答は画面の中で計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var TYPE_ORDER = ['sokutatsu', 'kaisoku', 'tegami', 'okitegami'];

  var TYPES = {
    sokutatsu: {
      id: 'sokutatsu', name: 'ぽかぽか速達タイプ', short: '速達',
      speed: 'はやめ', temp: 'あたたかめ',
      tagline: 'すぐに、気持ちを添えて返したい人',
      text: 'メッセージに気づいたら、なるべく早く、気持ちのこもった言葉で返したくなる傾向があるかもしれません。テンポよく言葉が行き来するやりとりを楽しみやすいタイプかもしれません。',
      send: '送るときは、短い文でも「！」やスタンプで気持ちを足したくなりやすいかもしれません。「あとで返すね」と先にひとこと送っておくことも多いかもしれません。',
      receive: '受け取るときは、通知に気づくとすぐ開いて、ひとことでも反応したくなりやすいかもしれません。',
      hint: '返事を急ぎたくなったときは、ひと呼吸おいて読み返してから送ってみるのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: 'お気に入りの絵柄のスタンプや、ポップな色のスマホケース。' },
        { kind: 'ラッキーアクション', text: 'スタンプの中から、今日の気分にいちばん近い1つを選んでみる。' }
      ]
    },
    kaisoku: {
      id: 'kaisoku', name: 'すっきり快速タイプ', short: '快速',
      speed: 'はやめ', temp: 'さらりめ',
      tagline: 'すぐに、要点を短く返したい人',
      text: 'メッセージには早めに目を通して、用件を短くまとめて返したくなる傾向があるかもしれません。やりとりを手早く片づけて、次のことに気持ちを向けやすいタイプかもしれません。',
      send: '送るときは、「了解」「〇時に駅で」のように、ひと目でわかる文にまとめやすいかもしれません。スタンプ1つで返事をすませることもあるかもしれません。',
      receive: '受け取るときは、長い文でもまず要点を探して、何を返せばよいかを先につかみやすいかもしれません。',
      hint: 'よく使う短い返事を、自分らしい言い回しで1つ決めておくのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: 'シンプルな形の腕時計や、すっきりしたデザインのペン。' },
        { kind: 'ラッキーアクション', text: 'たまったメッセージを、寝る前の5分で読み終えてみる。' }
      ]
    },
    tegami: {
      id: 'tegami', name: 'じっくり手紙タイプ', short: '手紙',
      speed: 'ゆっくりめ', temp: 'あたたかめ',
      tagline: '時間をかけて、言葉を選んで返したい人',
      text: 'メッセージには、少し時間がかかっても、言葉を選んでていねいに返したくなる傾向があるかもしれません。一通ごとに気持ちを込めることを大切にしやすいタイプかもしれません。',
      send: '送るときは、何度か読み直して言い回しを整えてから送ることが多いかもしれません。うれしい知らせには、少し長めの言葉を添えたくなるかもしれません。',
      receive: '受け取るときは、ゆっくり読める時間を待ってから、ひとつずつ返事を考えやすいかもしれません。',
      hint: '返事を考えているあいだに時間がたちそうなときは、先に「ちゃんと読んだよ」とだけ送っておくのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: '季節の絵柄の便せんや、封をするための小さなシール。' },
        { kind: 'ラッキーアクション', text: '最近うれしかった言葉を、ノートの片すみに書きとめてみる。' }
      ]
    },
    okitegami: {
      id: 'okitegami', name: 'のんびり置き手紙タイプ', short: '置き手紙',
      speed: 'ゆっくりめ', temp: 'さらりめ',
      tagline: '自分のペースで、必要なことをさらりと返したい人',
      text: 'メッセージには、手が空いたときに、必要なことをさらりと返したくなる傾向があるかもしれません。急かしたり急かされたりしない、ゆるやかなやりとりを心地よく感じやすいタイプかもしれません。',
      send: '送るときは、絵文字は控えめに、伝えたいことだけを短く書きやすいかもしれません。返事はまとまった時間にまとめて書くことが多いかもしれません。',
      receive: '受け取るときは、通知が来てもすぐには開かず、落ち着いたときに読むことが多いかもしれません。',
      hint: '急ぎの用件かどうかだけ先に見ておくと、自分のペースを守りながら返しやすいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: '手ざわりのよい手帳や、落ち着いた色のマグカップ。' },
        { kind: 'ラッキーアクション', text: '通知を見ない時間を、1日15分だけ決めてみる。' }
      ]
    }
  };

  // 結果画面の「この診断について」（1〜2文。独自コンテンツであることを明記）
  var ABOUT = 'この返信のクセ診断は、このサイトで作ったオリジナルの読み物で、心理学の研究や既存の診断をもとにしたものではありません。返信の「速さ」と「温度」の2つの軸を組み合わせて、4つのタイプに分けています。';

  // 結果画面の固定の注記：読むのは自分の返し方の傾向だけ（他者の気持ちを断定しない）
  var SCOPE_NOTE = 'この診断が読むのは、あなた自身の返し方の傾向だけです。相手の気持ちや、ふたりの関係を判断するものではありません。返事の速さや長さは、その日の忙しさや場面によっても変わります。';

  // 各問の sub は、奇数問（Q1・Q3・Q5・Q7）が「速さが同じで温度が違う」となり、偶数問が「温度が同じで速さが違う」となり。
  // 選択肢の並び順は問ごとに入れ替えている（並び順は判定に影響しない）。
  var QUESTIONS = [
    {
      text: '友だちから「今ひま？」とだけメッセージが届きました。近いのは？',
      choices: [
        { text: '少し様子を見て、用件を想像しながら返す', main: 'tegami', sub: 'okitegami' },
        { text: '気づいたらすぐ「ひまだよ、どうしたの？」と返す', main: 'sokutatsu', sub: 'kaisoku' },
        { text: '手が空いたときに、短く返す', main: 'okitegami', sub: 'tegami' },
        { text: 'すぐに「ひま」とだけ返す', main: 'kaisoku', sub: 'sokutatsu' }
      ]
    },
    {
      text: '長めのメッセージを受け取ったら？',
      choices: [
        { text: 'すぐ読んで、まず「読んだよ！」とひとこと返す', main: 'sokutatsu', sub: 'tegami' },
        { text: '要点をつかんで、短くまとめて返す', main: 'kaisoku', sub: 'okitegami' },
        { text: '時間をとって、ひとつずつていねいに返事を書く', main: 'tegami', sub: 'sokutatsu' },
        { text: '落ち着いて読める時間まで、いったん置いておく', main: 'okitegami', sub: 'kaisoku' }
      ]
    },
    {
      text: 'スタンプや絵文字の使い方は？',
      choices: [
        { text: 'スタンプ1つで返すことも多い', main: 'kaisoku', sub: 'sokutatsu' },
        { text: 'あまり使わず、文字だけで返すことが多い', main: 'okitegami', sub: 'tegami' },
        { text: '気持ちを伝えたくて、つい多めに使う', main: 'sokutatsu', sub: 'kaisoku' },
        { text: '文に合うものを選んで、ここぞというときに使う', main: 'tegami', sub: 'okitegami' }
      ]
    },
    {
      text: '返事を書いて、送る前にすることは？',
      choices: [
        { text: '何度か読み直して、言い回しを整える', main: 'tegami', sub: 'sokutatsu' },
        { text: '思いついたまま、すぐ送る', main: 'kaisoku', sub: 'okitegami' },
        { text: '「！」や顔文字を足したくなる', main: 'sokutatsu', sub: 'tegami' },
        { text: '書きかけのまま、しばらく置いておくこともある', main: 'okitegami', sub: 'kaisoku' }
      ]
    },
    {
      text: 'グループのやりとりでは？',
      choices: [
        { text: '読むのが中心で、必要なときだけ書き込む', main: 'okitegami', sub: 'tegami' },
        { text: '話題にすぐ反応して、にぎやかに返す', main: 'sokutatsu', sub: 'kaisoku' },
        { text: '流れをひととおり読んでから、まとめて気持ちを書く', main: 'tegami', sub: 'okitegami' },
        { text: '決まったことや予定だけ確かめて、短く返す', main: 'kaisoku', sub: 'sokutatsu' }
      ]
    },
    {
      text: 'すぐには返事ができないとき、近いのは？',
      choices: [
        { text: '自分のペースで返せばいいと思っている', main: 'okitegami', sub: 'kaisoku' },
        { text: 'ちゃんと返したくて、言葉を考えているうちに時間がたつ', main: 'tegami', sub: 'sokutatsu' },
        { text: '「あとで返すね！」とだけ先に送っておく', main: 'sokutatsu', sub: 'tegami' },
        { text: 'すぐ返せる短い内容にまとめてしまう', main: 'kaisoku', sub: 'okitegami' }
      ]
    },
    {
      text: '友だちから、うれしい知らせが届いたら？',
      choices: [
        { text: 'すぐに「おめでとう」とだけ短く送る', main: 'kaisoku', sub: 'sokutatsu' },
        { text: 'すぐに「おめでとう！」をにぎやかに送る', main: 'sokutatsu', sub: 'kaisoku' },
        { text: '落ち着いたころに、短くお祝いを伝える', main: 'okitegami', sub: 'tegami' },
        { text: '伝えたい言葉を考えて、少し長めに送る', main: 'tegami', sub: 'okitegami' }
      ]
    },
    {
      text: '心地よいと感じるやりとりに近いのは？',
      choices: [
        { text: '時間がかかっても、言葉がていねいなやりとり', main: 'tegami', sub: 'sokutatsu' },
        { text: 'お互いに急かさない、ゆるやかなやりとり', main: 'okitegami', sub: 'kaisoku' },
        { text: '用件が早く片づく、すっきりしたやりとり', main: 'kaisoku', sub: 'okitegami' },
        { text: 'テンポよく、気持ちが行き来するやりとり', main: 'sokutatsu', sub: 'tegami' }
      ]
    }
  ];

  var NOTICE =
    'この返信のクセ診断は、楽しむための娯楽コンテンツです。メッセージの返し方についての質問から傾向をタイプに分けて読むもので、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';

  /* answers：各問の選択肢番号（0〜3）。未回答は null。
   * 戻り値：{ ok: true, type, scores, ranking } または { ok: false, missing: [未回答の質問番号] } */
  function computeResult(answers) {
    var missing = [];
    QUESTIONS.forEach(function (_, qi) {
      var a = answers ? answers[qi] : null;
      if (a === null || a === undefined || !QUESTIONS[qi].choices[a]) missing.push(qi);
    });
    if (missing.length) return { ok: false, missing: missing };

    var stats = {};
    TYPE_ORDER.forEach(function (id) { stats[id] = { points: 0, mainCount: 0, firstMain: Infinity }; });
    QUESTIONS.forEach(function (q, qi) {
      var c = q.choices[answers[qi]];
      stats[c.main].points += 2;
      stats[c.main].mainCount += 1;
      if (stats[c.main].firstMain === Infinity) stats[c.main].firstMain = qi;
      stats[c.sub].points += 1;
    });

    var ranking = TYPE_ORDER.slice().sort(function (a, b) {
      var sa = stats[a];
      var sb = stats[b];
      if (sb.points !== sa.points) return sb.points - sa.points;
      if (sb.mainCount !== sa.mainCount) return sb.mainCount - sa.mainCount;
      if (sa.firstMain !== sb.firstMain) return sa.firstMain - sb.firstMain;
      return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
    });
    return { ok: true, type: ranking[0], scores: stats, ranking: ranking };
  }

  var api = {
    TYPE_ORDER: TYPE_ORDER,
    TYPES: TYPES,
    QUESTIONS: QUESTIONS,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    SCOPE_NOTE: SCOPE_NOTE,
    ABOUT: ABOUT,
    computeResult: computeResult
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_HENSHIN = api;
})(typeof window !== 'undefined' ? window : globalThis);
