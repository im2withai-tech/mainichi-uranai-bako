/* まいにち占い箱 結果の追加項目の共通部品（2026-12-02 第4次改修）
 * - ラッキー提案（ラッキーフード／アイテム／アクション／カラー）を1〜2行に圧縮して描く。
 * - 結果画面の作り直し（2026-12-14 v2）：各セクションは要点の第1文だけを初期表示し、
 *   残りは details（「もっと読む」）に畳む。第1文全体の太字・金色強調は廃止した
 *   （健の指摘「文字が多く、見た目がキモい」への対応）。
 * - v3（同日）：静かすぎる画面へ視線誘導を少しだけ足す。本文では引用句「…」
 *   （無ければ数字表現）を1セクション1か所・数語だけ span.kw で金色にし、
 *   ラッキー提案の種類名も金色ラベルにする。文そのものは変えない。
 * - v4（同日）：健の指摘「まだ文字だけだし読みづらい」と参考サイト分析
 *   （research/00_inbox/2026-12-14_love-zettaisu-reference-analysis.md）を受け、
 *   装飾と区切りを増やして文字量を感じさせない方向へ。セクション見出しに
 *   種別で固定した自作SVGモチーフ（月・星・鍵・箱等、1セクション1つ）、
 *   結果ヒーローに四隅装飾、ラッキー提案に種類アイコンを足す。
 *   アイコンは aria-hidden で文字を足さない（初期表示文字数は v3 と同一）。
 *   色付き文字は増やさない（v1 の金色過多の再発防止）。
 * - v4.1（同日）：Gemini方向レビュー（research/00_inbox/2026-12-14_uranai-result-v4-gemini-review.md）
 *   の指摘反映。全ヒーローに結果モチーフSVG＋ピル型キーワードタグ（既存文からの短い抜粋）、
 *   主役カードをヒーロー直下へ固定、解説カードに1行太字キャッチ（第1文からの抜粋）、
 *   ラッキーは横長リスト、アイコンの重複・不一致解消、コピーをCTA群へ統合。
 *   免責・相談窓口は折りたたまず常時表示のまま（レビュー指摘のうちこの点は不採用）。
 *   文そのものは一字も変えず、textContent／createTextNode で入れる（HTML として解釈しない）。
 * - 判定・計算には一切かかわらない。表示だけの部品。保存・送信はしない。
 * ブラウザでは window.MAINICHI_EXTRAS、Node では module.exports として読み込める。
 */
(function (global) {
  'use strict';

  // ラッキー提案の欄に添える固定の注記（効能をうたわない・楽しみとしての提案であることの明記）
  var LUCKY_NOTE = '※ラッキー提案は、毎日をちょっと楽しくするための遊びの提案です。何かの働きや結果を約束するものではありません。';


  /* ---- v4：セクション／ラッキー種別の自作SVGモチーフ（線画・単色）----
   * 参考サイトの「大項目ごとの区切り画像」の置き換え。種別で固定し、
   * ラインごとに描き分けない。innerHTML に入れるのはこの定数だけ。 */
  var SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var ICON_BODIES = {
    moon: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
    star: '<path d="M12 3.5l2.2 5.3 5.7.4-4.4 3.7 1.4 5.6L12 15.4l-4.9 3.1 1.4-5.6L4.1 9.2l5.7-.4z"/>',
    sparkle: '<path d="M12 3c.7 4.8 2.2 6.3 7 7-4.8.7-6.3 2.2-7 7-.7-4.8-2.2-6.3-7-7 4.8-.7 6.3-2.2 7-7zM18.5 15.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z"/>',
    key: '<circle cx="7.5" cy="12" r="3.5"/><path d="M11 12h9.5M17.5 12v3M20.5 12v2.5"/>',
    box: '<path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 12.5h18M12 11v3"/>',
    people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5M16 5.8a3 3 0 0 1 0 5.4M17.8 15.3c1.5.7 2.4 2 2.7 4.2"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    sprout: '<path d="M12 20v-8M12 14c-3.6 0-5.5-2.2-5.5-5.5 3.6 0 5.5 2.2 5.5 5.5zM12 12c0-3.3 1.9-5.5 5.5-5.5 0 3.3-1.9 5.5-5.5 5.5zM7.5 20h9"/>',
    feather: '<path d="M19 4c-6 0-11 4-12.5 11L5 20l1.5-1.5C13.5 17 19 11 19 4zM6.5 17.5C9 13 13 9 17 6"/>',
    heart: '<path d="M12 20s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 3.5C19 15.7 12 20 12 20z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    bowl: '<path d="M4 12h16a8 8 0 0 1-16 0zM8 8.5c0-1.5 1.5-1.5 1.5-3M13 8.5c0-1.5 1.5-1.5 1.5-3M9 20.5h6"/>',
    step: '<path d="M4 18c5 0 6-3 9-6l4-4M13.5 4.5H18V9M4 21h6"/>',
    palette: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="9.5" r="1.1" fill="currentColor"/><circle cx="15" cy="8" r="1.1" fill="currentColor"/><circle cx="16.5" cy="14" r="1.1" fill="currentColor"/><path d="M12 20.5c-1 0-1.5-1-1-2 .4-.8 1.5-1 2.5-1"/>',
    card: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M12 6.5v1.5M12 16v1.5"/>',
    note: '<path d="M6 3.5h9L19 7.5v13H6zM14.5 3.5v4.5H19M9 12h6M9 15.5h6"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V6a3 3 0 0 1 3-3 3 3 0 0 1 3 3v1.5M3 13h18M10.5 13h3v2.5h-3z"/>',
    crown: '<path d="M4 18h16M5 18l-1.2-9L9 13l3-7 3 7 5.2-4L19 18z"/>',
    stumbling: '<path d="M6.5 10.5a4 4 0 0 1 7.8-1.2A3.4 3.4 0 0 1 18 12.5H7.5a3.2 3.2 0 0 1-1-2z"/><path d="M5 20l3.5-2.2 2.5 1.7L14.5 17l3 2"/>',
    shield: '<path d="M12 3.5l7 2.5v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-6z"/><path d="M12 8v5M12 16.2v.3"/>',
    signpost: '<path d="M12 21V4M12 5.5h7l-2 2.5 2 2.5h-7M12 12H5.5l2 2.5-2 2.5H12"/>',
    ribbon: '<circle cx="9" cy="9" r="3.5"/><circle cx="15" cy="9" r="3.5"/><path d="M10.5 12L8 20l4-2.2L16 20l-2.5-8"/>',
    home: '<path d="M4 11l8-7 8 7M6.5 9.5V20h11V9.5M10 20v-5h4v5"/>',
    lamp: '<path d="M9 3.5h6l2.5 7h-11zM12 10.5V17M8.5 20.5h7M12 17v3.5"/>',
    chat: '<path d="M4 5.5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 13h5"/>',
    drop: '<path d="M12 3.5c3 4.2 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 3-6.8 6-11z"/>',
    swatch: '<circle cx="8" cy="8" r="4.5"/><circle cx="16" cy="8" r="4.5"/><circle cx="12" cy="15.5" r="4.5"/>',
    calc: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 7.5h6M9.5 12h.3M12 12h.3M14.5 12h.3M9.5 15.5h.3M12 15.5h.3M14.5 15.5h.3"/>',
    book: '<path d="M5 4.5h13v15H5zM5 4.5A2.5 2.5 0 0 1 7.5 2H18v2.5M9 9h6M9 13h4"/>',
    eye: '<path d="M3 12c2.5-4.5 5.5-6.5 9-6.5S18.5 7.5 21 12c-2.5 4.5-5.5 6.5-9 6.5S5.5 16.5 3 12z"/><circle cx="12" cy="12" r="3"/>',
    cups: '<path d="M5 5h6l-1 5a2.2 2.2 0 0 1-4 0zM8 12.5V17M5.5 20h5M13.5 8.5h6l-1 5a2.2 2.2 0 0 1-4 0zM16.5 16v3.5M14 20h5M4 21.5c2.5-1.5 5 1.5 8 0s5.5 1.5 8 0"/>',
    scale: '<path d="M12 4v13M7 20h10M12 6.5H5M12 6.5h7M5 6.5L2.8 12a3.4 3.4 0 0 0 4.4 0zM19 6.5L16.8 12a3.4 3.4 0 0 0 4.4 0z"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6M6 6l4.2 4.2M13.8 13.8L18 18M18 6l-4.2 4.2M10.2 13.8L6 18"/>',
    tower: '<path d="M8 21V8M16 21V8M8 8h8M8 8V4.5h3V7h2V4.5h3V8M10.5 21v-5a1.5 1.5 0 0 1 3 0v5M17.5 3.5l2 2M20.5 3.5l-2 2"/>',
    wand: '<path d="M5 19L15.5 8.5M16 3l.9 2.6L19.5 6.5l-2.6.9L16 10l-.9-2.6L12.5 6.5l2.6-.9zM20 12l.5 1.5L22 14l-1.5.5L20 16l-.5-1.5L18 14l1.5-.5z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  };
  function iconSvg(name) {
    return Object.prototype.hasOwnProperty.call(ICON_BODIES, name) ? SVG_OPEN + ICON_BODIES[name] + '</svg>' : '';
  }

  /* 見出しの言葉からモチーフを決める（v4.1：意味に直結するモチーフへ差し替え。
   * 同一ページ内の重複は decorateResults 側で代替モチーフに振り替える） */
  function iconForHeading(text) {
    var t = String(text || '');
    if (/ラッキー/.test(t)) return 'sparkle';
    if (/カードからのひとこと/.test(t)) return 'card';
    if (/過ごし方/.test(t)) return 'signpost';
    if (/気にかけて/.test(t)) return 'shield';
    if (/ふたりのテーマ/.test(t)) return 'heart';
    if (/年のテーマ|今日のテーマ|この数のテーマ/.test(t)) return 'sun';
    if (/ひとこと|ヒント/.test(t)) return 'moon';
    if (/仕事|勉強/.test(t)) return 'briefcase';
    if (/得意|強み/.test(t)) return 'crown';
    if (/つまずき|気をつけ/.test(t)) return 'stumbling';
    if (/限界/.test(t)) return 'shield';
    if (/はじめの一歩|次にできる/.test(t)) return 'sprout';
    if (/ふたりで過ごす/.test(t)) return 'cups';
    if (/人間関係|人と|ふたり|送るとき|受け取るとき|役回り|やりとり|関わり/.test(t)) return 'people';
    if (/この色/.test(t)) return 'palette';
    if (/暮らし/.test(t)) return 'home';
    if (/ひとり/.test(t)) return 'lamp';
    if (/性格|傾向/.test(t)) return 'compass';
    if (/計算/.test(t)) return 'calc';
    if (/わかること/.test(t)) return 'eye';
    if (/読むこと/.test(t)) return 'book';
    if (/について/.test(t)) return 'note';
    return 'star';
  }
  /* 重複したときの代替（意味の近い順） */
  var ICON_ALTERNATES = {
    people: ['chat', 'heart', 'cups'], moon: ['star', 'sparkle'], sun: ['sparkle', 'star'],
    shield: ['eye', 'note'], note: ['book', 'eye'], palette: ['swatch', 'drop'],
    sparkle: ['star', 'moon'], compass: ['signpost', 'star'], briefcase: ['calc', 'book'],
    heart: ['people', 'chat'], sprout: ['step', 'sun'], card: ['note', 'star']
  };

  /* ラッキー提案の種類アイコン（アイテムは鍵ではなくリボン、カラーは色見本） */
  function iconForLucky(kind) {
    var t = String(kind || '');
    if (/フード/.test(t)) return 'bowl';
    if (/アクション/.test(t)) return 'step';
    if (/カラー/.test(t)) return 'swatch';
    if (/アイテム/.test(t)) return 'ribbon';
    return 'sparkle';
  }

  function iconSpan(name, className, doc) {
    var d = doc || global.document;
    var el = d.createElement('span');
    el.className = className;
    if (el.setAttribute) el.setAttribute('aria-hidden', 'true');
    el.innerHTML = iconSvg(name);
    return el;
  }

  /* ---- v4.1：キャッチ／タグの抜粋（既存文からだけ取る。意味を変えない・断定を増やさない）---- */
  function cleanSegment(seg) {
    var t = String(seg || '').replace(/[「」『』]/g, '').replace(/もっと読む/g, '').trim();
    t = t.replace(/^(人間関係では|仕事や勉強では|仕事・勉強では|今日の仕事・勉強では|人とのやりとりでは|暮らしの中では|ひとりの時間は|送るときは|受け取るときは|ふたりでは|今日は)、?/, '');
    t = t.replace(/(みてください|ください|のがおすすめです|おすすめです)$/, '');
    t = t.replace(/を(探して|決めて|選んで)$/, '');
    t = t.replace(/(な傾向があります|傾向があります|タイプです|タイプ|一面もあります|一面も魅力です)$/, '');
    t = t.replace(/(のもよさそう|のもよさそうです)$/, '').replace(/になったり(する|します)$/, 'になる').replace(/ります$/, 'る').replace(/します$/, 'する').replace(/です$/, '').replace(/ます$/, '').replace(/日$/, '');
    var cut = t.match(/^(.{8,}?)(作業|場面|時間)で/);
    if (cut) t = cut[1] + cut[2];
    if (t.length > 15) { var cut2 = t.match(/^(.{8,13}?)で/); if (cut2) t = cut2[1]; }
    if (t.length > 15) { var cut3 = t.match(/^(.{8,13}?)こと[でが]/); if (cut3) t = cut3[1]; }
    return t.trim();
  }
  function segmentsOf(text, firstOnly) {
    var t = String(text || '');
    if (firstOnly) { var p = splitFirstSentence(t); t = p.lead || p.rest; }
    return t.split(/[、。！？]/).map(cleanSegment).filter(function (x) { return x.length > 0; });
  }
  function segmentScore(t, i) {
    var sc = Math.min(i, 2) * 0.5;
    if (t.length >= 8 && t.length <= 17) sc += 3;
    if (/[るいくすつむぶぐう]$/.test(t) || /(得意|魅力|役回り|率直さ)$/.test(t)) sc += 3;
    if (/[にをへはがのやとで]$/.test(t)) sc -= 5;
    if (/^(これ|それ|この|その)/.test(t)) sc -= 3;
    if (/たり$|あまり$|て$/.test(t)) sc -= 1;
    return sc;
  }
  /* 解説カードの1行太字キャッチ：第1文の節から一番要点らしいものを抜粋する */
  function extractCatch(text) {
    var segs = segmentsOf(text, true).filter(function (t) { return t.length >= 6 && t.length <= 21; });
    if (!segs.length) return '';
    var best = segs[0], bestScore = -Infinity;
    segs.forEach(function (t, i) { var sc = segmentScore(t, i); if (sc > bestScore) { bestScore = sc; best = t; } });
    return best;
  }
  /* ヒーローのキーワードタグ：tagline／テーマ／解説文の節から短いものを2〜3個 */
  function extractTags(texts) {
    var pool = [];
    (texts || []).forEach(function (text, ti) {
      segmentsOf(text, true).forEach(function (t, i) {
        if (t.length >= 4 && t.length <= 13 && !/[にをへはがのやとで]$/.test(t)) {
          pool.push({ t: t, sc: segmentScore(t, i) + Math.max(0, 3 - ti) * 1.2 });
        }
      });
    });
    pool.sort(function (a, b) { return b.sc - a.sc; });
    var out = [];
    pool.forEach(function (x) {
      if (out.length >= 3) return;
      if (out.length >= 2 && out.join('').length + x.t.length > 26) return;
      if (out.some(function (y) { return y.indexOf(x.t) >= 0 || x.t.indexOf(y) >= 0 || y.slice(0, 5) === x.t.slice(0, 5); })) return;
      out.push(x.t);
    });
    if (out.length < 2) {
      (texts || []).forEach(function (text) {
        segmentsOf(text, false).forEach(function (t) {
          if (out.length >= 2 || t.length < 4 || t.length > 13 || /[にをへはがのやとで]$/.test(t)) return;
          if (out.some(function (y) { return y.indexOf(t) >= 0 || t.indexOf(y) >= 0 || y.slice(0, 5) === t.slice(0, 5); })) return;
          out.push(t);
        });
      });
    }
    return out;
  }

  /* ---- v4.1：結果モチーフSVG（ラインごとに結果を象徴する図形、自作線画）---- */
  var ZODIAC_BODIES = {
    '子': '<circle cx="7" cy="7" r="3.5"/><circle cx="17" cy="7" r="3.5"/><ellipse cx="12" cy="14" rx="6" ry="5.5"/><circle cx="10" cy="13.5" r=".6" fill="currentColor"/><circle cx="14" cy="13.5" r=".6" fill="currentColor"/><path d="M4 15H1.5M20 15h2.5M12 16v1.5"/>',
    '丑': '<path d="M5 5c-1.5 3 .5 5.5 3 6M19 5c1.5 3-.5 5.5-3 6"/><ellipse cx="12" cy="14" rx="6" ry="6.5"/><ellipse cx="12" cy="17" rx="3" ry="2"/><circle cx="10.8" cy="17" r=".5" fill="currentColor"/><circle cx="13.2" cy="17" r=".5" fill="currentColor"/>',
    '寅': '<circle cx="6.5" cy="7" r="2.8"/><circle cx="17.5" cy="7" r="2.8"/><circle cx="12" cy="13.5" r="7"/><path d="M12 6.5v3M8.5 8l1.5 2.5M15.5 8L14 10.5M5.5 14h3M15.5 14h3"/>',
    '卯': '<ellipse cx="8.5" cy="6" rx="2.2" ry="4.5"/><ellipse cx="15.5" cy="6" rx="2.2" ry="4.5"/><ellipse cx="12" cy="16" rx="5.5" ry="4.8"/><circle cx="10" cy="15.5" r=".6" fill="currentColor"/><circle cx="14" cy="15.5" r=".6" fill="currentColor"/><path d="M12 17.5v1.2"/>',
    '辰': '<path d="M7 4l2 3M17 4l-2 3"/><ellipse cx="12" cy="10" rx="5" ry="4.5"/><path d="M8 14c-2 2.5 1 4 3.5 3.5M16 14c2 2.5-1 4-3.5 3.5M7 20c3-2 7-2 10 0"/><circle cx="10" cy="9.5" r=".6" fill="currentColor"/><circle cx="14" cy="9.5" r=".6" fill="currentColor"/>',
    '巳': '<path d="M7 20c6 0 10-2.5 10-6 0-3-3.5-4-6.5-4.5C7.5 9 6 7.5 7.5 5"/><ellipse cx="8.5" cy="4.8" rx="2.6" ry="2"/><path d="M6.2 3.5L4 2.2M6.2 3.5L4.2 4.8"/>',
    '午': '<path d="M15 3.5l-6 4L7 18l3.5 1 1.8-6 3.2 1.5 3.5-1-1.8-5.5z"/><path d="M15 3.5c2 1 3 3.5 2.8 6M10.5 12.5h.3"/>',
    '未': '<path d="M7 6.5a3 3 0 1 1 3-3M17 6.5a3 3 0 1 0-3-3"/><ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M10 20l2 1.8L14 20"/><circle cx="10.2" cy="13" r=".6" fill="currentColor"/><circle cx="13.8" cy="13" r=".6" fill="currentColor"/>',
    '申': '<circle cx="4.8" cy="11" r="2.6"/><circle cx="19.2" cy="11" r="2.6"/><circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="14.5" rx="3.6" ry="2.8"/><circle cx="9.8" cy="10.5" r=".6" fill="currentColor"/><circle cx="14.2" cy="10.5" r=".6" fill="currentColor"/>',
    '酉': '<path d="M9 5a2 2 0 1 1 3-1.8A2 2 0 1 1 15 5"/><ellipse cx="12" cy="14" rx="5.5" ry="6"/><path d="M10 13.5L12 16l2-2.5M12 20v1.5"/>',
    '戌': '<path d="M6 5c-1.5 3.5-.5 7 1.5 8.5M18 5c1.5 3.5.5 7-1.5 8.5"/><ellipse cx="12" cy="13.5" rx="5.5" ry="6"/><ellipse cx="12" cy="16.8" rx="2.4" ry="1.8"/><circle cx="12" cy="16.2" r=".7" fill="currentColor"/>',
    '亥': '<path d="M6.5 7L5 3.5l4 1.8M17.5 7L19 3.5l-4 1.8"/><ellipse cx="12" cy="13.5" rx="7" ry="6.5"/><ellipse cx="12" cy="16" rx="3.2" ry="2.4"/><circle cx="10.8" cy="16" r=".6" fill="currentColor"/><circle cx="13.2" cy="16" r=".6" fill="currentColor"/><path d="M6.8 17.5c-.8-1.8-.3-3.5 1-4.5M17.2 17.5c.8-1.8.3-3.5-1-4.5"/><circle cx="9" cy="11" r=".6" fill="currentColor"/><circle cx="15" cy="11" r=".6" fill="currentColor"/>'
  };
  var TAROT_SYMBOLS = {
    '愚者': 'step', '魔術師': 'wand', '女教皇': 'book', '女帝': 'crown', '皇帝': 'shield',
    '教皇': 'lamp', '恋人': 'heart', '戦車': 'wheel', '力': 'sun', '隠者': 'lamp',
    '運命の輪': 'wheel', '正義': 'scale', '吊るされた男': 'eye', '死神': 'sprout',
    '節制': 'cups', '悪魔': 'stumbling', '塔': 'tower', '星': 'star', '月': 'moon',
    '太陽': 'sun', '審判': 'sparkle', '世界': 'compass'
  };
  /* ページ名と結果名からヒーローモチーフのSVGを決める。tall はタロット／今日の一枚の縦長枠 */
  function heroMotifFor(page, name, emblemText) {
    var n = String(name || ''), e = String(emblemText || '');
    if (page === 'eto') {
      var kanji = (e || n).charAt(0);
      return { tall: false, svg: SVG_OPEN + (ZODIAC_BODIES[kanji] || ICON_BODIES.compass) + '</svg>' };
    }
    if (page === 'tarot') return { tall: true, svg: iconSvg(TAROT_SYMBOLS[n] || 'card') };
    if (page === 'rune') return { tall: true, svg: iconSvg('sparkle') };
    if (page === 'seiza') return { tall: false, svg: SVG_OPEN + '<path d="M5 18l4-6 4 2 3-7 3 4"/><circle cx="5" cy="18" r="1.4" fill="currentColor"/><circle cx="9" cy="12" r="1.4" fill="currentColor"/><circle cx="13" cy="14" r="1.4" fill="currentColor"/><circle cx="16" cy="7" r="1.4" fill="currentColor"/><circle cx="19" cy="11" r="1.4" fill="currentColor"/>' + '</svg>' };
    if (page === 'color') return { tall: false, svg: iconSvg('palette') };
    if (page === 'henshin') return { tall: false, svg: iconSvg('chat') };
    if (page === 'ketsueki') return { tall: false, svg: iconSvg('drop') };
    if (page === 'aisho') return { tall: false, svg: iconSvg('heart') };
    var num = parseInt(e, 10);
    if (!isNaN(num) && num >= 1) {
      var sides = Math.min(9, Math.max(3, num % 10 || 9)), pts = [];
      for (var i = 0; i < sides; i++) {
        var a = -Math.PI / 2 + i * 2 * Math.PI / sides;
        pts.push((12 + 8.5 * Math.cos(a)).toFixed(1) + ' ' + (12 + 8.5 * Math.sin(a)).toFixed(1));
      }
      return { tall: false, svg: SVG_OPEN + '<path d="M' + pts.join('L') + 'z"/><circle cx="12" cy="12" r="2.2"/>' + '</svg>' };
    }
    return { tall: false, svg: iconSvg('compass') };
  }
  function pageName(doc) {
    var loc = (doc && doc.location) || global.location;
    var path = loc && loc.pathname ? loc.pathname : '';
    var m = path.match(/([a-z]+)\.html/);
    return m ? m[1] : '';
  }

  /* v4.1 装飾の自動適用：
   * - ヒーロー：四隅装飾＋結果モチーフSVG＋キーワードタグ（結果名の下）
   * - カード役割分離：主役（ひとことヒント／テーマ等）をヒーロー直下へ固定、
   *   解説は1行太字キャッチ付き、ラッキーは横長リスト（CSS）
   * - アイコンは同一ページ内で重複させない（代替モチーフへ振り替え）
   * - 「結果をコピー」をCTA群へ統合し、主CTAだけ金塗り
   * 結果文は表示後に差し替わるため、refreshDynamic がタグ／キャッチ／モチーフを追随させる。 */
  function blockRole(headingText, block) {
    var t = String(headingText || '');
    if (/ラッキー/.test(t)) return 'lucky';
    if ((block.classList && block.classList.contains('hint')) || /ひとこと|年のテーマ|今日のテーマ|ふたりのテーマ/.test(t)) return 'hero';
    return 'explain';
  }
  function refreshDynamic(doc) {
    var d = doc || global.document;
    if (!d || typeof d.querySelectorAll !== 'function') return 0;
    var page = pageName(d), changed = 0;
    d.querySelectorAll('.result-hero').forEach(function (hero) {
      var nameEl = hero.querySelector('.result-name');
      var name = nameEl ? nameEl.textContent.trim() : '';
      var emblem = hero.querySelector('.number-emblem');
      var motif = hero.querySelector('.hero-motif');
      if (motif) {
        var spec = heroMotifFor(page, name, emblem ? emblem.textContent.trim() : '');
        var key = page + '|' + name + '|' + (emblem ? emblem.textContent.trim() : '');
        if (motif.getAttribute('data-motif-key') !== key) {
          motif.innerHTML = spec.svg;
          motif.setAttribute('data-motif-key', key);
          if (motif.classList) motif.classList.toggle('is-tall', !!spec.tall);
          changed += 1;
        }
      }
      var tagsEl = hero.querySelector('.hero-tags');
      if (tagsEl && name) {
        var card = hero.closest ? hero.closest('.result-card') : null;
        var sources = [];
        var tagline = hero.querySelector('.result-tagline');
        if (tagline && tagline.textContent.trim()) sources.push(tagline.textContent.trim().replace(/^テーマ：/, ''));
        if (card) {
          card.querySelectorAll(':scope > .result-block.is-explain .result-text').forEach(function (el) {
            if (sources.length < 4) sources.push(el.textContent);
          });
        }
        var tags = extractTags(sources);
        var tagText = tags.map(function (t) { return '#' + t; }).join(' ');
        if (tagsEl.getAttribute('data-tags') !== tagText) {
          tagsEl.textContent = '';
          tags.forEach(function (t) {
            var pill = d.createElement('span');
            pill.className = 'hero-tag';
            pill.textContent = '#' + t;
            tagsEl.appendChild(pill);
          });
          tagsEl.setAttribute('data-tags', tagText);
          changed += 1;
        }
      }
    });
    d.querySelectorAll('.result-block.is-explain').forEach(function (block) {
      var catchEl = block.querySelector(':scope > .result-catch');
      var textEl = block.querySelector('.result-text');
      if (!catchEl || !textEl) return;
      var lead = textEl.querySelector('.result-lead');
      var catchText = extractCatch(lead ? lead.textContent : textEl.textContent);
      if (catchEl.textContent !== catchText) { catchEl.textContent = catchText; changed += 1; }
      catchEl.hidden = !catchText;
    });
    /* コピーボタンのアイコン（文言リセットで消えたら付け直す） */
    d.querySelectorAll('.copy-cta').forEach(function (btn) {
      if (!btn.querySelector('.copy-icon')) {
        btn.insertBefore(iconSpan('copy', 'copy-icon', d), btn.firstChild);
        changed += 1;
      }
    });
    return changed;
  }

  function decorateResults(doc) {
    var d = doc || global.document;
    if (!d || typeof d.querySelectorAll !== 'function') return 0;
    var done = 0, page = pageName(d);
    d.querySelectorAll('.result-hero').forEach(function (hero) {
      if (!hero.querySelector('.hero-corners')) {
        var corners = d.createElement('span');
        corners.className = 'hero-corners';
        corners.setAttribute('aria-hidden', 'true');
        corners.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" ' +
          'stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false">' +
          '<path d="M1 14V5a4 4 0 0 1 4-4h9" vector-effect="non-scaling-stroke"/>' +
          '<path d="M86 1h9a4 4 0 0 1 4 4v9" vector-effect="non-scaling-stroke"/>' +
          '<path d="M99 86v9a4 4 0 0 1-4 4h-9" vector-effect="non-scaling-stroke"/>' +
          '<path d="M14 99H5a4 4 0 0 1-4-4v-9" vector-effect="non-scaling-stroke"/></svg>';
        hero.insertBefore(corners, hero.firstChild);
        done += 1;
      }
      /* 結果モチーフ：性格タイプ診断は既存のタイプアイコンがモチーフなので足さない */
      if (!hero.querySelector('.hero-motif') && !hero.querySelector('.type-icon.is-main')) {
        var motif = d.createElement('span');
        motif.className = 'hero-motif';
        motif.setAttribute('aria-hidden', 'true');
        var label = hero.querySelector('.result-label');
        if (label && label.nextSibling) hero.insertBefore(motif, label.nextSibling);
        else hero.appendChild(motif);
        done += 1;
      }
      if (!hero.querySelector('.hero-tags')) {
        var tags = d.createElement('p');
        tags.className = 'hero-tags';
        var nameEl = hero.querySelector('.result-name');
        if (nameEl && nameEl.nextSibling) hero.insertBefore(tags, nameEl.nextSibling);
        else hero.appendChild(tags);
        done += 1;
      }
    });
    /* カード役割分離＋主役をヒーロー直下へ */
    d.querySelectorAll('.result-card').forEach(function (card) {
      var hero = card.querySelector(':scope > .result-hero');
      card.querySelectorAll(':scope > .result-block').forEach(function (block) {
        var h3 = block.querySelector('h3');
        var role = blockRole(h3 ? h3.textContent : '', block);
        if (block.classList) block.classList.add('is-' + role);
        if (role === 'explain' && h3 && !block.querySelector(':scope > .result-catch')) {
          var catchEl = d.createElement('p');
          catchEl.className = 'result-catch';
          catchEl.hidden = true;
          if (h3.nextSibling) block.insertBefore(catchEl, h3.nextSibling);
          else block.appendChild(catchEl);
          done += 1;
        }
      });
      if (hero) {
        var heroBlocks = card.querySelectorAll(':scope > .result-block.is-hero');
        var anchor = hero;
        heroBlocks.forEach(function (block) {
          if (anchor.nextElementSibling !== block) card.insertBefore(block, anchor.nextSibling);
          anchor = block;
          done += 1;
        });
      }
      var blocks = card.querySelectorAll(':scope > .result-block');
      blocks.forEach(function (block, i) {
        if (block.classList) block.classList.toggle('is-alt', i % 2 === 1);
      });
    });
    /* 見出しアイコン：同一ページ内で重複禁止 */
    var usedIcons = {};
    d.querySelectorAll('.result-block h3').forEach(function (h3) {
      if (h3.querySelector('.sec-icon')) { usedIcons[h3.getAttribute('data-icon')] = true; return; }
      var name = iconForHeading(h3.textContent);
      if (usedIcons[name]) {
        var alts = ICON_ALTERNATES[name] || ['star', 'sparkle', 'moon'];
        for (var i = 0; i < alts.length; i++) { if (!usedIcons[alts[i]]) { name = alts[i]; break; } }
      }
      usedIcons[name] = true;
      h3.insertBefore(iconSpan(name, 'sec-icon', d), h3.firstChild);
      h3.setAttribute('data-icon', name);
      done += 1;
    });
    /* CTA群：主CTAだけ金塗り、「結果をコピー」を同じ行へ統合 */
    d.querySelectorAll('section .btn-row').forEach(function (row) {
      var first = row.querySelector('.btn');
      if (first && first.classList) first.classList.add('is-primary-cta');
    });
    d.querySelectorAll('.result-copy').forEach(function (copyBox) {
      var btn = copyBox.querySelector('.copy-text-btn');
      var section = copyBox.closest ? copyBox.closest('section') : null;
      var row = section ? section.querySelector('.btn-row') : null;
      if (!btn || !row || btn.classList.contains('copy-cta')) return;
      btn.classList.add('btn', 'secondary', 'copy-cta');
      row.appendChild(btn);
      if (row.nextSibling) row.parentNode.insertBefore(copyBox, row.nextSibling);
      done += 1;
    });
    refreshDynamic(d);
    return done;
  }

  /* 種類名（ラッキーフード等）の見出し。「：」を付け、.lucky-kind で描く（折りたたみ内の全文用） */
  function kindLabel(kind, doc) {
    var d = doc || global.document;
    var el = d.createElement('span');
    el.className = 'lucky-kind';
    el.textContent = kind + '：';
    return el;
  }

  /* 「もっと読む」の折りたたみ（details.result-more）を作る。中身は呼び出し側が足す */
  function moreDetails(doc) {
    var d = doc || global.document;
    var details = d.createElement('details');
    details.className = 'result-more';
    var summary = d.createElement('summary');
    summary.textContent = 'もっと読む';
    details.appendChild(summary);
    return details;
  }

  /* items：[{ kind: 'ラッキーフード', text: '…' }, …] を .lucky-list（div）に描く。
   * 初期表示は「フード：…」「アクション：…」の1〜2行（種類名の「ラッキー」は見出しと
   * 重なるので省き、各提案は第1文だけ）。第2文以降がある提案は、全文を
   * 「もっと読む」の折りたたみに残す（文は一字も変えない）。 */
  function fillLucky(listEl, items, doc) {
    var d = doc || global.document;
    listEl.textContent = '';
    var list = items || [];
    var compact = d.createElement('p');
    compact.className = 'lucky-compact';
    list.forEach(function (it) {
      var parts = splitFirstSentence(it.text);
      var first = (parts.lead || parts.rest).replace(/。$/, '');
      var line = d.createElement('span');
      line.className = 'lucky-line';
      line.appendChild(iconSpan(iconForLucky(it.kind), 'lucky-icon', d));
      var body = d.createElement('span');
      body.className = 'lucky-body';
      var label = d.createElement('span');
      label.className = 'lucky-kind';
      label.textContent = String(it.kind).replace(/^ラッキー/, '') + '：';
      body.appendChild(label);
      body.appendChild(d.createTextNode(first));
      line.appendChild(body);
      compact.appendChild(line);
    });
    listEl.appendChild(compact);
    var hasRest = list.some(function (it) { return splitFirstSentence(it.text).lead !== ''; });
    if (hasRest) {
      var details = moreDetails(d);
      var ul = d.createElement('ul');
      ul.className = 'lucky-full';
      list.forEach(function (it) {
        var li = d.createElement('li');
        li.appendChild(kindLabel(it.kind, d));
        li.appendChild(d.createTextNode(it.text));
        ul.appendChild(li);
      });
      details.appendChild(ul);
      listEl.appendChild(details);
    }
  }

  /* id → textContent を、要素があるものだけ入れる */
  function setTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) el.textContent = map[id];
    });
  }

  /* 第1文と残りに分ける。
   * - 「。」 「！」 「？」 のうち、引用（「」『」）の外にある最初の文末で分ける。
   *   引用の中の文末（例：「今日中に返事する」と置く）では切らない。
   * - 文が1つだけ（残りが無い）ときは lead を空にする。
   * - 返す lead + rest は元の text と一字一句同じ（文意・文言は変えない）。 */
  function splitFirstSentence(text) {
    var t = typeof text === 'string' ? text : '';
    var depth = 0;
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i);
      if (ch === '「' || ch === '『') depth += 1;
      else if (ch === '」' || ch === '』') depth = Math.max(0, depth - 1);
      else if (depth === 0 && (ch === '。' || ch === '！' || ch === '？')) {
        var rest = t.slice(i + 1);
        if (rest.replace(/\s/g, '') !== '') return { lead: t.slice(0, i + 1), rest: rest };
        return { lead: '', rest: t };
      }
    }
    return { lead: '', rest: t };
  }

  /* 本文中のキーワード1か所を探す（v3）：引用句「…」『…』（中身2〜14字）を優先し、
   * 無ければ数字表現（「1つ」「月に一度」等）。見つからなければ null。
   * 1セクションにつき最大1か所・数語だけ色付けし、前版のような金色過多に戻さない。 */
  function findKeyword(text) {
    var t = typeof text === 'string' ? text : '';
    var m = t.match(/[「『][^」』]{2,14}[」』]/);
    if (!m) m = t.match(/(?:月に|週に)一度|\d+(?:つ|個|日|分|回|ページ目?|％|%)/);
    if (!m) return null;
    return { start: m.index, end: m.index + m[0].length, word: m[0] };
  }

  /* text を parent に入れ、キーワード1か所だけ span.kw で包む。
   * textContent の合計は元の text と一字一句同じ（innerHTML は使わない）。 */
  function appendHighlighted(parent, text, doc) {
    var d = doc || global.document;
    var kw = findKeyword(text);
    if (!kw) {
      parent.appendChild(d.createTextNode(text));
      return false;
    }
    if (kw.start > 0) parent.appendChild(d.createTextNode(text.slice(0, kw.start)));
    var span = d.createElement('span');
    span.className = 'kw';
    span.textContent = kw.word;
    parent.appendChild(span);
    if (kw.end < text.length) parent.appendChild(d.createTextNode(text.slice(kw.end)));
    return true;
  }

  /* 結果セクションの本文を入れる（v2／v3）：第1文だけを通常の文字で初期表示し、
   * 残りの文は details（「もっと読む」）に畳む。強調はキーワード数語の金色だけ（v3）。
   * 1文だけのときはそのまま全文を出す。innerHTML は使わないので、
   * 文に < や & があってもそのまま表示される。畳んだら true を返す。
   * 受け取る要素は div（details を中に入れるため p にはしない）。 */
  function setLeadText(el, text, doc) {
    if (!el) return false;
    var d = doc || global.document;
    var parts = splitFirstSentence(text);
    el.textContent = '';
    if (!parts.lead) {
      appendHighlighted(el, parts.rest, d);
      return false;
    }
    var lead = d.createElement('p');
    lead.className = 'result-lead';
    appendHighlighted(lead, parts.lead, d);
    el.appendChild(lead);
    var details = moreDetails(d);
    var rest = d.createElement('p');
    rest.className = 'result-rest';
    appendHighlighted(rest, parts.rest, d);
    details.appendChild(rest);
    el.appendChild(details);
    return true;
  }

  /* id → 結果本文（setLeadText）を、要素があるものだけ入れる */
  function setLeadTexts(map, doc) {
    var d = doc || global.document;
    Object.keys(map).forEach(function (id) {
      var el = d.getElementById(id);
      if (el) setLeadText(el, map[id], d);
    });
  }

  var api = {
    LUCKY_NOTE: LUCKY_NOTE, kindLabel: kindLabel, fillLucky: fillLucky, setTexts: setTexts,
    splitFirstSentence: splitFirstSentence, findKeyword: findKeyword, appendHighlighted: appendHighlighted,
    setLeadText: setLeadText, setLeadTexts: setLeadTexts,
    moreDetails: moreDetails,
    iconSvg: iconSvg, iconForHeading: iconForHeading, iconForLucky: iconForLucky,
    decorateResults: decorateResults, refreshDynamic: refreshDynamic,
    extractCatch: extractCatch, extractTags: extractTags, heroMotifFor: heroMotifFor
  };

  /* ブラウザでは読み込み後に装飾を適用する（結果は hidden でも DOM はある）。
   * 偽 DOM（テスト）では querySelectorAll が無いので何もしない。 */
  if (global.document && typeof global.document.querySelectorAll === 'function' &&
      typeof global.document.addEventListener === 'function') {
    var startDecorate = function () {
      decorateResults();
      /* 結果文の差し替え（タグ／キャッチ／モチーフの追随）。自分の挿入物は無視する */
      if (typeof global.MutationObserver === 'function' && global.document.body) {
        var timer = null;
        var observer = new global.MutationObserver(function (records) {
          var relevant = records.some(function (r) {
            var t = r.target;
            var el = t && t.nodeType === 3 ? t.parentElement : t;
            return !(el && el.closest && el.closest('.hero-tags, .result-catch, .hero-motif, .copy-icon'));
          });
          if (!relevant || timer) return;
          timer = setTimeout(function () { timer = null; refreshDynamic(); }, 30);
        });
        observer.observe(global.document.body, { subtree: true, childList: true, characterData: true });
      }
    };
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', startDecorate);
    } else {
      startDecorate();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_EXTRAS = api;
})(typeof window !== 'undefined' ? window : globalThis);
