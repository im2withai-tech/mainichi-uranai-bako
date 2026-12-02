/* まいにち占い箱 カラー診断：5問（各4択）→ 6つのテーマカラー
 * 判定（このサイトの決め方）：
 *   各選択肢は main の色に +2点、sub の色に +1点。合計が最も高い色を結果にする。
 *   同点のときは ①+2点を受けた回数が多い色 → ②最初に+2点を受けた質問が早い色 → ③COLOR_ORDER の順。
 *   最後に COLOR_ORDER の順で必ず1色に決まる。
 * 結果は「しっくりきそうな色・気分に寄り添う色」という読み物。パーソナルカラー（肌・髪・瞳の色との相性）の
 * 診断ではなく、画面の質問だけではそれは判定できない（ページにも明記する）。
 * 回答は画面の中で計算に使うだけで、保存・送信はしない（DOM 非依存・Node でテスト可能）。
 */
(function (global) {
  'use strict';

  var COLOR_ORDER = ['sakura', 'yamabuki', 'wakaba', 'sora', 'fuji', 'kinari'];

  var COLORS = {
    sakura: {
      id: 'sakura', name: 'さくら色',
      tagline: 'やさしさを分け合いたい気分の色',
      text: '人の気持ちに寄りそい、やわらかな空気をつくることを大切にしているときに、しっくりきそうな色です。小物やハンカチなど、目に入るところに少し取り入れてみると、気分がほどけやすいかもしれません。',
      hint: '誰かを気づかった日は、自分にもやさしい言葉をひとつかけてあげるのもよさそうです。'
    },
    yamabuki: {
      id: 'yamabuki', name: '山吹色',
      tagline: 'わくわくを広げたい気分の色',
      text: '新しい予定や楽しいことに向かって、気持ちが前を向いているときにしっくりきそうな色です。ノートの表紙やペンなど、手元に小さく置いてみると、明るい気分を思い出しやすいかもしれません。',
      hint: '楽しみな予定を1つカレンダーに書きこんでみると、毎日の張り合いになるかもしれません。'
    },
    wakaba: {
      id: 'wakaba', name: '若葉色',
      tagline: 'のびのびと整えたい気分の色',
      text: '自然の中で深呼吸するような、落ち着いた心地よさを求めているときに寄りそいそうな色です。植物や緑の小物をそばに置いてみると、ひと息つくきっかけになるかもしれません。',
      hint: '少しだけ外の空気を吸いに出てみると、気持ちが整いやすくなるかもしれません。'
    },
    sora: {
      id: 'sora', name: '空色',
      tagline: 'すっきり軽やかでいたい気分の色',
      text: '頭の中をすっきりさせて、軽やかに動きたいときにしっくりきそうな色です。シャツやカップなど、毎日使うものに取り入れてみると、気分を切り替える合図になるかもしれません。',
      hint: 'やり終えたことに1本ずつ線を引いて消していくと、すっきりした気分で進めやすいかもしれません。'
    },
    fuji: {
      id: 'fuji', name: '藤色',
      tagline: '自分の世界にひたりたい気分の色',
      text: '好きな本や音楽、自分だけの時間をゆっくり味わいたいときに寄りそいそうな色です。しおりやブックカバーなど、ひとりの時間に使うものに選んでみるのもよさそうです。',
      hint: '寝る前の10分を、好きなものにひたる時間にしてみるのもよさそうです。'
    },
    kinari: {
      id: 'kinari', name: '生成り色',
      tagline: 'ほっと落ち着きたい気分の色',
      text: 'いつもの暮らしを丁寧に整えて、ほっとできる時間を大切にしたいときに寄りそいそうな色です。タオルや器など、肌や手にふれるものに取り入れてみると、落ち着いた気分になりやすいかもしれません。',
      hint: 'あたたかい飲み物をゆっくり味わう時間を、ひとつ予定に入れてみるのもよさそうです。'
    }
  };

  /* 結果の追加項目（2026-12-02 第4次改修）。判定には使わない表示用の文。新規に執筆。
   * people（人と過ごすとき）／alone（ひとりの時間）／lucky（色にちなんだラッキー提案 2個）。 */
  var DETAILS = {
    sakura: {
      people: '人と過ごすときは、相手の話にやさしく相づちを打ち、場の空気をやわらげる役になりやすいかもしれません。久しぶりの友人に、近況をたずねるひとことを送ってみるのもよさそうです。',
      alone: 'ひとりの時間には、肌ざわりのよい部屋着に着替えて、ゆったり過ごすのが心地よいかもしれません。好きな香りのものを、そばに置いてみるのもよさそうです。',
      lucky: [
        { kind: 'ラッキーフード', text: 'いちごを使ったお菓子や、桜もち。' },
        { kind: 'ラッキーアイテム', text: 'うすいピンクのハンカチやマグカップ。' }
      ]
    },
    yamabuki: {
      people: '人と過ごすときは、「今度ここに行こう」と楽しい予定を持ちかける側になりやすいかもしれません。わくわくした気持ちを言葉にすると、周りにも明るさが広がりそうです。',
      alone: 'ひとりの時間には、行ってみたい場所や気になるものを調べて、次の楽しみを育ててみるのもよさそうです。',
      lucky: [
        { kind: 'ラッキーフード', text: '卵焼きやオムライス、かぼちゃの煮物など、黄色いごはん。' },
        { kind: 'ラッキーアイテム', text: '山吹色の表紙のノートや、黄色いペン。' }
      ]
    },
    wakaba: {
      people: '人と過ごすときは、みんなが落ち着いていられるように、自然と気を配る側になりやすいかもしれません。外で会う約束にすると、のびのび話せそうです。',
      alone: 'ひとりの時間には、公園のベンチや窓辺など、緑が見える場所でぼんやりするのが心地よいかもしれません。',
      lucky: [
        { kind: 'ラッキーフード', text: '枝豆や、抹茶のお菓子。' },
        { kind: 'ラッキーアイテム', text: '小さな観葉植物や、葉っぱ柄のハンカチ。' }
      ]
    },
    sora: {
      people: '人と過ごすときは、ふと面白い見方を出して、会話の流れを変える役になりやすいかもしれません。予定をつめこまず、気軽に会うくらいがちょうどよさそうです。',
      alone: 'ひとりの時間には、部屋を少し片づけたり、やることを書き出したりして、頭の中をすっきりさせるのが心地よいかもしれません。',
      lucky: [
        { kind: 'ラッキーフード', text: 'ラムネやソーダ味のゼリーなど、水色のお菓子。' },
        { kind: 'ラッキーアイテム', text: '水色のシャツや、透明なグラス。' }
      ]
    },
    fuji: {
      people: '人と過ごすときは、好きな本や映画の話で、相手と深く通じ合える場面がありそうです。大人数より、気心の知れた人と静かに話す時間が心地よいかもしれません。',
      alone: 'ひとりの時間には、明かりを少し落として、好きな物語や音楽にひたってみるのもよさそうです。',
      lucky: [
        { kind: 'ラッキーフード', text: 'ぶどうやブルーベリーを使ったデザート。' },
        { kind: 'ラッキーアイテム', text: '藤色のしおりや、ブックカバー。' }
      ]
    },
    kinari: {
      people: '人と過ごすときは、あたたかい飲み物やちょっとしたお菓子で、相手をもてなす場面がありそうです。いつもの場所で、いつものメンバーと過ごす時間が心地よいかもしれません。',
      alone: 'ひとりの時間には、タオルをたたみ直したり、器を選んだりして、暮らしをていねいに整えるのが心地よいかもしれません。',
      lucky: [
        { kind: 'ラッキーフード', text: 'ミルクティーや、素朴な白いパン。' },
        { kind: 'ラッキーアイテム', text: 'コットンのタオルや、生成りのエプロン。' }
      ]
    }
  };
  COLOR_ORDER.forEach(function (id) {
    COLORS[id].people = DETAILS[id].people;
    COLORS[id].alone = DETAILS[id].alone;
    COLORS[id].lucky = DETAILS[id].lucky;
  });

  // 結果画面の「この診断について」（第4次改修。このサイト独自のコンテンツで、伝統的な占術の背景はない）
  var ABOUT = 'このカラー診断は、このサイトで作ったオリジナルの読み物で、伝統的な占いや色彩心理の研究をもとにしたものではありません。ラッキーフードやアイテムは、テーマカラーにちなんだ遊びの提案です。';

  var QUESTIONS = [
    {
      text: '休みの日の朝、最初にしたくなることは？',
      choices: [
        { text: '窓を開けて、外の空気を入れる', main: 'sora', sub: 'wakaba' },
        { text: '好きな飲み物を、ゆっくりいれる', main: 'kinari', sub: 'sakura' },
        { text: '気になっていた場所へ出かける準備をする', main: 'yamabuki', sub: 'wakaba' },
        { text: '読みかけの本や作りかけのものの続きにふれる', main: 'fuji', sub: 'kinari' }
      ]
    },
    {
      text: '部屋に1つだけ新しく置くなら？',
      choices: [
        { text: '小さな観葉植物', main: 'wakaba', sub: 'kinari' },
        { text: 'やわらかい手ざわりのクッション', main: 'sakura', sub: 'kinari' },
        { text: '出かけた先で見つけた雑貨', main: 'yamabuki', sub: 'fuji' },
        { text: '静かな明かりのランプ', main: 'fuji', sub: 'sora' }
      ]
    },
    {
      text: '友だちと過ごすとき、自分に近いのは？',
      choices: [
        { text: '話をじっくり聞いて、うなずく側', main: 'sakura', sub: 'wakaba' },
        { text: '次に行く場所や予定を提案する側', main: 'yamabuki', sub: 'sakura' },
        { text: 'みんなが落ち着けるように気を配る側', main: 'wakaba', sub: 'sora' },
        { text: 'ふと面白い見方を出す側', main: 'sora', sub: 'fuji' }
      ]
    },
    {
      text: '気分を切り替えたいとき、したくなるのは？',
      choices: [
        { text: '散歩をして、景色をながめる', main: 'wakaba', sub: 'sora' },
        { text: '音楽や映画にひたる', main: 'fuji', sub: 'sakura' },
        { text: '気の合う人と話して笑う', main: 'sakura', sub: 'yamabuki' },
        { text: '部屋を片づけて整える', main: 'kinari', sub: 'wakaba' }
      ]
    },
    {
      text: '今の気分に近いことばは？',
      choices: [
        { text: 'ほっとしたい', main: 'kinari', sub: 'wakaba' },
        { text: 'わくわくしたい', main: 'yamabuki', sub: 'sora' },
        { text: 'すっきりしたい', main: 'sora', sub: 'kinari' },
        { text: 'やさしい気持ちでいたい', main: 'sakura', sub: 'fuji' }
      ]
    }
  ];

  var NOTICE =
    'このカラー診断は、楽しむための娯楽コンテンツです。質問への答えから連想する色のテーマで、科学的な根拠にもとづくものではなく、あなたの性格や将来を断定・保証するものではありません。就職・採用・医療・進路などの判断には使わず、深刻な悩みがある場合は、一人で抱え込まず公的な相談窓口をご利用ください（心の悩みは『よりそいホットライン』0120-279-338＝24時間・無料、契約や買い物のトラブルは『消費者ホットライン』188）。';
  var RESULT_NOTE = '※これは楽しむための読み物です。結果は将来を保証するものではありません。';
  var LIMIT_NOTE = 'このカラー診断は、気分やイメージから連想した「テーマカラー」を出す読み物です。肌・髪・瞳の色との相性を見る「パーソナルカラー診断」ではありません。画面の質問だけでは、本当に似合う色を判定することはできません。';

  /* answers：各問の選択肢番号（0〜3）。未回答は null。
   * 戻り値：{ ok: true, color, scores } または { ok: false, missing: [未回答の質問番号] } */
  function computeResult(answers) {
    var missing = [];
    QUESTIONS.forEach(function (_, qi) {
      var a = answers ? answers[qi] : null;
      if (a === null || a === undefined || !QUESTIONS[qi].choices[a]) missing.push(qi);
    });
    if (missing.length) return { ok: false, missing: missing };

    var stats = {};
    COLOR_ORDER.forEach(function (id) { stats[id] = { points: 0, mainCount: 0, firstMain: Infinity }; });
    QUESTIONS.forEach(function (q, qi) {
      var c = q.choices[answers[qi]];
      stats[c.main].points += 2;
      stats[c.main].mainCount += 1;
      if (stats[c.main].firstMain === Infinity) stats[c.main].firstMain = qi;
      stats[c.sub].points += 1;
    });

    var ranked = COLOR_ORDER.slice().sort(function (a, b) {
      var sa = stats[a];
      var sb = stats[b];
      if (sb.points !== sa.points) return sb.points - sa.points;
      if (sb.mainCount !== sa.mainCount) return sb.mainCount - sa.mainCount;
      if (sa.firstMain !== sb.firstMain) return sa.firstMain - sb.firstMain;
      return COLOR_ORDER.indexOf(a) - COLOR_ORDER.indexOf(b);
    });
    return { ok: true, color: ranked[0], scores: stats };
  }

  var api = {
    COLOR_ORDER: COLOR_ORDER,
    COLORS: COLORS,
    QUESTIONS: QUESTIONS,
    NOTICE: NOTICE,
    RESULT_NOTE: RESULT_NOTE,
    LIMIT_NOTE: LIMIT_NOTE,
    ABOUT: ABOUT,
    computeResult: computeResult
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_COLOR = api;
})(typeof window !== 'undefined' ? window : globalThis);
