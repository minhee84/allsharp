/* 로딩 표시 케이스 (KRDS 스피너 3안) — proto.js 보다 먼저 실행. 인사현황 '조회' 그리드 오버레이 카드 안 스피너만 바꾼다 (모양은 loading-case.css).
 * 케이스: <html data-loading-style="1|2|3|4"> (원본: _build/a-krds/loading-cases.mjs) · 4 스켈레톤 = 오버레이 대신 그리드 행 막대
 *   1 굵은 링 · 2 가는 링 · 3 가로 반 호 — Figma Spinner · KRDS 847:952 · Loading Card 841:29865
 * 주소 값: ?hold=1 (끝나지 않는 조회 — 로딩 상태 유지) · ?ms=600|2000|5000 (응답 시간, 기본 2000) · ?auto=1 (열리자마자 조회) · ?mode=dark
 * KRDS 스피너(component_07_02): 1초 미만이면 스피너를 쓰지 않음 → ms < 1000 이면 버튼 문구만 바꾸고 오버레이를 띄우지 않는다.
 *   시작은 aria-live="polite" 로 알리고, 끝은 proto.js 의 '조회 완료' 토스트(polite)가 알린다. 처리 중 영역은 aria-busy="true".
 * 비교 페이지(loading/index.html)는 처음에 ?hold=1&auto=1 로 열고, 컨트롤을 바꾸면 미리보기를 새 주소로 다시 연다. */
(function () {
  "use strict";
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var KRDS_MIN = 1000;
  var HOLD_MS = 2147483647; // setTimeout 최댓값 — 사실상 끝나지 않음
  root.dataset.queryMs = String(q.get("hold") === "1" ? HOLD_MS : (+q.get("ms") || 2000));

  // 화면 설정은 이 페이지 메모리에만 (미리보기 여러 개가 sessionStorage 를 나눠 써서)
  var mem = { "allsharp.prefs": JSON.stringify({ theme: "trust-blue", mode: q.get("mode") === "dark" ? "dark" : "light", scale: "100" }) };
  var get = Storage.prototype.getItem, set = Storage.prototype.setItem;
  Storage.prototype.getItem = function (k) { return this === window.sessionStorage && k in mem ? mem[k] : get.apply(this, arguments); };
  Storage.prototype.setItem = function (k, v) { if (this === window.sessionStorage && k in mem) { mem[k] = String(v); return; } return set.apply(this, arguments); };

  // <base href="../"> 때문에 href="#" 가 상위 폴더로 가지 않게
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);

  function ready() {
    var btn = document.getElementById("queryBtn"), ov = document.getElementById("gridLoading");
    var scroll = document.getElementById("gridScroll");
    if (!btn || !ov || !scroll) return;
    var card = ov.querySelector(".loading-card");
    if (card) { card.setAttribute("role", "status"); card.setAttribute("aria-live", "polite"); }

    // 4안 스켈레톤 — 카드(role=status)가 안 보이므로 화면에 안 보이는 상태 문구로 시작을 알린다. 끝은 '조회 완료' 토스트
    var sk = root.dataset.loadingStyle === "4", live = null;
    if (sk) { live = document.createElement("span"); live.className = "sr-only"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); scroll.parentNode.insertBefore(live, scroll); }

    var on = false;
    function start() {
      var quick = +root.dataset.queryMs < KRDS_MIN;
      root.classList.toggle("lc-quick", quick);
      if (quick || sk) ov.hidden = true;
      if (live && !quick) live.textContent = "조회 중입니다…";
      scroll.setAttribute("aria-busy", "true");
    }
    function end() { root.classList.remove("lc-quick"); scroll.removeAttribute("aria-busy"); if (live) live.textContent = ""; }
    // proto.js 가 조회 시작에 버튼 is-loading + 오버레이를 켜고, 끝에 둘 다 끈다 — 버튼 상태를 따라간다
    new MutationObserver(function () {
      var now = btn.classList.contains("is-loading");
      if (now === on) return;
      on = now; on ? start() : end();
    }).observe(btn, { attributes: true, attributeFilter: ["class"] });

    // ?auto=1 — 열리자마자 조회 (proto.js 가 핸들러를 다 붙인 뒤)
    if (q.get("auto") === "1") addEventListener("load", function () {
      setTimeout(function () { var f = document.getElementById("searchForm"); if (f && f.requestSubmit) f.requestSubmit(btn); }, 0);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
