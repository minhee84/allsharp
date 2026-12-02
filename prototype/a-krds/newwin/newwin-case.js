/* 메뉴 드로어 새 창 열기 케이스 (비교 기록) — proto.js 다음에 실행. B안 확정(2026-12-02) 뒤로는 home.html 에 들어간 토글을 케이스에 맞게 바꾼다.
 * Figma 보관용 · 제안 · 메뉴 드로어 새 창 열기 3안 (1217:15692)
 * html[data-newwin]: check = A 헤더 체크박스 · switch = B 헤더 토글 스위치(확정 · 기본 그대로) · row = C 메뉴별 새 창 버튼
 * 주소 값: ?open=hr|work (드로어를 연 상태로 시작) · ?newwin=on|off (A·B 모드) · ?demo=hover (C 호버 예시) · ?mode=dark
 * 세 안 모두 Ctrl/⌘ + 클릭 · 가운데 클릭은 브라우저 기본 동작(새 탭)으로 둔다 (proto.js 가 수정 키를 건너뜀) */
(function () {
  "use strict";
  var root = document.documentElement, kind = root.dataset.newwin;
  var q = new URLSearchParams(location.search);
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // <base href="../"> 때문에 href="#" 가 상위 폴더로 가지 않게
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  }, true);

  /* 새 창으로 열기 — 화면이 있는 메뉴는 새 브라우저 창, 없는 메뉴는 기존 안내(시안 범위 밖)와 같은 토스트 */
  function labelOf(el) { var s = el.querySelector("span:not(.nw-sr)"); return (s || el).textContent.replace("(새 창)", "").trim(); }
  function notice(title, desc) {
    var region = document.getElementById("toastRegion"), tpl = document.getElementById("tpl-toast");
    if (!region || !tpl) return;
    var el = tpl.content.firstElementChild.cloneNode(true);
    el.dataset.dsVariant = "info";
    el.querySelector(".toast-icon").innerHTML = '<i class="icon i-info" aria-hidden="true"></i>';
    el.querySelector(".toast-title").textContent = title;
    el.querySelector(".toast-desc").textContent = desc;
    var close = function () { el.remove(); };
    var x = el.querySelector(".toast-close"); if (x) x.addEventListener("click", close);
    region.appendChild(el); setTimeout(close, 5000);
  }
  function openNew(el) {
    if (el.matches("a[href]")) { window.open(el.href, "_blank", "noopener,popup"); return; }
    notice("시안 범위 밖 메뉴입니다", labelOf(el) + " 화면은 이 프로토타입에 없습니다. (새 창으로 열기)");
  }

  /* 드로어가 다시 그려질 때마다(열기 · 검색) 꾸미기 — 메뉴 트리는 proto.js 가 innerHTML 로 그린다 */
  function watch(decorate) {
    $$(".mdrawer[data-module] [data-menu-tree]").forEach(function (tree) {
      decorate(tree);
      new MutationObserver(function () { decorate(tree); }).observe(tree, { childList: true });
    });
  }

  /* ---------- A · B 헤더 모드 ---------- */
  // B안이 확정돼 home.html 드로어에 새 창 토글(.mdrawer-newwin · 동작은 proto.js)이 들어 있다 — 케이스는 그것을 바꿔 보여 준다
  var baseBoxes = $$(".mdrawer-newwin input[data-newwin]");
  var setOn = function (v) { baseBoxes.forEach(function (b) { if (b.checked !== v) { b.checked = v; b.dispatchEvent(new Event("change")); } }); };
  if (kind === "check") {
    // A: 같은 스위치를 체크박스 모양으로 (input · 동작은 그대로) — 보이는 레이블 "새 창" · 이름 "새 창으로 메뉴 열기"
    $$(".mdrawer-newwin").forEach(function (lab) {
      var box = lab.querySelector("input");
      lab.className = "check nw-ctrl";
      box.className = "checkbox"; box.removeAttribute("role");
      lab.insertBefore(box, lab.firstChild);
      var tr = lab.querySelector(".toggle-track"); if (tr) tr.remove();
    });
  }
  if ((kind === "check" || kind === "switch") && q.has("newwin")) setOn(q.get("newwin") === "on");

  /* ---------- C 메뉴별 새 창 버튼 + 툴팁 (GNB 툴팁 D안 .tip 재사용 · KRDS 툴팁 component_08_05) ---------- */
  if (kind === "row") {
    // C 는 모드가 없다 — 기본 토글을 끄고 뺀다
    setOn(false);
    $$(".mdrawer-newwin").forEach(function (lab) { lab.remove(); });
    var tip = document.createElement("div");
    tip.className = "tip"; tip.setAttribute("role", "tooltip"); tip.setAttribute("aria-hidden", "true"); tip.hidden = true;
    tip.innerHTML = '<span class="tip-name">새 창으로 열기</span>'; // 이름은 버튼 aria-label 이 가진다 (중복 읽기 방지)
    document.body.appendChild(tip);
    var cur = null, showT = 0;
    var place = function (b) {
      var z = parseFloat(getComputedStyle(document.body).zoom) || 1, r = b.getBoundingClientRect();
      tip.hidden = false;
      var w = tip.offsetWidth, cx = (r.left + r.width / 2) / z, x = Math.min(cx - w / 2, document.documentElement.clientWidth / z - 8 - w);
      tip.style.left = x + "px"; tip.style.top = r.bottom / z + 8 + "px"; tip.style.setProperty("--tip-x", cx - x + "px");
    };
    var show = function (b) { clearTimeout(showT); cur = b; place(b); requestAnimationFrame(function () { if (cur === b) tip.classList.add("is-open"); }); };
    var hide = function () { clearTimeout(showT); cur = null; tip.classList.remove("is-open"); tip.hidden = true; };
    watch(function (tree) {
      $$(".mdrawer-items > .mdrawer-link", tree).forEach(function (l) {
        var row = document.createElement("div"); row.className = "nw-row";
        l.parentNode.insertBefore(row, l); row.appendChild(l);
        var b = document.createElement("button");
        b.type = "button"; b.className = "nw-btn"; b.setAttribute("aria-label", labelOf(l) + " 새 창으로 열기");
        b.innerHTML = '<i class="icon i-external-link" aria-hidden="true"></i>';
        row.appendChild(b);
      });
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".nw-btn");
      if (!b) return;
      hide(); openNew(b.parentNode.querySelector(".mdrawer-link"));
    });
    document.addEventListener("pointerover", function (e) {
      var b = e.target.closest && e.target.closest(".nw-btn");
      if (!b || b === cur || e.pointerType === "touch") return;
      clearTimeout(showT); showT = setTimeout(function () { show(b); }, cur ? 0 : 500);
    });
    document.addEventListener("pointerout", function (e) {
      var b = e.target.closest && e.target.closest(".nw-btn");
      if (b && !b.contains(e.relatedTarget)) hide();
    });
    document.addEventListener("focusin", function (e) { if (e.target.matches(".nw-btn:focus-visible")) show(e.target); });
    document.addEventListener("focusout", function (e) { if (e.target === cur) hide(); });
    // Esc: 툴팁이 열려 있으면 툴팁만 닫는다 (드로어는 다음 Esc 에)
    window.addEventListener("keydown", function (e) { if (e.key === "Escape" && cur) { e.stopPropagation(); hide(); } }, true);
    window.addEventListener("scroll", hide, true);
  }

  root.dataset.mode = q.get("mode") === "dark" ? "dark" : "light";

  var open = q.get("open");
  if (open) {
    var lb = document.querySelector('.lnb-item[data-drawer="mdrawer-' + open + '"]');
    if (lb) lb.click();
  }
  // C 호버 예시 (미리보기용 · Figma 1217:16671 과 같은 행)
  // 메뉴 트리 꾸미기(MutationObserver)가 끝난 뒤에 찾는다
  if (kind === "row" && q.get("demo") === "hover") setTimeout(function () {
    var dl = $$(".mdrawer:not([hidden]) .nw-row").filter(function (r) { return labelOf(r.querySelector(".mdrawer-link")) === "인사정보변경승인"; })[0];
    if (dl) { dl.classList.add("is-demo"); show(dl.querySelector(".nw-btn")); }
  }, 400);
})();
