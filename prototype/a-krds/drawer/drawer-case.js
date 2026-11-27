/* 메뉴 드로어 케이스 비교 — proto.js 다음에 실행. home.html 의 메뉴 드로어를 케이스에 맞게 바꾸고 주소 값으로 상태를 맞춘다.
 * 주소 값: ?open=hr|work (해당 드로어를 연 상태로 시작)  ?mode=dark
 * html[data-drawer-fav="off"] — 즐겨찾기 없는 형태 (Figma 688:31550 · 688:32135):
 *   즐겨찾기 카드([전체 보기] 포함) · 메뉴 앞 ★ 표시 · 구역 구분선을 뺀다. 최근 사용 + 전체 메뉴 트리만 남는다. */
(function () {
  "use strict";
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // <base href="../"> 때문에 href="#" 가 상위 폴더로 가지 않게
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);

  if (root.dataset.drawerFav === "off") {
    $$(".mdrawer [data-fav-open]").forEach(function (b) { var card = b.closest(".mdrawer-card"); if (card) card.remove(); });
    $$(".mdrawer-quick").forEach(function (qk) { if (!qk.querySelector(".mdrawer-card")) qk.remove(); });
    $$(".mdrawer-sep").forEach(function (s) { s.remove(); });
    var fp = document.getElementById("favPanel");
    if (fp) fp.remove();
  }

  root.dataset.mode = q.get("mode") === "dark" ? "dark" : "light";

  var open = q.get("open");
  if (open) {
    var b = document.querySelector('.lnb-item[data-drawer="mdrawer-' + open + '"]');
    if (b) b.click();
  }
})();
