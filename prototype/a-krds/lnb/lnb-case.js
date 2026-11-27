/* LNB 케이스 비교 — proto.js 다음에 실행. home.html 의 LNB 에 약어·블릿·아이콘 원을 넣고 주소 값으로 상태를 맞춘다.
 * 주소 값: ?state=expanded|collapsed  ?mode=dark  ?lnb=dark (LNB 어두운 배경 제안)  ?scale=125
 * 약어 원문: Figma 668:22777 (홈 인사 급여 복무 예산 재무 회계 자산 물품 세무 총무 e나라 시스템 모니터 평가) */
(function () {
  "use strict";
  var root = document.documentElement;
  var q = new URLSearchParams(location.search);
  var ABBR = { "대시보드": "홈", "인사관리": "인사", "급여관리": "급여", "복무관리": "복무", "예산회계": "예산", "재무회계": "재무", "회계결산": "회계",
    "자산관리": "자산", "물품관리": "물품", "세무관리": "세무", "총무관리": "총무", "e나라도움연계": "e나라", "시스템관리": "시스템", "모니터링": "모니터", "평가관리": "평가" };

  // <base href="../"> 때문에 href="#" 가 상위 폴더로 가지 않게
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);

  // 항목마다 블릿 · 약어 · 아이콘 원을 넣는다 (CSS 가 케이스별로 보이고 숨긴다)
  Array.prototype.forEach.call(document.querySelectorAll(".lnb-item"), function (it) {
    var label = it.querySelector("span"), ic = it.querySelector(".icon:not(.chev)");
    if (!label || !ic) return;
    var name = label.textContent.trim();
    var dot = document.createElement("i"); dot.className = "lnb-dot"; dot.setAttribute("aria-hidden", "true");
    var circle = document.createElement("i"); circle.className = "lnb-circle"; circle.setAttribute("aria-hidden", "true"); circle.appendChild(ic.cloneNode(true));
    var ab = document.createElement("b"); ab.className = "lnb-abbr"; ab.setAttribute("aria-hidden", "true"); ab.textContent = ABBR[name] || name.slice(0, 2);
    ic.after(dot, circle, ab);
  });

  // 화면 모드 · 글자 크기 · LNB 스타일 (미리보기가 늘 같게 보이도록 주소 값으로 정한다)
  root.dataset.mode = q.get("mode") === "dark" ? "dark" : "light";
  if (q.get("scale")) root.dataset.scale = q.get("scale");
  if (q.get("lnb") === "dark") root.dataset.lnbStyle = "dark";

  // 펼침 / 접힘
  var app = document.getElementById("app"), col = document.getElementById("lnbCollapse");
  var want = q.get("state") || root.dataset.lnbDefault || "expanded";
  if (app && col && (want === "collapsed") !== app.classList.contains("is-collapsed")) col.click();

  // 접힘 호버 메뉴명 (B안 버튼 확장) — 메뉴가 스크롤돼도 잘리지 않게 화면 위에 띄운다
  if (root.dataset.lnbPill !== "float" || !app) return;
  var pill = document.createElement("div");
  pill.className = "lnb-pill"; pill.hidden = true; pill.setAttribute("aria-hidden", "true");
  document.body.appendChild(pill);
  function show(it) {
    if (!app.classList.contains("is-collapsed")) return;
    var label = it.querySelector("span");
    if (!label) return;
    var r = it.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
    pill.textContent = label.textContent.trim();
    pill.style.left = (r.left / z) + "px";
    pill.style.top = ((r.top + r.height / 2) / z - 20) + "px";
    pill.hidden = false;
  }
  function hide() { pill.hidden = true; }
  Array.prototype.forEach.call(document.querySelectorAll(".lnb-item"), function (it) {
    it.addEventListener("mouseenter", function () { show(it); });
    it.addEventListener("mouseleave", hide);
    it.addEventListener("focus", function () { if (it.matches(":focus-visible")) show(it); });
    it.addEventListener("blur", hide);
  });
  var menu = document.querySelector(".lnb-menu");
  if (menu) menu.addEventListener("scroll", hide, { passive: true });
  if (col) col.addEventListener("click", hide);
})();
