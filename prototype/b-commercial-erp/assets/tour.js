/* 화면 둘러보기(단계형 투어) — 1·2·3안 공통 엔진. 모양은 각 시안의 assets/tour.css 가 정한다.
 * 문구 출처: design/00-spec/screens.json 'home' tour (ix · title · text, 순서 = 배열 순서 → assets/screens.js 의 window.TOURS)
 *           tour 가 없으면 interactions (trigger → 제목, feedback → 설명, 대상 data-ix="home-N")
 * 대상: data-ix (같은 값이 여럿이면 전부 감싸서 강조)
 * 첫 방문에만 자동 실행 → 완료·건너뛰기·Esc 어느 쪽이든 닫으면 다시 자동으로 뜨지 않음(이 브라우저에 저장)
 * 다시 보기: 진입 버튼(data-entry) · 기록 지우기: 주소 끝 ?tour=reset
 *
 * <template id="tourTpl"><div class="tour-pop" data-ds="coachTour"></div></template>
 * <script src="assets/tour.js" data-concept="a" data-entry="panel"></script>
 *   data-entry="panel"  → 화면 도움말 패널(#helpBody) 맨 위에 '화면 둘러보기' 버튼
 *   data-entry="#id"    → 그 버튼을 누르면 시작
 *   data-btn-primary / -secondary / -ghost = 버튼 클래스 (디자인시스템 버튼을 쓸 때. 없으면 tour-btn-*)
 */
(function () {
  "use strict";
  var me = document.currentScript || {}, ds = me.dataset || {};
  var KEY = "allsharp.tour.home.v2." + (ds.concept || "x");
  var BTN = {
    primary: ds.btnPrimary || "tour-btn tour-btn-primary",
    secondary: ds.btnSecondary || "tour-btn tour-btn-secondary",
    ghost: ds.btnGhost || "tour-btn tour-btn-ghost"
  };

  // screens.json home interactions — SCREENS 가 없는 시안(2안)용 사본
  var HOME = [
    { trigger: "출근·퇴근 버튼", feedback: "처리 중 → 기록 시각 표시 → 토스트 '출근 처리되었습니다'" },
    { trigger: "KPI 카드 호버·클릭", feedback: "카드 강조 + 이동 힌트 → 해당 화면 MDI 탭 열림" },
    { trigger: "위젯 데이터 갱신", feedback: "스켈레톤 → 값 갱신, 변경된 숫자만 1회 강조" },
    { trigger: "Ctrl+K", feedback: "통합 검색, 최근 검색어, 결과 수" },
    { trigger: "ALL#_i 버튼 (Alt+I)", feedback: "오른쪽 360px 패널, 현재 화면 데이터 참조 칩" }
  ];
  // 투어 전용 문구(screens.json home.tour → window.TOURS.home)가 있으면 그 순서·문구를 쓴다. 없으면 interactions 명세 그대로
  var tour = window.TOURS && window.TOURS.home;
  var steps = (tour ? tour.map(function (x) {
    return { sel: '[data-ix="' + x.ix + '"]', title: x.title, text: x.text };
  }) : ((window.SCREENS && window.SCREENS.home) || HOME).map(function (x, i) {
    return { sel: '[data-ix="home-' + (i + 1) + '"]', title: x.trigger, text: x.feedback };
  })).filter(function (s) { return document.querySelector(s.sel); });
  if (!steps.length) return;

  function seen() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  function clearSeen() { try { localStorage.removeItem(KEY); } catch (e) {} }

  var shade, spot, pop, idx = 0, lastFocus;
  function zoom() { return parseFloat(getComputedStyle(document.body).zoom) || 1; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function start() {
    if (shade) return;
    lastFocus = document.activeElement;
    shade = document.createElement("div"); shade.className = "tour-shade";
    spot = document.createElement("div"); spot.className = "tour-spot";
    var tpl = document.getElementById("tourTpl"); // 디자인시스템 경계(data-ds="coachTour")는 화면 HTML 의 template 에 둔다
    pop = tpl ? tpl.content.firstElementChild.cloneNode(true) : document.createElement("div");
    pop.classList.add("tour-pop"); pop.dataset.ds = "coachTour";
    pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true");
    pop.setAttribute("aria-labelledby", "tourTitle"); pop.setAttribute("aria-describedby", "tourText");
    pop.tabIndex = -1;
    document.body.append(shade, spot, pop);
    shade.addEventListener("click", function (e) { e.stopPropagation(); });
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", place); document.addEventListener("scroll", place, true);
    requestAnimationFrame(function () { document.documentElement.classList.add("tour-on"); });
    go(0);
  }
  function end() {
    if (!shade) return;
    markSeen();
    document.documentElement.classList.remove("tour-on");
    [shade, spot, pop].forEach(function (n) { n.remove(); });
    shade = spot = pop = null;
    window.removeEventListener("keydown", onKey, true);
    window.removeEventListener("resize", place); document.removeEventListener("scroll", place, true);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function go(i) {
    idx = i;
    var s = steps[i], last = i === steps.length - 1, n = steps.length;
    pop.innerHTML =
      '<div class="tour-progress" aria-hidden="true"><i></i></div>' +
      '<span class="tour-step">' + (i + 1) + ' / ' + n + '</span>' +
      '<h2 class="tour-title" id="tourTitle">' + esc(s.title) + '</h2>' +
      '<p class="tour-text" id="tourText">' + esc(s.text) + '</p>' +
      '<div class="tour-dots" aria-hidden="true">' + steps.map(function (_, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join("") + '</div>' +
      '<p class="tour-keys" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> 이동 <kbd>Esc</kbd> 닫기</p>' +
      '<div class="tour-foot">' +
        '<button type="button" class="' + BTN.ghost + '" data-t="skip">건너뛰기</button><span class="tour-spacer"></span>' +
        (i ? '<button type="button" class="' + BTN.secondary + '" data-t="prev">이전</button>' : '') +
        '<button type="button" class="' + BTN.primary + '" data-t="next">' + (last ? '완료' : '다음') + '</button>' +
      '</div>';
    pop.querySelector(".tour-progress i").style.width = ((i + 1) / n * 100) + "%";
    pop.querySelectorAll("[data-t]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.dataset.t;
        if (t === "skip" || (t === "next" && last)) end(); else go(idx + (t === "next" ? 1 : -1));
      });
    });
    pop.classList.remove("is-in"); void pop.offsetWidth; pop.classList.add("is-in");
    var el = document.querySelector(s.sel);
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    place(); setTimeout(place, 350);
    pop.querySelector('[data-t="next"]').focus();
  }
  // 같은 data-ix 가 여럿이면(예: KPI 카드 4개) 보이는 것 전부를 감싸는 사각형
  function rect(sel) {
    var a = null;
    document.querySelectorAll(sel).forEach(function (n) {
      var r = n.getBoundingClientRect(); if (!r.width && !r.height) return;
      a = a ? { top: Math.min(a.top, r.top), left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), bottom: Math.max(a.bottom, r.bottom) } : { top: r.top, left: r.left, right: r.right, bottom: r.bottom };
    });
    a = a || { top: 0, left: 0, right: 0, bottom: 0 };
    a.width = a.right - a.left; a.height = a.bottom - a.top;
    return a;
  }
  function place() {
    if (!shade) return;
    var k = zoom(), r = rect(steps[idx].sel);
    var pad = parseFloat(getComputedStyle(spot).getPropertyValue("--tour-pad")) || 6;
    var t = r.top / k - pad, l = r.left / k - pad, w = r.width / k + pad * 2, h = r.height / k + pad * 2;
    Object.assign(spot.style, { top: t + "px", left: l + "px", width: w + "px", height: h + "px" });
    var vw = innerWidth / k, vh = innerHeight / k, pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 12, pt, pl;
    if (t + h + gap + ph < vh) { pt = t + h + gap; pl = l; }          // 아래
    else if (t - gap - ph > 0) { pt = t - gap - ph; pl = l; }         // 위
    else if (l + w + gap + pw < vw) { pt = t; pl = l + w + gap; }     // 오른쪽
    else { pt = t; pl = l - gap - pw; }                               // 왼쪽
    pop.style.top = Math.max(8, Math.min(pt, vh - ph - 8)) + "px";
    pop.style.left = Math.max(8, Math.min(pl, vw - pw - 8)) + "px";
  }
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); if (idx < steps.length - 1) go(idx + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); if (idx > 0) go(idx - 1); }
    else if (e.key === "Tab") { // 포커스 가두기
      var f = pop.querySelectorAll("button"), a = f[0], b = f[f.length - 1];
      if (!pop.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
      else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    } else if (!e.altKey && !e.ctrlKey && !e.metaKey && e.key.length === 1) { e.stopPropagation(); } // 뒤 화면 단축키 막기
  }

  // ── 진입점 ──
  var entry = ds.entry || "panel";
  if (entry === "panel") {
    document.querySelectorAll('[data-open="help"]').forEach(function (b) {
      b.addEventListener("click", function () {
        setTimeout(function () {
          var body = document.getElementById("helpBody");
          if (!body || body.hidden || body.querySelector(".tour-help-start")) return;
          var s = document.createElement("button");
          s.type = "button"; s.className = BTN.primary.replace(/\s*btn-sm\b/, "") + " tour-help-start";
          s.textContent = "화면 둘러보기 (" + steps.length + "단계)";
          s.addEventListener("click", function () {
            var c = document.querySelector("#help [data-close]"); if (c) c.click();
            setTimeout(start, 200);
          });
          body.prepend(s);
        }, 0);
      });
    });
  } else {
    // 쉼표로 여러 진입 버튼 (예: "#a, #b")
    document.querySelectorAll(entry).forEach(function (btn) { btn.addEventListener("click", start); });
  }

  // ── 첫 방문 자동 실행 ──
  if (/[?&]tour=reset\b/.test(location.search)) clearSeen();
  if (!seen()) setTimeout(start, 700);
})();
