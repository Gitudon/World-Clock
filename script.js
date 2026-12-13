// 世界時計: UTC-12〜UTC+14の時計を並べ、横スクロールとシークバーを連動させる
(function () {
  var COL = 150, N = 24;
  /* 左端=経度0°(UTC+0)から東回りに一周: +0, +1 … +12, -11 … -1 */
  var ORDER = [];
  for (var i = 0; i < N; i++)ORDER.push(i <= 12 ? i : i - 24);
  var cities = { "-11": "パゴパゴ<br>ミッドウェー", "-10": "ホノルル<br>タヒチ", "-9": "アンカレッジ", "-8": "ロサンゼルス<br>バンクーバー", "-7": "デンバー<br>フェニックス", "-6": "シカゴ<br>メキシコシティ", "-5": "ニューヨーク<br>ボゴタ", "-4": "サンティアゴ<br>カラカス", "-3": "サンパウロ<br>ブエノスアイレス", "-2": "南ジョージア島", "-1": "アゾレス諸島", "0": "ロンドン<br>レイキャビク", "1": "パリ<br>ベルリン", "2": "カイロ<br>アテネ", "3": "モスクワ<br>リヤド", "4": "ドバイ<br>バクー", "5": "カラチ<br>タシケント", "6": "ダッカ<br>アルマトイ", "7": "バンコク<br>ジャカルタ", "8": "北京<br>シンガポール", "9": "東京<br>ソウル", "10": "ブリスベン<br>ウラジオストク", "11": "ヌーメア<br>ソロモン諸島", "12": "フィジー<br>カムチャッカ" };
  var week = ["日", "月", "火", "水", "木", "金", "土"];

  var track = document.getElementById("track");
  track.style.width = (N * COL) + "px";

  var localOff = -new Date().getTimezoneOffset() / 60;
  localOff = ((localOff + 11) % 24 + 24) % 24 - 11; /* +13,+14 や -12 は同じ時刻の列に寄せる */
  var cols = [];
  for (var k = 0; k < N; k++) {
    var o = ORDER[k];
    var el = document.createElement("div");
    el.className = "col" + (o === localOff ? " me" : "");
    var ticks = "";
    for (var i = 0; i < 12; i++) {
      var a = i * 30 * Math.PI / 180, r1 = i % 3 ? 43 : 38, r2 = 46;
      ticks += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - r2 * Math.cos(a)).toFixed(1) + '" stroke-width="' + (i % 3 ? 1.5 : 2.5) + '"/>';
    }
    el.innerHTML =
      '<div class="me-tag">' + (o === localOff ? "現在地の時刻帯" : "") + '</div>' +
      '<div class="off">UTC' + (o >= 0 ? "+" : "−") + Math.abs(o) + '</div>' +
      '<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="var(--day)" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-linecap="round">' + ticks +
      '<line class="h" x1="50" y1="50" x2="50" y2="28" stroke-width="4"/><line class="m" x1="50" y1="50" x2="50" y2="17" stroke-width="2.5"/><line class="s" x1="50" y1="56" x2="50" y2="13" stroke="var(--accent)" stroke-width="1.2"/></g><circle cx="50" cy="50" r="2.6" fill="var(--accent)"/></svg>' +
      '<div class="digital"></div><div class="date"></div><div class="city">' + (cities[o] || "") + '</div>';
    track.appendChild(el);
    cols.push({ o: o, el: el, h: el.querySelector(".h"), m: el.querySelector(".m"), s: el.querySelector(".s"), dg: el.querySelector(".digital"), dt: el.querySelector(".date") });
  }
  var p2 = function (n) { return n < 10 ? "0" + n : "" + n };
  function tick() {
    var now = Date.now();
    cols.forEach(function (c) {
      var t = new Date(now + c.o * 3600000);
      var h = t.getUTCHours(), m = t.getUTCMinutes(), s = t.getUTCSeconds();
      c.h.setAttribute("transform", "rotate(" + (((h % 12) + m / 60) * 30) + " 50 50)");
      c.m.setAttribute("transform", "rotate(" + ((m + s / 60) * 6) + " 50 50)");
      c.s.setAttribute("transform", "rotate(" + (s * 6) + " 50 50)");
      c.dg.textContent = p2(h) + ":" + p2(m) + ":" + p2(s);
      c.dt.textContent = (t.getUTCMonth() + 1) + "/" + t.getUTCDate() + "(" + week[t.getUTCDay()] + ")";
      c.el.classList.toggle("night", h < 6 || h >= 18);
    });
  }
  tick(); setInterval(tick, 1000);

  /* 横スクロールとシークバーの連動 */
  var vp = document.getElementById("vp"), seek = document.getElementById("seek");
  function sync() {
    var max = Math.max(0, vp.scrollWidth - vp.clientWidth);
    seek.max = max; seek.value = vp.scrollLeft; seek.disabled = max === 0;
  }
  seek.addEventListener("input", function () { vp.scrollLeft = +seek.value });
  vp.addEventListener("scroll", function () { seek.value = vp.scrollLeft });
  window.addEventListener("resize", sync);
  vp.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { vp.scrollLeft += e.deltaY; e.preventDefault() }
  }, { passive: false });
  var dragging = false, sx = 0, sl = 0;
  vp.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    dragging = true; sx = e.clientX; sl = vp.scrollLeft; vp.classList.add("drag");
  });
  window.addEventListener("pointermove", function (e) { if (dragging) vp.scrollLeft = sl - (e.clientX - sx) });
  window.addEventListener("pointerup", function () { dragging = false; vp.classList.remove("drag") });
  sync();
  var idx = ORDER.indexOf(9); /* 初期表示は日本(UTC+9)を画面中央に */
  vp.scrollLeft = idx * COL + COL / 2 - vp.clientWidth / 2;
  sync();
})();
