/* まいにち占い箱 8タイプ一覧（道具の棚）の描画
 * index.html と shindan.html で共通に使う。data.js（DOGUBAKO_DATA）の
 * name / short / tagline を表示するだけで、データは変更しない。
 * TYPE_ICON_BODIES：タイプ別の道具アイコン（このサイト用に自作した線画。2026-12-01 第3次改修）。
 *   棚（20px）と診断結果（app.js：メイン48px・サブ32px）で共通に使う。
 *   innerHTML に入れるのはこの定数の SVG 文字列だけ（利用者の入力は混ぜない）。
 */
(function (global) {
  'use strict';

  var SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var SVG_CLOSE = '</svg>';

  var TYPE_ICON_BODIES = {
    // 土鍋＝ふた付きの鍋
    donabe: '<path d="M4.5 12h15v2.5a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5zM5.5 12a6.5 4.5 0 0 1 13 0M12 7.5V6M10.5 6h3M4.5 14H3M19.5 14H21"/>',
    // 種＝芽
    tane: '<path d="M12 20v-8M12 14c-3.6 0-5.5-2.2-5.5-5.5 3.6 0 5.5 2.2 5.5 5.5zM12 12c0-3.3 1.9-5.5 5.5-5.5 0 3.3-1.9 5.5-5.5 5.5zM7.5 20h9"/>',
    // ハサミ
    hasami: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7L18 4M15.7 15.7L6 4"/>',
    // 糸巻き
    itomaki: '<path d="M6.5 4.5h11M6.5 19.5h11M8 4.5v15M16 4.5v15M8 8.5l8 2M8 12l8 2M8 15.5l8-1.5"/>',
    // 時計
    tokei: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    // 鍵
    kagi: '<circle cx="7.5" cy="12" r="3.5"/><path d="M11 12h9.5M17.5 12v3M20.5 12v2.5"/>',
    // 道具箱（トップのロゴと同じ線画）
    dogubako: '<path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 12.5h18M12 11v3"/>',
    // 傘
    kasa: '<path d="M3.5 12a8.5 8.5 0 0 1 17 0zM12 12v6a2 2 0 0 1-4 0M12 3.5V2.5"/>'
  };

  /* タイプ id → アイコンの SVG 文字列（無い id は空文字） */
  function typeIconSvg(id) {
    return Object.prototype.hasOwnProperty.call(TYPE_ICON_BODIES, id) ? SVG_OPEN + TYPE_ICON_BODIES[id] + SVG_CLOSE : '';
  }

  /* 要素の中身を、そのタイプのアイコンに置き換える（id は data.js のタイプ id。定数の SVG だけを入れる） */
  function setTypeIcon(node, id) {
    if (node) node.innerHTML = typeIconSvg(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render(container, data) {
    if (!container || !data) return;
    container.textContent = '';
    data.TYPE_ORDER.forEach(function (id) {
      var t = data.TYPES[id];
      var card = el('div', 'shelf-card');
      card.setAttribute('data-type', id);
      card.id = 'shelf-' + id;

      var icon = el('span', 'type-icon is-shelf');
      icon.setAttribute('aria-hidden', 'true');
      setTypeIcon(icon, id);

      var emblem = el('span', 'emblem', t.short);
      emblem.setAttribute('aria-hidden', 'true');

      var body = el('div', 'shelf-body');
      body.appendChild(el('p', 'shelf-name', t.name));
      body.appendChild(el('p', 'shelf-tag', t.tagline));

      card.appendChild(icon);
      card.appendChild(emblem);
      card.appendChild(body);
      container.appendChild(card);
    });
  }

  function markCurrent(container, id) {
    if (!container) return;
    var cards = container.querySelectorAll('.shelf-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-type') === id;
      cards[i].classList.toggle('is-current', on);
      if (on) cards[i].setAttribute('aria-current', 'true');
      else cards[i].removeAttribute('aria-current');
    }
  }

  global.MAINICHI_SHELF = { render: render, markCurrent: markCurrent, typeIconSvg: typeIconSvg, setTypeIcon: setTypeIcon };
})(typeof window !== 'undefined' ? window : globalThis);
