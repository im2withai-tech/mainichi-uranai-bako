/* まいにち占い箱 血液型タイプ診断（質問式）：8問（各4択）→ 4タイプ（2026-12-07 a-20261207）
 * 実際の血液型はたずねない・選ばせない・当てない。質問への答え（ふだんの行動のくせ）を、
 * よく知られた血液型のイメージになぞらえて「A型タイプ」等に分ける読み物。
 * 血液型と性格の関係を示すものではなく、科学的な診断ではない（ページ・結果画面に強めに明記）。
 * 各タイプに「強み」と「気をつけたいこと」を1つずつ載せ、タイプのあいだに優劣をつけない。
 * 健康・医療の話題には触れない。
 *
 * 判定（このサイトの決め方。color.js・henshin.js と同じ方式）：
 *   各選択肢は main のタイプに +2点、sub のタイプに +1点。合計が最も高いタイプを結果にする。
 *   8問なので合計点は常に 8×3＝24 点。
 *   同点のときは ①+2点を受けた回数が多いタイプ → ②最初に+2点を受けた質問が早いタイプ → ③TYPE_ORDER の順。
 *   どの質問でも4タイプが1回ずつ main になる。sub は問ごとに組み合わせを変えている
 *   （A–O・B–AB／A–B・O–AB／A–AB・B–O の3通りを順にくり返す）。
 * 回答は画面の中で計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var TYPE_ORDER = ['a', 'b', 'o', 'ab'];

  var TYPES = {
    a: {
      id: 'a', name: 'A型タイプ', short: 'A',
      tagline: '段取りと気くばりを大切にしやすいタイプ',
      text: '物事を順番に整えて、まわりにも気を配りながら進めたくなる傾向があるかもしれません。準備ができていると、落ち着いて力を出しやすいタイプかもしれません。',
      strength: '前もって準備を整え、ひとつずつていねいに仕上げていけるところが強みかもしれません。',
      caution: '細かいところまで気になって、ひとりで抱え込みやすいかもしれません。',
      people: '人と過ごすときは、予定や持ち物をそっと確かめておく役になりやすいかもしれません。',
      hint: '「ここまでできたら十分」と線を引く時間を、ひとつ決めておくのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: 'ページの区切りがはっきりした手帳や、仕切りのあるペンケース。' },
        { kind: 'ラッキーアクション', text: '明日の持ち物を、寝る前にひとまとめにしておく。' }
      ]
    },
    b: {
      id: 'b', name: 'B型タイプ', short: 'B',
      tagline: '好奇心と自由な発想を大切にしやすいタイプ',
      text: '面白そうだと思ったことに、まっすぐ向かっていきたくなる傾向があるかもしれません。自分のペースで動けると、のびのび力を出しやすいタイプかもしれません。',
      strength: '興味のあることに思い切り打ち込み、新しい楽しみを見つけられるところが強みかもしれません。',
      caution: '興味が次々にわいて、ひとつのことに区切りをつけるタイミングに迷いやすいかもしれません。',
      people: '人と過ごすときは、「これやってみない？」と新しい遊びを持ちかける役になりやすいかもしれません。',
      hint: '夢中になる前に、今日いちばんやりたいことを1つだけ決めておくのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: '持ち歩ける小さなスケッチ帳や、好きな柄の靴下。' },
        { kind: 'ラッキーアクション', text: '朝の支度を、いつもと違う順番でしてみる。' }
      ]
    },
    o: {
      id: 'o', name: 'O型タイプ', short: 'O',
      tagline: 'おおらかさとまとめ役を大切にしやすいタイプ',
      text: 'みんなの意見を聞きながら、全体をおおらかにまとめたくなる傾向があるかもしれません。人と力を合わせると、気持ちよく力を出しやすいタイプかもしれません。',
      strength: '場の空気をまとめて、みんなをひとつの方向へ引っぱっていけるところが強みかもしれません。',
      caution: 'みんなのことを考えているうちに、自分の用事があと回しになりやすいかもしれません。',
      people: '人と過ごすときは、行き先や役割をさっと決めるまとめ役になりやすいかもしれません。',
      hint: 'みんなの予定を決めるときに、自分の予定もひとつ書き添えておくのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーフード', text: '大皿で取り分ける料理や、みんなで分けられるお菓子。' },
        { kind: 'ラッキーアクション', text: '友だちや家族を、気軽なお茶にさそってみる。' }
      ]
    },
    ab: {
      id: 'ab', name: 'AB型タイプ', short: 'AB',
      tagline: '冷静さと自分なりの視点を大切にしやすいタイプ',
      text: '一歩引いたところから全体をながめて、自分なりのやり方を考えたくなる傾向があるかもしれません。ひとりの時間と人と過ごす時間の両方があると、力を出しやすいタイプかもしれません。',
      strength: '落ち着いて状況を見渡し、ほかの人とは違う角度から考えられるところが強みかもしれません。',
      caution: '考えていることを胸にしまったまま、言葉にしないことが多いかもしれません。',
      people: '人と過ごすときは、話が行きづまったときに別の見方を出す役になりやすいかもしれません。',
      hint: '思いついたことを、ひとことだけでも声に出してみるのもいいかもしれません。',
      lucky: [
        { kind: 'ラッキーアイテム', text: '飾りの少ないすっきりしたノートや、透明な小物入れ。' },
        { kind: 'ラッキーアクション', text: '身近な物を1つ、上・横・裏からながめてみる。' }
      ]
    }
  };

  // 結果画面の「この診断について」（1〜2文。独自コンテンツであることを明記）
  var ABOUT = 'この血液型タイプ診断は、このサイトで作ったオリジナルの読み物で、研究や医学の知見をもとにしたものではありません。質問への答えを、よく知られた血液型のイメージになぞらえて4つのタイプに分けています。';

  // 「この診断でわかること・わからないこと」（ページ冒頭と結果画面に同じ文を置く。娯楽明記を強める）
  var LIMIT_NOTE = 'この診断は、ふだんの行動のくせを4つのタイプに分けて楽しむ読み物です。あなたの実際の血液型をたずねたり当てたりするものではなく、血液型と性格の関係を示すものでもありません。結果が実際の血液型と違っていても、まったく問題ありません。科学的な診断ではないので、自分やまわりの人を血液型で決めつけたり、人を判断する材料にしたりはしないでください。';

  // 4タイプのあいだに優劣はないことの注記（結果画面とタイプ一覧の下に置く）
  var EQUAL_NOTE = '4つのタイプに、良い・悪いや上下はありません。どのタイプにも、それぞれの強みと気をつけたいことがあります。';

  var QUESTIONS = [
    {
      text: '旅行の準備、近いのは？',
      choices: [
        { text: '行きたい場所だけ決めて、あとはその場で考える', main: 'b', sub: 'ab' },
        { text: '持ち物リストを作って、前日までにそろえる', main: 'a', sub: 'o' },
        { text: '必要なものを見きわめて、身軽にまとめる', main: 'ab', sub: 'b' },
        { text: 'いっしょに行く人の希望を聞いて、全体の予定を組む', main: 'o', sub: 'a' }
      ]
    },
    {
      text: '新しいことを始めるときは？',
      choices: [
        { text: 'いくつかの方法を比べて、自分なりのやり方を見つける', main: 'ab', sub: 'o' },
        { text: '仲間をさそって、いっしょに始める', main: 'o', sub: 'ab' },
        { text: 'やり方を調べて、順番を決めてから始める', main: 'a', sub: 'b' },
        { text: '面白そうなら、まず手を動かしてみる', main: 'b', sub: 'a' }
      ]
    },
    {
      text: '休みの日の過ごし方に近いのは？',
      choices: [
        { text: '友だちや家族と出かける', main: 'o', sub: 'b' },
        { text: '気分しだいで、思いついたことをする', main: 'b', sub: 'o' },
        { text: 'ひとりの時間と、人と会う時間の両方をとりたい', main: 'ab', sub: 'a' },
        { text: '用事をすませてから、ゆっくりする', main: 'a', sub: 'ab' }
      ]
    },
    {
      text: 'みんなで話し合うとき、自分に近いのは？',
      choices: [
        { text: '話をまとめて、決めるところまで進める', main: 'o', sub: 'a' },
        { text: '少し離れたところから、気づいたことを伝える', main: 'ab', sub: 'b' },
        { text: 'みんなの意見が出そろうまで、ていねいに聞く', main: 'a', sub: 'o' },
        { text: '思いついたアイデアを、どんどん出す', main: 'b', sub: 'ab' }
      ]
    },
    {
      text: '机やかばんの中は？',
      choices: [
        { text: '決まった場所に、決まった物が入っている', main: 'a', sub: 'b' },
        { text: '時期によって、すっきりしたりにぎやかだったり', main: 'ab', sub: 'o' },
        { text: '好きな物が多くて、にぎやか', main: 'b', sub: 'a' },
        { text: 'だいたい片づいていれば十分', main: 'o', sub: 'ab' }
      ]
    },
    {
      text: '予定が急に変わったら？',
      choices: [
        { text: '新しい展開を楽しむ', main: 'b', sub: 'o' },
        { text: '少しとまどうけれど、すぐに予定を組み直す', main: 'a', sub: 'ab' },
        { text: '「まあ、なんとかなる」と気持ちを切り替える', main: 'o', sub: 'b' },
        { text: '状況を見て、いちばんよさそうな案を考える', main: 'ab', sub: 'a' }
      ]
    },
    {
      text: '人から頼まれごとをしたら？',
      choices: [
        { text: 'できることとできないことを、はっきり伝える', main: 'ab', sub: 'b' },
        { text: 'ていねいに、きっちり仕上げたい', main: 'a', sub: 'o' },
        { text: '「まかせて」と引き受けて、まわりの人も巻き込む', main: 'o', sub: 'a' },
        { text: '興味がわけば、思い切り打ち込む', main: 'b', sub: 'ab' }
      ]
    },
    {
      text: '自分を表すことばに近いのは？',
      choices: [
        { text: 'おおらか', main: 'o', sub: 'ab' },
        { text: 'きちょうめん', main: 'a', sub: 'b' },
        { text: '冷静', main: 'ab', sub: 'o' },
        { text: '自由', main: 'b', sub: 'a' }
      ]
    }
  ];

  var NOTICE =
    'この血液型タイプ診断は、楽しむための娯楽コンテンツです。実際の血液型をたずねたり当てたりするものではありません。質問への答えを、よく知られた血液型のイメージになぞらえてタイプに分けて読むもので、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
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
    LIMIT_NOTE: LIMIT_NOTE,
    EQUAL_NOTE: EQUAL_NOTE,
    ABOUT: ABOUT,
    computeResult: computeResult
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_KETSUEKI = api;
})(typeof window !== 'undefined' ? window : globalThis);
