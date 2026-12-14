/* まいにち占い箱 月齢の計算（トップの夜空ヒーロー用）
 * 朔望月 29.530588853 日と、既知の新月 2000-01-06 18:14 UTC を基準に月齢を出す近似計算。
 * 表示用の目安（小数1桁）で、占いの判定には使わない。DOM 非依存・Node でテスト可能。
 */
(function (global) {
  'use strict';

  var SYNODIC = 29.530588853;
  var NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14);

  function moonAge(date) {
    var days = (date.getTime() - NEW_MOON_UTC) / 86400000;
    var age = days % SYNODIC;
    if (age < 0) age += SYNODIC;
    return age;
  }

  var api = { SYNODIC: SYNODIC, moonAge: moonAge };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.MAINICHI_MOON = api;
})(typeof window !== 'undefined' ? window : globalThis);
