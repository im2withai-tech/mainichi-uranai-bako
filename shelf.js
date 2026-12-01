/* まいにち占い箱 8タイプ一覧（道具の棚）の描画
 * index.html と shindan.html で共通に使う。data.js（DOGUBAKO_DATA）の
 * name / short / tagline を表示するだけで、データは変更しない。
 */
(function (global) {
  'use strict';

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

      var emblem = el('span', 'emblem', t.short);
      emblem.setAttribute('aria-hidden', 'true');

      var body = el('div', 'shelf-body');
      body.appendChild(el('p', 'shelf-name', t.name));
      body.appendChild(el('p', 'shelf-tag', t.tagline));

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

  global.MAINICHI_SHELF = { render: render, markCurrent: markCurrent };
})(typeof window !== 'undefined' ? window : globalThis);
