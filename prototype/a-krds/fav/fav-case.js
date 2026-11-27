/* 화면 즐겨찾기 케이스 — proto.js 보다 먼저 실행. 주소 값으로 이 화면의 즐겨찾기 상태를 정한다.
 * 주소 값: ?fav=on|off (이 화면 ★ 등록됨 / ☆ 미등록)  ?mode=dark
 * 미리보기(iframe) 여러 개가 같은 sessionStorage 를 나눠 쓰므로, 이 페이지의 allsharp.* 값은 메모리에만 둔다 (다른 화면에 영향 없음).
 * 처음 값은 proto.js 와 같음 (Figma 384:15931 즐겨찾기 전체 보기 3개) — 이 화면 키만 주소 값으로 바꾼다. */
(function () {
  "use strict";
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var KEY = root.dataset.favKey;
  var favs = { "인사관리›인사정보관리›인사기록카드": true, "인사관리›인사현황/통계관리›직급별인원현황": true, "복무관리›복무관리›근무기준설정": true };
  var want = q.get("fav") || root.dataset.favDefault;
  if (KEY && want) favs[KEY] = want === "on";
  var mem = {
    "allsharp.favKeys": JSON.stringify(favs),
    "allsharp.prefs": JSON.stringify({ theme: "trust-blue", mode: q.get("mode") === "dark" ? "dark" : "light", scale: "100" })
  };
  var get = Storage.prototype.getItem, set = Storage.prototype.setItem;
  Storage.prototype.getItem = function (k) { return this === window.sessionStorage && /^allsharp\./.test(k) ? (k in mem ? mem[k] : null) : get.apply(this, arguments); };
  Storage.prototype.setItem = function (k, v) { if (this === window.sessionStorage && /^allsharp\./.test(k)) { mem[k] = String(v); return; } return set.apply(this, arguments); };

  // <base href="../"> 때문에 href="#" 가 상위 폴더로 가지 않게
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);
})();
