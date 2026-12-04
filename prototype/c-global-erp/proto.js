/* ALL# 2.0 · 1안 KRDS · Trust Blue — 프로토타입 동작
 * 인터랙션 정의: design/00-spec/screens.json (data-ix="{화면}-{n}")
 * 구현 원본: 마이크로인터랙션 예제(98) — 11-B 제출 상태 · 01-B 실시간 검증 · 01-C/13-D 마스킹 · 13-C 프리셋 · 04-B/04-C 선택
 *            · 07-C 다중 선택 칩 · 09-A 롤링 숫자 · 12-B/C/D 검색 · 06-C 아이콘 토글. 모션 시간은 토큰(150 · 200ms)
 * 서버 호출 없음 — 처리는 setTimeout 으로 흉내, 값은 assets/data.js */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var screen = document.body.dataset.screen;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var D = window.DATA || {};
  var icon = function (n, c) { return '<i class="icon i-' + n + (c ? " " + c : "") + '" aria-hidden="true"></i>'; };
  // 동적으로 쓰는 아이콘 (빌드가 svg.css 에 넣도록 이름을 적어 둔다)
  icon("circle-check"); icon("info"); icon("triangle-alert"); icon("circle-x"); icon("loader-circle"); icon("eye"); icon("eye-off");
  icon("history"); icon("corner-down-left"); icon("arrow-up"); icon("arrow-down"); icon("arrow-up-down"); icon("panel-left-open");
  icon("user"); icon("check"); icon("minus");

  /* ---------- 아이콘 마이크로 인터랙션 (@ds iconMotion · 근태 버튼. LNB 는 CSS 만) ----------
   * 호버 = 들어올 때 아이콘 동작 1회, 끝까지 재생 후 클래스 뗌(중간에 끊기지 않음) · 누름 = 누른 자리에서 물결 */
  var IX = ".att-btn";
  var ixOff = function (b) { return !b || b.disabled || b.classList.contains("is-loading") || reduce; };
  document.addEventListener("pointerover", function (e) {
    var b = e.target.closest && e.target.closest(IX); if (ixOff(b) || b.contains(e.relatedTarget) || b.classList.contains("is-hover")) return;
    b.classList.add("is-hover");
    setTimeout(function () { b.classList.remove("is-hover"); }, 720);
  });
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(IX); if (ixOff(b)) return;
    var r = b.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1, rp = document.createElement("span");
    rp.className = "ix-ripple"; rp.setAttribute("aria-hidden", "true");
    rp.style.setProperty("--rx", (e.clientX - r.left) / z + "px"); rp.style.setProperty("--ry", (e.clientY - r.top) / z + "px");
    b.appendChild(rp); setTimeout(function () { rp.remove(); }, 700);
  });

  /* ---------- 저장소 (sessionStorage · 막혀도 동작) ---------- */
  var store = {
    get: function (k, d) { try { var v = sessionStorage.getItem("allsharp." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { sessionStorage.setItem("allsharp." + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 동작 */ } }
  };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var nowHM = function () { var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  var WD = ["일", "월", "화", "수", "목", "금", "토"];

  /* ---------- 화면 설정 (테마 · 모드 · 글자 크기) ---------- */
  var PREF_DEFAULT = { theme: "trust-blue", mode: "light", scale: "100" };
  function prefs() { var p = store.get("prefs", {}); return { theme: p.theme || PREF_DEFAULT.theme, mode: p.mode || PREF_DEFAULT.mode, scale: p.scale || PREF_DEFAULT.scale }; }
  function applyPrefs() {
    var p = prefs(), root = document.documentElement;
    var dark = p.mode === "dark" || (p.mode === "system" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.dhxTheme = "trust-blue"; // 이 프로토타입에 들어 있는 테마
    root.dataset.mode = dark ? "dark" : "light";
    root.dataset.scale = screen === "login" ? "100" : p.scale;
  }
  applyPrefs();

  /* ---------- 토스트 (화면 하단 고정 · 상태바 없음 · 최대 3 · 4초) ---------- */
  var TOAST_ICON = { success: "circle-check", info: "info", warning: "triangle-alert", danger: "circle-x" };
  function toast(title, desc, variant) {
    var region = $("#toastRegion"), tpl = $("#tpl-toast");
    if (!region) return;
    variant = variant || "success";
    var el;
    if (tpl) el = tpl.content.firstElementChild.cloneNode(true);
    else { el = document.createElement("div"); el.className = "toast"; el.innerHTML = '<span class="toast-icon"></span><div class="toast-body"><b class="toast-title"></b><p class="toast-desc"></p></div><span></span>'; }
    el.dataset.dsVariant = variant;
    $(".toast-icon", el).innerHTML = icon(TOAST_ICON[variant]);
    $(".toast-title", el).textContent = title;
    $(".toast-desc", el).textContent = desc || "";
    var close = function () { el.classList.add("is-leaving"); setTimeout(function () { el.remove(); }, 200); };
    var x = $(".toast-close", el); if (x) x.addEventListener("click", close);
    region.appendChild(el);
    while (region.children.length > 3) region.firstElementChild.remove();
    setTimeout(close, 4000);
  }

  /* ---------- 조회 필요 (6-4-4) — 표시는 .is-stale, 스크린리더는 버튼 설명(aria-describedby)으로 ---------- */
  // 적용 조건 칩 하나 — c = [이름, 값] (1안 condChip 과 같음)
  function condChip(c) {
    return '<span class="chip-remove" data-ds="chip">' + c[0] + " " + c[1] + '<button type="button" data-rm="' + c[0] + '" aria-label="' + c[0] + ' 조건 해제">' + icon("x") + "</button></span>";
  }
  function markStale(on) {
    var btn = $("#queryBtn"); if (!btn) return;
    btn.classList.toggle("is-stale", on);
    if (on && $("#queryStale")) btn.setAttribute("aria-describedby", "queryStale"); else btn.removeAttribute("aria-describedby");
  }

  /* ---------- 버튼 처리 중 (11-B · Figma Button State=Loading) ---------- */
  function busy(btn, label) {
    var lab = $(".btn-label", btn) || $("span", btn), ic = $(".icon", btn);
    var prev = { label: lab ? lab.textContent : "", icon: ic ? ic.className : "" };
    btn.style.minWidth = btn.offsetWidth + "px"; // 폭 유지
    btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true");
    if (lab) lab.textContent = label;
    if (ic) ic.className = "icon i-loader-circle";
    return function done() {
      btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy"); btn.style.minWidth = "";
      if (lab) lab.textContent = prev.label;
      if (ic) ic.className = prev.icon;
    };
  }

  /* ---------- 오버레이 (열기 · 닫기 · Esc · 포커스 복귀) ---------- */
  var openStack = [];
  function openLayer(el, trigger, opts) {
    if (!el) return;
    opts = opts || {};
    el.hidden = false;
    openStack = openStack.filter(function (o) { return o.el !== el; });
    openStack.push({ el: el, trigger: trigger, onClose: opts.onClose });
    if (trigger && trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "true");
    var f = opts.focus ? $(opts.focus, el) : $("input, button, a[href], select", el);
    if (f && opts.focus !== false) setTimeout(function () { f.focus(); }, 0);
  }
  function closeLayer(el, restore) {
    var i = -1;
    openStack.forEach(function (o, k) { if (o.el === el) i = k; });
    if (!el || el.hidden) return;
    el.hidden = true;
    if (i < 0) return;
    var o = openStack.splice(i, 1)[0];
    if (o.trigger && o.trigger.hasAttribute("aria-expanded")) o.trigger.setAttribute("aria-expanded", "false");
    if (o.onClose) o.onClose();
    if (restore !== false && o.trigger && document.contains(o.trigger)) o.trigger.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openStack.length) { e.preventDefault(); closeLayer(openStack[openStack.length - 1].el); }
  });
  // 바깥 클릭: 드롭다운 · 플라이아웃 · 메뉴만 닫는다 (패널은 닫기 버튼 · Esc)
  document.addEventListener("mousedown", function (e) {
    openStack.slice().forEach(function (o) {
      if (!o.el.matches(".dropdown, .flyout, .menu-pop")) return;
      if (o.el.contains(e.target) || (o.trigger && o.trigger.contains(e.target))) return;
      closeLayer(o.el, false);
    });
  });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-close]");
    if (c) closeLayer(c.closest(".dropdown, .side-panel, .modal-backdrop"));
  });
  function placeBelow(el, trigger, alignRight) {
    var r = trigger.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
    el.style.top = (r.bottom / z + 4) + "px";
    if (alignRight) { el.style.right = (window.innerWidth / z - r.right / z) + "px"; el.style.left = "auto"; }
    else { el.style.left = r.left / z + "px"; el.style.right = "auto"; }
  }

  /* ---------- 부서 조회 필드 · 부서 선택 모달 (@ds orgPicker · @ds deptPicker) ----------
   * 기획: 화면구성요소_명칭및용도 w-lookup — 부서처럼 코드로 관리되는 값은 별도 창에서 골라 넣고, 결과 칸은 읽기 전용 + 지우기 버튼
   * Figma 확정 '부서 검색 팝업 A안 모달 대화상자' 1130:40081 (2026-12-01) — AS-IS 부서팝업과 같은 구성:
   *   검색어 · 조회 · 결과 수 · 부서코드/부서명 목록(role=grid · 선택 행 aria-selected · 색 + 체크) · 취소/선택
   * 접근성: 열리면 검색어 입력창 초점 · Tab 은 창 안에서만 순환 · 뒤 화면 inert · Esc/닫기/취소로 닫고 초점은 부서 필드로 복귀
   * 목록 데이터는 D.depts (Figma 목록 그대로)
   * 3안: 1안(a-krds) 코드 그대로 — 인사현황 · 근무기준설정 모두 팝업 (2026-12-01 사용자 지시 · 이전 조직도 트리 대체) */
  function orgPicker(wrap, depts, onChange) {
    var input = $(".lookup-input", wrap), openBtn = $("[data-org-open]", wrap), clearBtn = $("[data-org-clear]", wrap);
    var dlg = $("#deptDialog"), box = $(".dept-dialog", dlg), rowsEl = $("#deptRows"), q = $("#deptQuery"), count = $("#deptCount");
    var value = null, pick = null, list = depts;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    function render(focusCode) {
      rowsEl.innerHTML = list.map(function (d) {
        var on = pick && pick.code === d.code;
        return '<div class="dept-row" role="row" tabindex="-1" data-code="' + d.code + '" aria-selected="' + !!on + '">' +
          '<span role="gridcell" class="num">' + d.code + '</span><span role="gridcell">' + esc(d.name) + (on ? icon("check") : "") + "</span></div>";
      }).join("");
      count.textContent = "결과 " + list.length + "건";
      var rs = $$(".dept-row", rowsEl);
      var f = rs.filter(function (r) { return r.dataset.code === focusCode; })[0] || rs.filter(function (r) { return r.getAttribute("aria-selected") === "true"; })[0] || rs[0];
      if (f) f.tabIndex = 0;
      return f;
    }
    function search() {
      var k = q.value.trim();
      list = depts.filter(function (d) { return !k || d.name.indexOf(k) >= 0 || d.code.indexOf(k) >= 0; });
      render();
    }
    function select(code) {
      pick = depts.filter(function (d) { return d.code === code; })[0] || null;
      var f = render(code); if (f) f.focus();
    }
    function open() {
      pick = value; q.value = ""; list = depts; render();
      dlg.dataset.owner = input.id;
      $("#app").inert = true;
      openLayer(dlg, openBtn, { focus: "#deptQuery", onClose: function () { $("#app").inert = false; } });
    }
    function close() { closeLayer(dlg); }
    function set(d, silent) {
      value = d || null;
      input.value = value ? value.name : "";
      input.title = value ? value.code + " " + value.name : "";
      wrap.classList.toggle("has-value", !!value); clearBtn.hidden = !value;
      if (!silent && onChange) onChange(value ? value.name : "");
    }
    function confirm() { if (pick) set(pick); close(); }
    openBtn.addEventListener("click", open);
    input.addEventListener("click", open);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); open(); } });
    clearBtn.addEventListener("click", function () { set(null); input.focus(); });
    // 모달 하나를 여러 부서 필드가 같이 쓴다 — 지금 연 필드(owner)만 반응
    var mine = function () { return dlg.dataset.owner === input.id && !dlg.hidden; };
    $("#deptSearch").addEventListener("submit", function (e) { if (!mine()) return; e.preventDefault(); search(); });
    rowsEl.addEventListener("click", function (e) { if (!mine()) return; var r = e.target.closest(".dept-row"); if (r) select(r.dataset.code); });
    rowsEl.addEventListener("dblclick", function (e) { if (!mine()) return; var r = e.target.closest(".dept-row"); if (r) { select(r.dataset.code); confirm(); } });
    rowsEl.addEventListener("keydown", function (e) {
      if (!mine()) return;
      var r = e.target.closest(".dept-row"); if (!r) return;
      var rs = $$(".dept-row", rowsEl), i = rs.indexOf(r);
      var go = function (el) { if (!el) return; r.tabIndex = -1; el.tabIndex = 0; el.focus(); };
      if (e.key === "ArrowDown") go(rs[i + 1]);
      else if (e.key === "ArrowUp") go(rs[i - 1]);
      else if (e.key === "Home") go(rs[0]);
      else if (e.key === "End") go(rs[rs.length - 1]);
      else if (e.key === " ") select(r.dataset.code);
      else if (e.key === "Enter") { select(r.dataset.code); confirm(); }
      else return;
      e.preventDefault();
    });
    $$("[data-dept-cancel]", dlg).forEach(function (b) { b.addEventListener("click", function () { if (mine()) close(); }); });
    $("[data-dept-ok]", dlg).addEventListener("click", function () { if (mine()) confirm(); });
    // Tab 은 창 안에서만 순환
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !mine()) return;
      var fs = $$("input, button:not([disabled]), [tabindex='0']", box).filter(function (el) { return el.offsetParent !== null; });
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return {
      value: function () { return value ? value.name : ""; },
      label: function () { return input.value; },
      set: function (v, silent) { set(v ? depts.filter(function (d) { return d.name === v || d.code === v; })[0] : null, silent); }
    };
  }

  /* ---------- 사원명 조회 필드 · 사원 선택 모달 (@ds empLookup · @ds empPicker) ----------
   * AS-IS 사원명: 직접 입력 + 돋보기 버튼으로 사원조회 팝업. Figma '사원 검색 팝업' 1161:26489 (2026-12-01)
   *   재직구분 · 검색어 · 조회 · 결과 수 · 부서코드/부서명/사원코드/사원명 목록(role=grid) · 취소/선택 — 틀은 부서 선택(A안)과 같음
   * 접근성: 열리면 검색어 입력창 초점(필드에 쓴 글자를 검색어로 가져옴) · Tab 은 창 안에서만 · 뒤 화면 inert · 닫으면 초점은 돋보기 버튼
   * 키보드(행): ↑↓ Home End 이동 · Space 고르기 · Enter 고르고 닫기 — 부서 선택과 같음
   * 데이터는 D.ws (재직상태 값이 자료에 없어 모두 '재직'으로 본다 — 휴직/퇴직은 0건) */
  function empPicker(wrap, emps, onChange) {
    var input = $("input", wrap), openBtn = $("[data-emp-open]", wrap);
    var dlg = $("#empDialog"), box = $(".dept-dialog", dlg), rowsEl = $("#empRows"), q = $("#empQuery"), st = $("#empStatus"), count = $("#empCount");
    var pick = null, list = emps;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    function render(focusCode) {
      rowsEl.innerHTML = list.map(function (p) {
        var on = pick && pick.code === p.code;
        return '<div class="dept-row" role="row" tabindex="-1" data-code="' + p.code + '" aria-selected="' + !!on + '">' +
          '<span role="gridcell" class="num">' + p.deptCode + '</span><span role="gridcell">' + esc(p.dept) + '</span><span role="gridcell" class="num">' + p.code + '</span><span role="gridcell">' + esc(p.name) + (on ? icon("check") : "") + "</span></div>";
      }).join("");
      count.textContent = "결과 " + list.length + "건";
      var rs = $$(".dept-row", rowsEl);
      var f = rs.filter(function (r) { return r.dataset.code === focusCode; })[0] || rs.filter(function (r) { return r.getAttribute("aria-selected") === "true"; })[0] || rs[0];
      if (f) f.tabIndex = 0;
      return f;
    }
    function search() {
      var k = q.value.trim(), s = st.value;
      list = emps.filter(function (p) { return (s === "재직" || s === "전체") && (!k || p.name.indexOf(k) >= 0 || p.code.indexOf(k) >= 0); });
      render();
    }
    function select(code) { pick = emps.filter(function (p) { return p.code === code; })[0] || null; var f = render(code); if (f) f.focus(); }
    function open() {
      var v = input.value.trim();
      pick = emps.filter(function (p) { return p.code === input.dataset.code; })[0] || null;
      q.value = v; st.value = "재직"; search();
      $("#app").inert = true;
      openLayer(dlg, openBtn, { focus: "#empQuery", onClose: function () { $("#app").inert = false; } });
    }
    function close() { closeLayer(dlg); }
    function set(p) {
      input.value = p ? p.name : ""; input.dataset.code = p ? p.code : "";
      input.title = p ? p.code + " " + p.name + " (" + p.dept + ")" : "";
      if (onChange) onChange();
    }
    function confirm() { if (pick) set(pick); close(); }
    openBtn.addEventListener("click", open);
    input.addEventListener("input", function () { input.dataset.code = ""; input.title = ""; });
    $("#empSearch").addEventListener("submit", function (e) { e.preventDefault(); search(); });
    rowsEl.addEventListener("click", function (e) { var r = e.target.closest(".dept-row"); if (r) select(r.dataset.code); });
    rowsEl.addEventListener("dblclick", function (e) { var r = e.target.closest(".dept-row"); if (r) { select(r.dataset.code); confirm(); } });
    rowsEl.addEventListener("keydown", function (e) {
      var r = e.target.closest(".dept-row"); if (!r) return;
      var rs = $$(".dept-row", rowsEl), i = rs.indexOf(r);
      var go = function (el) { if (!el) return; r.tabIndex = -1; el.tabIndex = 0; el.focus(); };
      if (e.key === "ArrowDown") go(rs[i + 1]);
      else if (e.key === "ArrowUp") go(rs[i - 1]);
      else if (e.key === "Home") go(rs[0]);
      else if (e.key === "End") go(rs[rs.length - 1]);
      else if (e.key === " ") select(r.dataset.code);
      else if (e.key === "Enter") { select(r.dataset.code); confirm(); }
      else return;
      e.preventDefault();
    });
    $$("[data-emp-cancel]", dlg).forEach(function (b) { b.addEventListener("click", close); });
    $("[data-emp-ok]", dlg).addEventListener("click", confirm);
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var fs = $$("input, select, button:not([disabled]), [tabindex='0']", box).filter(function (el) { return el.offsetParent !== null; });
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return { clear: function () { set(null); } };
  }

  /* ---------- 화면 이동 · 미저장 이탈 확인 (신규 6-4-4) ---------- */
  var dirty = { value: false, desc: "" };
  // 확인창 (공통) — 제목 · 설명 · 버튼 문구 · 확인 버튼 모양을 받아 띄운다
  function confirmAsk(o) {
    var dlg = $("#confirm");
    if (!dlg) { o.onOk(); return; }
    var ok = $('[data-confirm="leave"]', dlg), cancel = $('[data-confirm="stay"]', dlg);
    $("#confirmTitle").textContent = o.title; $("#confirmDesc").textContent = o.desc;
    ok.textContent = o.ok; cancel.textContent = o.cancel;
    ok.className = "btn " + (o.danger ? "btn-danger" : "btn-primary"); ok.dataset.dsVariant = o.danger ? "danger" : "primary";
    openLayer(dlg, document.activeElement, { focus: '[data-confirm="stay"]' });
    ok.onclick = function () { closeLayer(dlg, false); o.onOk(); };
    cancel.onclick = function () { closeLayer(dlg); };
  }
  // '저장하지 않은 변경 사항이 있습니다' 확인 창 = 시연할 때만 숨김 (2026-12-03 · 실제 개발에서는 쓴다 · 폐기 아님)
  //  - 꺼져 있으면 묻지 않고 바로 이동 · 닫기 · 사원 전환한다. 창 마크업 · 문구 · 스타일은 그대로 둔다 — 다시 켜기 = true
  var LEAVE_CONFIRM = false;
  function confirmLeave(onLeave) {
    if (!LEAVE_CONFIRM) { dirty.value = false; onLeave(); return; }
    confirmAsk({ title: "저장하지 않은 변경 사항이 있습니다", desc: dirty.desc || "이동하면 변경 내용이 사라집니다.", ok: "저장하지 않고 이동", cancel: "계속 편집", danger: true,
      onOk: function () { dirty.value = false; onLeave(); } });
  }
  function go(target) {
    var url = target + ".html";
    if (target === screen) return;
    var doGo = function () { location.href = url + (target === "login" ? "" : ""); };
    if (dirty.value && target !== screen) confirmLeave(doGo); else doGo();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-nav]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    go(a.dataset.nav);
  });

  /* =====================================================================
   * 로그인
   * ===================================================================== */
  if (screen === "login") { initLogin(); return; }

  /* =====================================================================
   * 공통 셸
   * ===================================================================== */
  // 세션 남은 시간
  (function () {
    var el = $("#sessionLeft"); if (!el) return;
    var FULL = 60 * 60, left = 59 * 60 + 40, box = el.closest(".gnb-session");
    var paint = function () { el.textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60); box.classList.toggle("is-warning", left < 300); };
    setInterval(function () { left = Math.max(0, left - 1); paint(); }, 1000);
    // 연장 — 남은 시간을 처음(60:00)으로 되돌리고 토스트(aria-live)로 알림 · 초점은 버튼에 그대로 (WCAG 2.2.1 · 4.1.3)
    var ext = $("#sessionExtend");
    if (ext) ext.addEventListener("click", function () { left = FULL; paint(); toast("세션 시간이 연장되었습니다", "남은 시간 60:00", "success"); });
  })();

  // GNB 드롭다운 (사용자 메뉴 · 화면 설정) — 클릭 · Enter · Space 로 열고 다시 누르면 닫힘. 호버로 열지 않음 (KRDS 메인 메뉴)
  $$("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.open, el = document.getElementById(id);
      if (id === "alli") { togglePanel("alli", b); return; }
      if (id === "help") { togglePanel("help", b); return; }
      if (!el) return;
      if (!el.hidden) { closeLayer(el); return; }
      if (id === "settings") syncSettings();
      placeBelow(el, b, id !== "orgmenu"); // 기관 선택은 버튼 왼쪽 끝에 맞춰 아래로
      openLayer(el, b, { focus: id === "usermenu" ? ".menu-item" : id === "orgmenu" ? '[aria-checked="true"]' : "input:checked" });
    });
  });
  // 기관 선택 — 고르면 GNB 버튼 이름이 바뀌고 닫힘 (화면 이동해도 유지). ↑↓ Home End 로 이동
  (function () {
    var menu = $("#orgmenu"), btn = $(".gnb-org"); if (!menu || !btn) return;
    var items = $$(".menu-item", menu);
    function apply(name) {
      items.forEach(function (m) { m.setAttribute("aria-checked", m.dataset.org === name ? "true" : "false"); });
      $("span", btn).textContent = name; btn.setAttribute("aria-label", "기관 선택: " + name);
    }
    var saved = store.get("org", null);
    if (saved && items.some(function (m) { return m.dataset.org === saved; })) apply(saved);
    items.forEach(function (m) {
      m.addEventListener("click", function () { apply(m.dataset.org); store.set("org", m.dataset.org); closeLayer(menu); });
    });
    menu.addEventListener("keydown", function (e) {
      var i = items.indexOf(document.activeElement);
      var to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault(); items[(to + items.length) % items.length].focus();
    });
  })();
  $$("#usermenu .menu-item").forEach(function (m) { m.addEventListener("click", function () { closeLayer($("#usermenu")); }); });

  // 화면 설정
  function syncSettings() {
    var p = prefs();
    $$('#settings input[name="theme"]').forEach(function (i) { i.checked = i.value === p.theme; });
    $$('#settings input[name="mode"]').forEach(function (i) { i.checked = i.value === p.mode; });
    $$('#settings input[name="scale"]').forEach(function (i) { i.checked = i.value === p.scale; });
  }
  var setBtns = $$("[data-settings]");
  setBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.dataset.settings === "reset") { store.set("prefs", PREF_DEFAULT); syncSettings(); applyPrefs(); return; }
      var v = function (n) { var i = $('#settings input[name="' + n + '"]:checked'); return i ? i.value : PREF_DEFAULT[n]; };
      var p = { theme: v("theme"), mode: v("mode"), scale: v("scale") };
      store.set("prefs", { theme: "trust-blue", mode: p.mode, scale: p.scale });
      applyPrefs();
      closeLayer($("#settings"));
      if (p.theme !== "trust-blue") toast("Trust Blue 로 표시합니다", "이 프로토타입에는 Trust Blue 테마만 들어 있습니다.", "info");
    });
  });

  // 오른쪽 패널 (ALL#_i · 화면 도움말) — 한 번에 하나
  function togglePanel(id, trigger) {
    var el = document.getElementById(id); if (!el) return;
    if (!el.hidden) { closeLayer(el); return; }
    ["alli", "help"].forEach(function (o) { if (o !== id) closeLayer(document.getElementById(o), false); });
    if (id === "alli") fillAlli();
    if (id === "help") fillHelp();
    openLayer(el, trigger, { focus: id === "alli" ? "#alliText" : "[data-close]" });
  }
  document.addEventListener("keydown", function (e) {
    if (e.altKey && (e.key === "i" || e.key === "I" || e.code === "KeyI")) { e.preventDefault(); togglePanel("alli", $(".alli-btn")); }
    if ((e.ctrlKey || e.metaKey) && (e.code === "KeyK" || e.key === "k" || e.key === "K")) { e.preventDefault(); focusSearch(); }
  });
  function fillAlli() {
    var refs = [];
    var title = ($(".page-title") || {}).textContent || "";
    if (screen === "home") refs = ["대시보드", "결재 대기 " + ($('[data-count="pending"]') || {}).textContent + "건", ($("[data-count='delay']") ? "지출결의 지연 " + $("[data-count='delay']").textContent + "건" : "지연 5건"), "오늘 근태 · " + ($("#attBadge") || {}).textContent];
    if (screen === "hr-status") refs = [title, "재직기준일 " + ($("#f-date") || {}).value, "조회 " + ($("#gridTotal") || {}).textContent + "명", "선택 " + $$("#gridBody tr.is-selected").length + "명"];
    if (screen === "work-standard") refs = [title, "이정엽 · 산학협력단", "변경 " + ($("#chgCount") || {}).textContent + "건", "오류 " + ($("#errCount") || {}).textContent + "건"];
    $("#alliRefs").innerHTML = refs.map(function (r) { return '<span class="ref-chip">' + icon("check") + r + "</span>"; }).join("");
  }
  var alliForm = $("#alliForm");
  if (alliForm) alliForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("#alliText"), q = t.value.trim(); if (!q) return;
    var log = $("#alliLog");
    log.insertAdjacentHTML("beforeend", '<p class="bubble me"></p>'); log.lastElementChild.textContent = q;
    t.value = "";
    setTimeout(function () { log.insertAdjacentHTML("beforeend", '<p class="bubble ai">프로토타입이라 답변은 만들지 않습니다. 실제 ALL#_i 는 위 참조 데이터를 바탕으로 답합니다.</p>'); }, 500);
  });
  function fillHelp() {
    var body = $("#helpBody"), title = ($(".page-title") || {}).textContent || "";
    $("#helpTitle").textContent = "화면 도움말 · " + title;
    var req = $$('[data-ds="field"][data-ds-required="true"]').map(function (f) { return f.dataset.dsLabel; });
    var ix = ((window.SCREENS || {})[screen] || []);
    var h = "";
    if (ix.length) h += "<h3>이 화면에서 할 수 있는 것</h3><ol>" + ix.map(function (x) { return "<li><b>" + x.trigger + "</b> — " + x.feedback + "</li>"; }).join("") + "</ol>";
    h += "<h3>필수 항목</h3>" + (req.length ? "<ul>" + req.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>" : "<p class='caption'>없음</p>");
    h += "<p class='caption'>출처: design/00-spec/screens.json · 화면의 필수(*) 항목</p>";
    body.innerHTML = h;
  }

  // LNB 플라이아웃 · 접기
  $$(".lnb-item[data-flyout]").forEach(function (b) {
    b.addEventListener("click", function () {
      var fly = document.getElementById(b.dataset.flyout);
      if (!fly.hidden) { closeLayer(fly); return; }
      $$(".flyout").forEach(function (f) { closeLayer(f, false); });
      if (openDrawer) closeLayer(openDrawer, false);
      var r = b.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
      fly.style.left = (r.right / z + 8) + "px"; fly.style.top = r.top / z + "px";
      openLayer(fly, b, { focus: ".flyout-item" });
    });
  });
  var app = $("#app"), col = $("#lnbCollapse");
  function setCollapsed(on) {
    app.classList.toggle("is-collapsed", on);
    col.setAttribute("aria-pressed", on);
    // 화살표 아이콘: 펼침 = panel-left-close(← 접기) · 접힘 = panel-left-open(→ 펼치기)
    col.innerHTML = icon(on ? "panel-left-open" : "panel-left-close") + "<span>" + (on ? "메뉴 펼치기" : "메뉴 접기") + "</span>";
    $$(".lnb-item").forEach(function (i) { var s = $("span", i); if (on && s) i.setAttribute("aria-label", s.textContent); else i.removeAttribute("aria-label"); });
    store.set("lnbCollapsed", on);
  }
  if (col) {
    col.addEventListener("click", function (e) {
      setCollapsed(!app.classList.contains("is-collapsed"));
      // 사람이 누른 클릭만 새 아이콘 등장 모션 (미리보기 스크립트의 col.click() · 저장값 복원 때는 안 함)
      if (!e.isTrusted) return;
      col.classList.remove("is-flip"); void col.offsetWidth; col.classList.add("is-flip");
    });
    col.addEventListener("animationend", function (e) { if (e.target.classList.contains("icon")) col.classList.remove("is-flip"); });
    if (store.get("lnbCollapsed", false)) setCollapsed(true);
  }

  // MDI 탭 — 즐겨찾기(토글) · 닫기 · 저장 안 됨 표시. 대시보드는 탭이 아니라 메인 첫 화면 (메모: favorite-star-roles)
  // 현재 탭을 닫으면 남은 탭으로, 열린 탭을 모두 닫으면 대시보드(home.html)로 간다
  // 즐겨찾기 — 한 곳에서 관리 (MDI 탭 별 · 화면 제목 별 · 메뉴 드로어 · 즐겨찾기 전체 보기가 같은 값을 쓴다)
  // 키는 "모듈›그룹›메뉴" — 이름이 같은 메뉴가 다른 그룹에 있어도(예: 교육목표대비현황) 따로 등록된다
  // 처음 값: Figma 384:15931 즐겨찾기 전체 보기에 그려진 3개 (인사기록카드 · 직급별인원현황 · 근무기준설정)
  var favs = store.get("favKeys", { "인사관리›인사정보관리›인사기록카드": true, "인사관리›인사현황/통계관리›직급별인원현황": true, "복무관리›복무관리›근무기준설정": true });
  var TAB_MENU = { "hr-status": "인사관리›인사현황/통계관리›인사현황(재직기준일)", "work-standard": "복무관리›복무관리›근무기준설정" };
  var isFav = function (key) { return !!favs[key]; };
  var favListeners = [];
  function setFav(key, on) { favs[key] = on; store.set("favKeys", favs); favListeners.forEach(function (fn) { fn(); }); }
  var tabs = store.get("tabs", { closed: [] });
  tabs.closed = tabs.closed.filter(function (t) { return t !== screen; });
  // 탭 'Active · 수정됨' 표시(저장 안 됨 점) = 사용 보류 (2026-12-03 · 개발 구현 검토 중 · 시연할 때만 숨김 · 폐기 아님)
  //  - 케이스는 디자인 시스템에 남긴다 (CSS .mdi-tab.is-dirty · ds/components.json mdiTab.hold) — 다시 켤 때 true 로만 바꾼다
  //  - 끄는 것은 탭의 표시뿐이다. 저장 안 한 변경이 있을 때 이동 · 닫기 확인 창은 그대로 동작한다
  var TAB_DIRTY_MARK = false;
  // 탭 이름 — 저장 안 됨 점 안의 스크린리더용 글자("저장 안 됨")는 빼고 읽는다 (확인 창 · 토스트에 "저장 안 됨근무기준설정" 으로 붙어 나오던 오류 수정 · 2026-12-03)
  function tabName(tab) { var l = $(".mdi-label", tab).cloneNode(true); $$(".dirty-dot", l).forEach(function (d) { l.removeChild(d); }); return l.textContent.trim(); }
  function renderTabs() {
    var dirtyTabs = store.get("dirtyTabs", { "work-standard": true });
    $$(".mdi-tab").forEach(function (t) {
      var id = t.dataset.tab;
      t.hidden = tabs.closed.indexOf(id) >= 0;
      t.classList.toggle("is-dirty", TAB_DIRTY_MARK && !!dirtyTabs[id]);
      var f = $(".mdi-fav", t);
      var on = isFav(TAB_MENU[id]);
      if (f) { f.setAttribute("aria-pressed", on); f.setAttribute("aria-label", on ? "즐겨찾기 해제" : "즐겨찾기 등록"); }
    });
    var n = $$(".mdi-tab").filter(function (t) { return !t.hidden; }).length;
    var c = $("#tabCount"); if (c) { c.textContent = n; c.parentElement.title = "열린 화면 " + n + "개"; }
    store.set("tabs", tabs);
  }
  $$(".mdi-fav").forEach(function (f) {
    f.addEventListener("click", function () {
      var id = f.closest(".mdi-tab").dataset.tab;
      var on = !isFav(TAB_MENU[id]);
      setFav(TAB_MENU[id], on);
      f.classList.remove("is-pop"); void f.offsetWidth; f.classList.add("is-pop");
      toast(on ? "즐겨찾기에 등록했습니다" : "즐겨찾기에서 해제했습니다", tabName(f.closest(".mdi-tab")), "info");
    });
  });
  $$(".mdi-close").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.closest(".mdi-tab").dataset.tab;
      var closeIt = function () {
        tabs.closed.push(id);
        var dt = store.get("dirtyTabs", {}); delete dt[id]; store.set("dirtyTabs", dt);
        renderTabs();
        if (id === screen) {
          dirty.value = false;
          var next = $$(".mdi-tab").filter(function (t) { return !t.hidden; })[0];
          location.href = next ? $(".mdi-label", next).getAttribute("href") : "home.html";
        }
      };
      var isDirty = !!store.get("dirtyTabs", { "work-standard": true })[id];
      if (isDirty) { dirty.desc = "‘" + tabName(b.closest(".mdi-tab")) + "’ 화면을 닫으면 변경 내용이 사라집니다."; confirmLeave(closeIt); }
      else closeIt();
    });
  });
  renderTabs();
  favListeners.push(renderTabs);
  // 탭 선택 인터랙션은 탭을 눌러 들어왔을 때만 재생한다 (2026-12-03) — 메뉴로 열거나 새로고침하면 재생하지 않음
  //  - 탭 이름을 누르면 그 탭 id 를 sessionStorage 에 적어 두고, 다음 화면이 열릴 때 같은 탭이면 .is-entering 을 붙인다 (CSS 가 이 클래스에서만 모션 재생)
  //  - 다른 링크로 이동하면 표시를 지운다 (탭을 눌렀다가 '계속 편집'으로 남은 뒤 메뉴로 이동하는 경우)
  (function () {
    var KEY = "allsharp.tabEnter";
    var curLabel = document.querySelector('.mdi-label[aria-current="page"]'), curTab = curLabel && curLabel.closest(".mdi-tab");
    try {
      if (curTab && sessionStorage.getItem(KEY) === curTab.getAttribute("data-tab")) curTab.classList.add("is-entering");
      sessionStorage.removeItem(KEY);
    } catch (e) { /* 저장소를 못 쓰면 모션 없이 그대로 */ }
    document.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target : e.target.parentElement; if (!t) return;
      var label = t.closest(".mdi-label");
      try {
        if (label) sessionStorage.setItem(KEY, label.closest(".mdi-tab").getAttribute("data-tab"));
        else if (t.closest("a[href], [data-nav]")) sessionStorage.removeItem(KEY);
      } catch (err) { /* 무시 */ }
    }, true);
  })();

  // 탭 위치 (2026-12-04 · 사용자 요청 · 근거: AS-IS 탭 메뉴 '탭 위치 › 상단 · 하단'): 탭 설정 버튼 → 메뉴에서 상단 / 하단 선택 · 1·2·3안 같은 방식
  //  - 하단 = 탭 바를 화면 본문 아래로 옮긴다 (.app.is-tabs-bottom). 초점 순서가 보이는 순서와 같도록 DOM 에서도 본문 뒤로 옮긴다 (CSS order 안 씀)
  //  - 탭(화면)을 옮겨도 유지: 고른 위치를 저장해 두고 새 화면에서 바로 적용한다 · 메뉴는 하단일 때 버튼 위로 연다
  //  - AS-IS 메뉴의 좌측 · 우측 · 탭 스타일 · 닫기 항목은 이번 범위가 아니라 넣지 않았다
  (function () {
    var btn = $(".mdi-settings"), bar = $(".mdi"), app = $("#app"), body = $("#page"); if (!btn || !bar || !app || !body) return;
    var menu = document.createElement("div");
    menu.className = "menu-pop tabpos-menu"; menu.id = "tabPosMenu"; menu.hidden = true;
    menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "탭 설정");
    menu.innerHTML = '<div class="tabpos-group" role="group" aria-labelledby="tabPosTitle"><div class="menu-title" id="tabPosTitle">탭 위치</div>' +
      [["top", "상단"], ["bottom", "하단"]].map(function (p) {
        return '<button type="button" class="menu-item" role="menuitemradio" tabindex="-1" aria-checked="false" data-pos="' + p[0] + '"><span>' + p[1] + '</span><i class="icon i-check menu-check" aria-hidden="true"></i></button>';
      }).join("") + "</div>";
    document.body.appendChild(menu);
    btn.setAttribute("aria-haspopup", "menu"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "tabPosMenu");
    var items = $$("[data-pos]", menu);
    function apply(pos) {
      var bottom = pos === "bottom", had = bar.contains(document.activeElement) ? document.activeElement : null;
      $$(".mdi-tab.is-entering", bar).forEach(function (t) { t.classList.remove("is-entering"); }); // 옮길 때 선택 모션이 다시 돌지 않게
      app.classList.toggle("is-tabs-bottom", bottom);
      if (bottom ? body.nextElementSibling !== bar : body.previousElementSibling !== bar) body.parentNode.insertBefore(bar, bottom ? body.nextSibling : body);
      items.forEach(function (it) { it.setAttribute("aria-checked", it.getAttribute("data-pos") === pos ? "true" : "false"); });
      if (had) had.focus();
    }
    function place() {
      var r = btn.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
      menu.style.left = "auto"; menu.style.right = (window.innerWidth - r.right) / z + "px";
      if (app.classList.contains("is-tabs-bottom")) { menu.style.top = "auto"; menu.style.bottom = ((window.innerHeight - r.top) / z + 4) + "px"; }
      else { menu.style.bottom = "auto"; menu.style.top = (r.bottom / z + 4) + "px"; }
    }
    function open() {
      place(); menu.hidden = false; btn.setAttribute("aria-expanded", "true");
      (items.filter(function (it) { return it.getAttribute("aria-checked") === "true"; })[0] || items[0]).focus();
    }
    function close(restore) {
      if (menu.hidden) return;
      menu.hidden = true; btn.setAttribute("aria-expanded", "false");
      if (restore !== false) btn.focus();
    }
    btn.addEventListener("click", function () { if (menu.hidden) open(); else close(); });
    menu.addEventListener("click", function (e) {
      var it = e.target.closest("[data-pos]"); if (!it) return;
      var pos = it.getAttribute("data-pos");
      close(false); apply(pos); store.set("tabPos", pos); btn.focus();
    });
    menu.addEventListener("keydown", function (e) {
      var i = items.indexOf(document.activeElement), n = items.length;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : n - 1)) % n].focus(); }
      else if (e.key === "Home" || e.key === "End") { e.preventDefault(); items[e.key === "Home" ? 0 : n - 1].focus(); }
      else if (e.key === "Tab") close(); // 메뉴를 닫고 버튼에서 다음 요소로 넘어간다
    });
    document.addEventListener("mousedown", function (e) { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(false); });
    window.addEventListener("resize", function () { close(false); });
    apply(store.get("tabPos", "top") === "bottom" ? "bottom" : "top");
  })();

  // 전체화면 (2026-12-02): GNB·LNB 를 숨기고 탭 + 화면 본문이 창 전체를 쓴다 (.app.is-fullscreen) · 1·2·3안 같은 방식
  //  - 브라우저 전체화면(Fullscreen API)은 쓰지 않는다 (2026-12-02 사용자 결정 · 탭 이동 때마다 브라우저가 풀어 버림)
  //  - 탭(화면)을 옮겨도 유지: 켜짐 상태를 store("fullscreen") 에 두고 새 화면에서 바로 GNB·LNB 를 숨긴다
  //  - 끄기: 버튼 다시 누르기 또는 Esc (열린 레이어가 없을 때만 — 레이어가 Esc 를 먼저 쓴다)
  (function () {
    var btn = $("#mdiFullscreen"), app = $("#app"); if (!btn || !app) return;
    function set(on) {
      app.classList.toggle("is-fullscreen", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      store.set("fullscreen", on);
      if (on) $$(".lnb-item[aria-expanded='true']").forEach(function (b) { b.click(); }); // 숨는 LNB 의 메뉴 드로어는 닫는다
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-pressed") !== "true"); });
    if (store.get("fullscreen", false)) set(true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !e.defaultPrevented && app.classList.contains("is-fullscreen")) set(false);
    });
  })();

  /* ---------- 메뉴 드로어 · 즐겨찾기 전체 보기 (Figma 384:15931 최종 ①②③) ----------
   * LNB 모듈 → 드로어 400(LNB 오른쪽) · [전체 보기] → 오른쪽에 즐겨찾기 패널 400 · 나머지 본문 딤 · Esc/[닫기]/딤 클릭으로 닫힘
   * 메뉴: 사용자 제공 AS-IS 메뉴(인사관리 · 복무관리, 2026-11-27). 그룹·메뉴 순서는 주신 메뉴 HTML 순서, 개수는 실제 메뉴 수로 계산 (인사관리 9개 그룹 · 91개 = Figma 값과 같음) */
  var MENU = [
    { id: "hr", title: "인사관리", groups: [
      { name: "인사기준정보관리", items: ["정원 관리", "정원/현원 관리", "정원/현원 현황", "정원/현원 현황 (팀)", "조직도(팀원)정보", "인사(사용자) 환경설정", "조직도", "정원/현원 관리(직급별)", "정원/현원 현황(직급별)"] },
      { name: "인사정보관리", items: ["인사정보등록", "인사기록카드", "인사정보변경승인", "직원보증관리", "일정관리", "인수인계정보", "퇴직자(보존)인사정보관리", "근로계약등록(제주)", "근로계약확인(제주)", "연봉통보서등록", "승진포인트 관리", "외부강사관리", "근로계약서 설정", "근로계약서", "근로계약서(개인)", "업무분장등록", "인사정보등록(계약직)", "인사정보 엑셀 업로드"] },
      { name: "제증명서발급관리", items: ["증명서발급신청", "증명서발급대장", "제증명서발급관리(구)", "증명서발급대장(구)", "API 증명서 발급", "기타인명록", "참여자 인명록", "증명서발급신청(소속부서)"] },
      { name: "인사발령관리", items: ["인사발령", "인사발령공고", "인사발령이력", "인사발령현황"] },
      { name: "인사현황/통계관리", items: ["인사정보현황", "학력/경력현황", "가족현황", "책정임금현황", "호봉승급예정현황", "상벌현황", "사원휴직현황", "근속년수현황", "사원입사및퇴사현황", "병역현황", "비정규직현황", "외국어현황", "직급별인원현황", "직렬별인원현황", "자격증현황", "겸직사항현황", "보훈현황", "장애현황", "연구창작현황", "외부겸직현황", "고시현황", "부서별인사현황(전문건설용)", { label: "인사현황(재직기준일)", nav: "hr-status" }, "노조가입현황", "개인 비상연락망"] },
      { name: "교육사항관리", items: ["상벌사항관리", "교육과정등록", "교육사항관리", "교육목표시간관리(구)", "교육목표대비현황", "교육실적현황"] },
      { name: "교육사항관리(신규)", items: ["교육신청", "교육과정관리", "교육사항관리(신규)", "교육목표시간관리(신)", "교육목표대비현황", "교육사항현황", "개인별교육목표대비현황", "개인별교육사항현황", "교육신청(제주)", "교육목표시간관리(제주)", "교육결과보고", "교육결재관리"] },
      { name: "지원근무", items: ["지원근무 편성", "지원근무 배정"] },
      { name: "교육사항관리(양주)", items: ["교육신청관리", "교육과정관리(양주)", "교육목표시간관리(양주)", "교육사항관리", "세부교육내역", "개인별교육사항현황", "관리자교육사항현황"] }
    ] },
    // 복무관리 — 사용자 제공 AS-IS 메뉴(2026-11-27) 순서 그대로
    { id: "work", title: "복무관리", groups: [
      { name: "복무관리", items: [{ label: "근무기준설정", nav: "work-standard" }, "교대근무관리", "초과근무정산", "근무유형관리", "근무조 스케줄관리", "사원별 스케줄관리", "사원별 근무관리", "미마감 근무관리", "날짜별 근무관리", "근태결과 관리", "출퇴근현황", "근태현황", "연차관리", "연차정산", "연차현황", "휴가정보관리", "초과근무정산(신)", "복무팝업관리", "항공마일리지 관리 대장", "복지포인트관리", "복지포인트신청확인", "휴일관리", "근무스케줄관리(엑셀)", "근태현황(인천시체육회)", "기타업체지문자료관리(엑셀)", "초과근무총량데이터 점검", "완전선택적 시간근로제 정산", "초과 월(금액) 한도 관리", "사회공헌활동등록", "사회공헌활동승인", "연차차감관리", "연차촉진관리", "사용연차관리", "연차촉진대상자관리", "연차촉진대상자관리(1년미만)"] },
      { name: "복무현황", items: ["복무현황", "근무구분현황", "출장신청현황", "초과근무신청현황", "휴가신청현황", "근무유형현황", "연차촉진제현황", "외부강의신청현황", "지각/조퇴현황", "유연근무신청현황", "출장복명현황", "초과근무현황", "출퇴근연계현황", "초과근무정산현황", "출장신청현황B", "초과근무신청현황B", "휴가신청현황B", "외부강의신청현황B", "초과근무정산현황(신)", "근태소명신청현황", "초과근무결과보고현황", "탄력근무신청현황", "연간업무일정현황", "월간업무일정현황", "복무현황(신)", "근무현황(신)", "복무신청현황", "근태현황C"] },
      { name: "개인복무관리", items: ["연봉통보서(개인)", "근무현황", "휴가신청", "출장신청", "출장결과보고서(신)", "탄력근무신청", "초과근무신청", "근무변경(대직)신청", "급여명세서", "당직신청(대체휴무)", "근태소명신청", "연차사용계획서출력", "인사정보변경신청", "유연근무신청", "개인인사기록카드", "외부강의신청", "출장결과보고서(구)", "개인급여지급현황", "출장여비등록(공주)", "개인별출퇴근연계현황", "초과근무신청(신)", "초과근무결과보고서", "복지포인트신청", "개인연차촉진재관리", "개인초과근무정산현황", "휴가발생/사용현황", "개인별 휴가발생/사용현황", "개인초과근무정산현황(신)", "연간세부업무등록", "연간업무일정관리", "월간업무일정관리", "출장신청(신)", "출장복명서(신)", "근태확인(마감)", "출장신청이력", "출장결과보고서이력", "초과근무신청서(신)_소망", "출장결과보고서(관리자)", "출장신청(관리자)", "식수관리", "개인별 근태결과 관리", "사회공헌활동등록", "사회공헌활동승인", "연차사용계획서출력(소망)"] }
    ] }
  ];
  MENU.forEach(function (m) { m.groups.forEach(function (g) { g.items = g.items.map(function (it) { it = typeof it === "string" ? { label: it } : it; it.key = m.title + "›" + g.name + "›" + it.label; return it; }); }); });
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var favCount = function () { return Object.keys(favs).filter(isFav).length; };
  // 새 창 표시 — 드로어 새 창 토글이 켜졌을 때만 보임 (components.css html[data-newwin-on])
  var NW_MARK = '<span class="nw-sr sr-only">(새 창)</span>' + icon("external-link", "nw-mark");
  var menuLink = function (it, cls, inner) {
    // 지금 화면의 메뉴는 aria-current="page" (LNB 모듈 표시와 같은 방식)
    return it.nav ? '<a class="' + cls + '" href="' + it.nav + '.html" data-nav="' + it.nav + '"' + (it.nav === screen ? ' aria-current="page"' : "") + ">" + inner + "</a>"
                  : '<button type="button" class="' + cls + '">' + inner + "</button>";
  };
  var dim = $("#mdrawerDim"), favPanel = $("#favPanel"), openDrawer = null;
  var drawerOpenGroups = { "인사정보관리": true, "복무관리": true }; // Figma ①: 인사정보관리 펼침 · 복무관리는 근무기준설정이 있는 그룹을 펼침
  function moduleOf(el) { var id = el.dataset.module; return MENU.filter(function (m) { return m.id === id; })[0]; }
  function renderDrawer(dr) {
    var m = moduleOf(dr), q = ($("[data-menu-search]", dr).value || "").trim();
    var total = m.groups.reduce(function (s, g) { return s + g.items.length; }, 0);
    $("[data-menu-summary]", dr).textContent = m.groups.length + "개 그룹 · " + total + "개 메뉴";
    var h = "";
    m.groups.forEach(function (g, gi) {
      var items = q ? g.items.filter(function (it) { return it.label.indexOf(q) >= 0; }) : g.items;
      if (q && !items.length) return;
      var open = !!q || !!drawerOpenGroups[g.name], gid = dr.id + "-g" + gi;
      h += '<button type="button" class="mdrawer-group"' + (g.items.length ? ' aria-expanded="' + open + '" aria-controls="' + gid + '"' : "") + ' data-group="' + esc(g.name) + '">' +
        icon("chevron-right") + "<span>" + esc(g.name) + '</span><span class="count-chip" data-ds="countChip">' + g.items.length + "</span></button>";
      // 닫힌 그룹도 항목을 그려 두고 접는다 — 접기·펼치기 전환(높이·투명도)이 보이게. 닫힌 쪽은 inert 로 포커스 제외
      if (items.length) {
        h += '<div class="mdrawer-fold' + (open ? " is-open" : "") + '"' + (open ? "" : " inert") + '><div class="mdrawer-items" id="' + gid + '">' + items.map(function (it) {
          return menuLink(it, "mdrawer-link", "<span>" + esc(it.label) + "</span>" + (isFav(it.key) ? '<i class="icon i-star-fill" role="img" aria-label="즐겨찾기 등록됨"></i>' : "") + NW_MARK);
        }).join("") + "</div></div>";
      }
    });
    $("[data-menu-tree]", dr).innerHTML = h;
  }
  // 즐겨찾기 전체 보기: 등록된 즐겨찾기 목록만 보여 준다 (등록·해제는 MDI 탭 · 화면 제목 별에서)
  var favClosed = {};
  function renderFavPanel() {
    var q = ($("[data-fav-search]", favPanel).value || "").trim(), h = "";
    MENU.forEach(function (m, mi) {
      var groups = m.groups.map(function (g) {
        return { g: g, items: g.items.filter(function (it) { return isFav(it.key) && (!q || it.label.indexOf(q) >= 0); }) };
      }).filter(function (x) { return x.items.length; });
      if (!groups.length) return;
      var mk = "m" + mi, mOpen = !favClosed[mk];
      // 접기: 드로어 메뉴(.mdrawer-fold)와 같은 높이·투명도 전환 — 다시 그리지 않고 클래스만 바꾼다
      h += '<div class="fav-module"><button type="button" class="fav-row" aria-expanded="' + mOpen + '" aria-controls="favf-' + mk + '" data-fold="' + mk + '">' + icon("chevron-right") + "<span>" + esc(m.title) + "</span></button>" + favFold(mOpen) + '<div class="fav-fold-body" id="favf-' + mk + '">';
      groups.forEach(function (x, gi) {
        var gk = mk + "g" + gi, gOpen = !favClosed[gk];
        h += '<div class="fav-group"><button type="button" class="fav-row" aria-expanded="' + gOpen + '" aria-controls="favf-' + gk + '" data-fold="' + gk + '">' + icon("chevron-right") + "<span>" + esc(x.g.name) + "</span></button>";
        h += favFold(gOpen) + '<div class="fav-items" id="favf-' + gk + '">' + x.items.map(function (it) {
          return '<div class="fav-item">' + (it.nav ? '<a href="' + it.nav + '.html" data-nav="' + it.nav + '"' + (it.nav === screen ? ' aria-current="page"' : "") + ">" + esc(it.label) + "</a>" : "<span>" + esc(it.label) + "</span>") + "</div>";
        }).join("") + "</div></div>";
        h += "</div>";
      });
      h += "</div></div></div>";
    });
    $("[data-fav-tree]", favPanel).innerHTML = h;
  }
  function favFold(open) { return '<div class="mdrawer-fold fav-fold' + (open ? " is-open" : "") + '"' + (open ? "" : " inert") + ">"; }
  function renderFavCounts() { $$("[data-fav-count]").forEach(function (c) { c.textContent = favCount(); }); }
  // 위치는 CSS 가 LNB 폭(펼침 240 · 접힘 64)을 따라 정한다 — 열린 채로 LNB 를 접고 펴도 붙어서 움직인다. 딤은 패널이 열리면 한 칸 더 오른쪽부터
  function placeDim() { dim.classList.toggle("is-wide", !!(favPanel && !favPanel.hidden)); }
  function openMenuDrawer(dr, trigger) {
    $$(".flyout").forEach(function (f) { closeLayer(f, false); });
    $("[data-menu-search]", dr).value = "";
    // 지금 화면의 메뉴가 있는 그룹은 펼쳐서 연다
    moduleOf(dr).groups.forEach(function (g) { if (g.items.some(function (it) { return it.nav === screen; })) drawerOpenGroups[g.name] = true; });
    renderDrawer(dr);
    openDrawer = dr;
    openLayer(dr, trigger, { focus: "[data-menu-search]", onClose: function () { if (favPanel) closeLayer(favPanel, false); dim.hidden = true; openDrawer = null; } });
    dim.hidden = false; placeDim();
    scrollToCurrent(dr);
  }
  // 지금 화면의 메뉴를 메뉴 트리 가운데로 옮겨 보여 준다 (드로어가 보인 뒤에 계산 · 트리 안에서만 스크롤)
  function scrollToCurrent(dr) {
    var tree = $("[data-menu-tree]", dr), cur = $('.mdrawer-link[aria-current="page"]', dr);
    if (!cur) return;
    var t = tree.getBoundingClientRect(), c = cur.getBoundingClientRect();
    tree.scrollTop += (c.top - t.top) - (tree.clientHeight - c.height) / 2;
  }
  function openFavPanel(trigger) {
    favClosed = {};
    $("[data-fav-search]", favPanel).value = "";
    renderFavPanel();
    openLayer(favPanel, trigger, { focus: "[data-fav-search]", onClose: function () { if (openDrawer) { placeDim(); renderDrawer(openDrawer); } } });
    placeDim();
  }
  $$(".lnb-item[data-drawer]").forEach(function (b) {
    b.addEventListener("click", function () {
      var dr = document.getElementById(b.dataset.drawer);
      if (!dr) return;
      if (!dr.hidden) { closeLayer(dr); return; }
      if (openDrawer) closeLayer(openDrawer, false); // 다른 모듈 드로어가 열려 있으면 바꿔 연다
      openMenuDrawer(dr, b);
    });
  });
  $$(".mdrawer[data-module]").forEach(function (dr) {
    $("[data-menu-search]", dr).addEventListener("input", function () { renderDrawer(dr); });
    $("[data-menu-tree]", dr).addEventListener("click", function (e) {
      var g = e.target.closest(".mdrawer-group[aria-expanded]");
      if (!g) return;
      // 다시 그리지 않고 상태만 바꾼다 (CSS 전환이 이어지도록)
      var open = g.getAttribute("aria-expanded") !== "true", fold = g.nextElementSibling;
      drawerOpenGroups[g.dataset.group] = open;
      g.setAttribute("aria-expanded", String(open));
      if (fold && fold.classList.contains("mdrawer-fold")) { fold.classList.toggle("is-open", open); fold.inert = !open; }
    });
    $("[data-drawer-close]", dr).addEventListener("click", function () { closeLayer(dr); });
    $("[data-fav-open]", dr).addEventListener("click", function (e) {
      if (!favPanel.hidden) { closeLayer(favPanel); return; }
      openFavPanel(e.currentTarget);
    });
  });
  if (favPanel) {
    $("[data-fav-close]", favPanel).addEventListener("click", function () { closeLayer(favPanel); });
    $("[data-fav-search]", favPanel).addEventListener("input", renderFavPanel);
    $("[data-fav-tree]", favPanel).addEventListener("click", function (e) {
      var fold = e.target.closest("[data-fold]");
      if (fold) {
        var open = fold.getAttribute("aria-expanded") !== "true", box = fold.nextElementSibling;
        favClosed[fold.dataset.fold] = !open;
        fold.setAttribute("aria-expanded", String(open));
        if (box && box.classList.contains("fav-fold")) { box.classList.toggle("is-open", open); box.inert = !open; }
        return;
      }
    });
  }
  if (dim) dim.addEventListener("click", function () { if (openDrawer) closeLayer(openDrawer, false); });
  favListeners.push(function () { renderFavCounts(); if (favPanel && !favPanel.hidden) renderFavPanel(); if (openDrawer) renderDrawer(openDrawer); });
  renderFavCounts();

  /* ---------- 메뉴 드로어 새 창 토글 (1안 B안 확정 2026-12-02 · KRDS 토글 스위치 component_06_07) ----------
   * 켜면 드로어의 메뉴 · 최근 사용 칩을 새 브라우저 창으로 연다 (드로어는 열어 둔다 → 여러 화면을 이어서 열 수 있음)
   * 두 드로어(인사관리 · 복무관리)의 스위치는 같은 설정 · 기억(store) · Ctrl/⌘ + 클릭 · 가운데 클릭은 브라우저 기본 동작 */
  (function () {
    var boxes = $$("[data-newwin]"); if (!boxes.length) return;
    var on = false;
    function apply(v) { on = v; document.documentElement.dataset.newwinOn = String(v); boxes.forEach(function (b) { b.checked = v; }); }
    boxes.forEach(function (b) { b.addEventListener("change", function () { apply(b.checked); store.set("newwin", b.checked); }); });
    $$(".mdrawer .menu-chip").forEach(function (c) { c.insertAdjacentHTML("beforeend", NW_MARK); });
    window.addEventListener("click", function (e) {
      if (!on || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      var el = e.target.closest && e.target.closest(".mdrawer[data-module] .mdrawer-link, .mdrawer[data-module] .menu-chip");
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      if (el.matches("a[href]")) { window.open(el.href, "_blank", "noopener,popup"); return; }
      var label = (el.querySelector("span:not(.nw-sr)") || el).textContent.replace("(새 창)", "").trim();
      toast("시안 범위 밖 메뉴입니다", label + " 화면은 이 프로토타입에 없습니다.", "info");
    }, true);
    apply(!!store.get("newwin", false));
  })();

  // 저장 안 됨 점 다시 알리기: 새로 입력하거나 브라우저 탭으로 돌아오면 3번 깜빡임을 처음부터 다시 (화면 이동은 페이지가 새로 열려 자동 · 움직임 줄이기면 애니메이션이 없어 그대로)
  function pingDirty(sel) { $$(sel).forEach(function (d) { if (d.getAnimations) d.getAnimations().forEach(function (a) { a.cancel(); a.play(); }); }); }
  function setTabDirty(on) { var dt = store.get("dirtyTabs", { "work-standard": true }); if (on) dt[screen] = true; else delete dt[screen]; store.set("dirtyTabs", dt); renderTabs(); if (on) pingDirty('.mdi-tab[data-tab="' + screen + '"].is-dirty .dirty-dot'); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) pingDirty(".mdi-tab.is-dirty .dirty-dot"); });

  /* ---------- 통합 검색 팔레트 (12-C 단축키 · 12-D 최근 검색어 · 12-B 지우기·결과 수) ---------- */
  var CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  var chosung = function (s) { return s.replace(/[가-힣]/g, function (c) { return CHO[Math.floor((c.charCodeAt(0) - 44032) / 588)]; }); };
  var isCho = function (q) { return /^[ㄱ-ㅎ]+$/.test(q); };
  function searchIndex() {
    var seen = {}, people = [];
    (D.hr || []).forEach(function (p) { if (!seen[p.name]) { seen[p.name] = 1; people.push({ t: p.name, path: p.dept + " · " + p.pos, nav: "hr-status", q: p.name, kind: "user" }); } });
    return (D.menus || []).map(function (m) { return { t: m.t, path: m.path, nav: m.nav, kind: "menu" }; }).concat(people);
  }
  /* 확정 A안 · GNB 인라인 콤보박스 (WAI-ARIA APG Combobox · 목록 팝업 · 자동 선택)
   * 초점은 입력창에 둔 채 aria-activedescendant 로 선택 항목을 알린다. 모달·dim 없음 → 초점 가두기 없이 Tab 으로 빠져나감.
   * 열기: 입력창 클릭 · 입력 · ↓ · Ctrl+K / 닫기: Esc(1번 닫기 · 2번 지우기) · Tab · 바깥 클릭 */
  var sWrap = $(".gnb-search"), pInput = $("#gnbSearchInput"), pPop = $("#gnbSearchPop"), pList = $("#gnbSearchList"), pMeta = $("#paletteMeta"), pClear = $(".gnb-search-clear"), pHead = $("#gnbSearchHead"), pTimer, pSel = 0, pItems = [];
  function popOpen() {
    if (!pPop || !pPop.hidden) return;
    pPop.hidden = false; pInput.setAttribute("aria-expanded", "true");
    renderPalette(pInput.value.trim());
  }
  function popClose() {
    if (!pPop || pPop.hidden) return;
    pPop.hidden = true; pInput.setAttribute("aria-expanded", "false"); pInput.removeAttribute("aria-activedescendant");
  }
  function setSel(i) {
    var opts = $$('li[role="option"]', pList);
    pSel = opts.length ? (i + opts.length) % opts.length : 0;
    opts.forEach(function (o, k) { o.setAttribute("aria-selected", k === pSel); });
    if (opts[pSel]) { pInput.setAttribute("aria-activedescendant", opts[pSel].id); opts[pSel].scrollIntoView({ block: "nearest" }); }
    else pInput.removeAttribute("aria-activedescendant");
  }
  function focusSearch() { if (!pInput) return; pInput.focus(); pInput.select(); popOpen(); }
  function hl(t, q) {
    if (!q) return t;
    if (isCho(q)) { var c = chosung(t), i = c.indexOf(q); return i < 0 ? t : t.slice(0, i) + "<mark>" + t.slice(i, i + q.length) + "</mark>" + t.slice(i + q.length); }
    var j = t.indexOf(q); return j < 0 ? t : t.slice(0, j) + "<mark>" + q + "</mark>" + t.slice(j + q.length);
  }
  function renderPalette(q) {
    pClear.hidden = !q;
    var recent = store.get("recent", []);
    if (!q) {
      pItems = recent.map(function (r) { return { t: r.t, path: r.path, nav: r.nav, q: r.q, kind: "recent" }; });
      pMeta.textContent = recent.length ? "" : "최근 검색어가 없습니다. 메뉴 이름이나 초성으로 찾아보세요.";
      pHead.hidden = !recent.length;
      pList.innerHTML = pItems.map(function (it, i) { return '<li role="option" id="gso-' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + icon("history") + "<span>" + it.t + "</span><small>" + it.path + "</small></li>"; }).join("");
      setSel(0); return;
    }
    pHead.hidden = true;
    var all = searchIndex();
    pItems = all.filter(function (it) { return isCho(q) ? chosung(it.t).indexOf(q) >= 0 : it.t.indexOf(q) >= 0 || (it.path || "").indexOf(q) >= 0; }).slice(0, 12);
    var total = all.filter(function (it) { return isCho(q) ? chosung(it.t).indexOf(q) >= 0 : it.t.indexOf(q) >= 0 || (it.path || "").indexOf(q) >= 0; }).length;
    pMeta.textContent = "결과 " + total + "건" + (total > pItems.length ? " · 상위 " + pItems.length + "건 표시" : "");
    pList.innerHTML = pItems.map(function (it, i) {
      return '<li role="option" id="gso-' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + icon(it.kind === "user" ? "user" : "file-text") + "<span>" + hl(it.t, q) + "</span><small>" + it.path + (it.nav ? "" : " · 시안 범위 밖") + "</small></li>";
    }).join("") || '<li class="group" role="presentation">일치하는 메뉴·직원이 없습니다.</li>';
    setSel(0);
  }
  function pick(i) {
    var it = pItems[i]; if (!it) return;
    var recent = store.get("recent", []).filter(function (r) { return r.t !== it.t; });
    recent.unshift({ t: it.t, path: it.path, nav: it.nav, q: it.q }); store.set("recent", recent.slice(0, 5));
    popClose();
    if (!it.nav) { toast("시안 범위 밖 메뉴입니다", it.t + " 화면은 이 프로토타입에 없습니다.", "info"); return; }
    pInput.value = ""; pClear.hidden = true;
    if (it.q) store.set("hrQuery", it.q);
    if (it.nav === screen && it.q && screen === "hr-status") { location.reload(); return; }
    go(it.nav);
  }
  if (pPop) {
    pInput.addEventListener("click", popOpen);
    pInput.addEventListener("input", function () {
      var q = pInput.value.trim();
      pClear.hidden = !q; popOpen();
      sWrap.classList.add("is-busy"); clearTimeout(pTimer);
      pTimer = setTimeout(function () { sWrap.classList.remove("is-busy"); renderPalette(q); }, reduce ? 0 : 150);
    });
    pInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (pPop.hidden) { popOpen(); return; }
        setSel(pSel + (e.key === "ArrowDown" ? 1 : -1));
      } else if (e.key === "Enter") {
        if (!pPop.hidden) { e.preventDefault(); pick(pSel); }
      } else if (e.key === "Escape") {
        // APG: 목록이 열려 있으면 닫기, 닫혀 있으면 검색어 지우기 (다른 레이어 Esc 와 겹치지 않게 여기서 멈춤)
        if (!pPop.hidden) { e.preventDefault(); e.stopPropagation(); popClose(); }
        else if (pInput.value) { e.preventDefault(); e.stopPropagation(); pInput.value = ""; pClear.hidden = true; }
      }
    });
    // 목록 · 지우기 버튼을 눌러도 초점은 입력창에 남긴다
    pPop.addEventListener("mousedown", function (e) { e.preventDefault(); });
    pList.addEventListener("click", function (e) { var li = e.target.closest('li[role="option"]'); if (li) pick(+li.dataset.i); });
    pList.addEventListener("mousemove", function (e) { var li = e.target.closest('li[role="option"]'); if (li && +li.dataset.i !== pSel) setSel(+li.dataset.i); });
    pClear.addEventListener("mousedown", function (e) { e.preventDefault(); });
    pClear.addEventListener("click", function () { pInput.value = ""; pClear.hidden = true; pInput.focus(); popOpen(); renderPalette(""); });
    $("#recentClear").addEventListener("click", function () { store.set("recent", []); renderPalette(""); pInput.focus(); });
    document.addEventListener("mousedown", function (e) { if (!sWrap.contains(e.target)) popClose(); });
    sWrap.addEventListener("focusout", function (e) { if (!e.relatedTarget || !sWrap.contains(e.relatedTarget)) popClose(); });
  }

  /* ---------- 화면별 ---------- */
  // 3안 홈(.c3-home · Figma 2125:4484)은 c-home.js 가 동작을 붙인다 — 1안 홈 초기화는 건너뛴다
  window.ProtoUI = { toast: toast, busy: busy, reduce: reduce };
  if (screen === "home" && !$(".c3-home")) initHome();
  if (screen === "hr-status") initHr();
  if (screen === "work-standard") initWs();

  /* =====================================================================
   * 01 홈
   * ===================================================================== */
  function initHome() {
    // KPI 레일 (home-2) — 카드 강조 + 이동 힌트
    $$(".rail-item").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".rail-item").forEach(function (o) { o.classList.toggle("is-active", o === b); o.setAttribute("aria-selected", o === b); });
        var n = $(".rail-num b", b).textContent;
        $("#todoFoot").textContent = b.dataset.kind + " " + n + "건 · 지연 우선 정렬";
      });
    });
    // 레일 키보드 (세로 tablist) — ↑↓ 이동하며 선택 · Home/End 처음/끝 · 선택된 탭만 Tab 순서에
    var rails = $$(".rail-item");
    function railTabIndex() { rails.forEach(function (o) { o.tabIndex = o.classList.contains("is-active") ? 0 : -1; }); }
    railTabIndex();
    rails.forEach(function (b, i) {
      b.addEventListener("click", railTabIndex);
      b.addEventListener("keydown", function (e) {
        var to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rails.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        var t = rails[(to + rails.length) % rails.length]; t.focus(); t.click();
      });
    });

    // 숫자 굴러감 (09-A 롤링 숫자 응용) — 자리마다 0~9 띠가 아래→위로 굴러 목표 숫자에 멈춤. 끝나면 원래 글자로 되돌림
    //   from 을 주면 그 숫자에서 출발(값 갱신), 없으면 0 에서 출발(처음 표시). 콤마 · % · 소수점은 그대로 둔다
    function roll(el, from) {
      var to = el.textContent;
      if (reduce || !/\d/.test(to)) return;
      var f = from && from.length === to.length ? from : "";
      el.textContent = "";
      // 화면낭독기에는 목표 숫자를 글자로 준다 (<b> 같은 일반 요소에는 aria-label 을 쓸 수 없다). 굴러가는 띠는 aria-hidden
      el.classList.add("ix-rolling");
      var sr = document.createElement("span"); sr.className = "sr-only"; sr.textContent = to; el.appendChild(sr);
      var cols = [];
      to.split("").forEach(function (ch, k) {
        // 콤마 · % · 소수점도 같은 높이 칸에 넣어 굴러가는 숫자와 줄을 맞춘다
        var box = document.createElement("span"), col = document.createElement("span"), digit = /\d/.test(ch);
        box.className = "ix-roll"; box.setAttribute("aria-hidden", "true");
        col.className = "ix-roll-col" + (digit ? " d" + (/\d/.test(f.charAt(k)) ? f.charAt(k) : "0") : "");
        if (digit) for (var d = 0; d < 10; d++) { var c = document.createElement("i"); c.textContent = d; col.appendChild(c); }
        else { var s = document.createElement("i"); s.textContent = ch; col.appendChild(s); }
        box.appendChild(col); el.appendChild(box);
        if (digit) cols.push([col, ch]);
      });
      void el.offsetWidth;
      cols.forEach(function (c) { c[0].className = "ix-roll-col d" + c[1]; });
      setTimeout(function () { el.textContent = to; el.classList.remove("ix-rolling"); }, 900);
    }

    // 처음 표시 — 숫자 굴러감 + 막대가 왼쪽부터 차오름(11-C 응용) → 경과율 표시선
    if (!reduce) {
      $$(".rail-num b, .widget-work .cash b, .bullet-list li > b").forEach(function (n) { roll(n); });
      $(".widget-work").classList.add("ix-enter");
      setTimeout(function () { $(".widget-work").classList.remove("ix-enter"); }, 1400);
    }

    // 예산 대비 지출 — 행 호버 강조 + 툴팁 (형식은 월별 지출 차트 툴팁 '{항목} · {값}' 과 같게, 값은 행에 있는 것만)
    var tipEl = document.createElement("div");
    tipEl.className = "ix-tip"; tipEl.setAttribute("aria-hidden", "true"); tipEl.hidden = true;
    document.body.appendChild(tipEl);
    var mark = ($(".widget-work .legend-mark") || {}).textContent || "";
    $$(".bullet-list li").forEach(function (li) {
      li.addEventListener("mouseenter", function () {
        var name = li.firstElementChild.textContent, rate = $("b", li).textContent, gap = $("small", li).textContent.trim();
        tipEl.textContent = name + " · 집행률 " + rate + " · " + mark.trim() + " 대비 " + gap;
        var r = $(".bullet", li).getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
        tipEl.hidden = false;
        tipEl.style.left = (r.left / z) + "px"; tipEl.style.top = (r.top / z - tipEl.offsetHeight - 6) + "px";
      });
      li.addEventListener("mouseleave", function () { tipEl.hidden = true; });
    });

    // 위젯 갱신 (home-3) — 스켈레톤 → 값 갱신, 바뀐 숫자만 1회 강조 (09-A 응용: 바뀐 숫자는 이전 값에서 굴러감)
    var refreshing = false;
    function refresh(btn) {
      if (refreshing) return; refreshing = true;
      var nums = $$(".rail-num b, .cash b, .att-tile b, .bullet-list li > b");
      nums.forEach(function (n) { n.classList.add("is-skeleton"); });
      if (btn) btn.classList.add("spin");
      setTimeout(function () {
        nums.forEach(function (n) { n.classList.remove("is-skeleton"); });
        if (btn) btn.classList.remove("spin");
        var p = $('[data-count="pending"]'), old = p.textContent, v = +old + 1;
        p.textContent = v; roll(p, old); p.classList.remove("is-bumped"); void p.offsetWidth; p.classList.add("is-bumped");
        var a = $("#asof"); if (a) a.textContent = nowHM();
        refreshing = false;
      }, reduce ? 50 : 800);
    }
    $("#refreshAll").addEventListener("click", function () { refresh($(".icon", this)); });
    $$("[data-refresh]").forEach(function (b) { b.addEventListener("click", function () { refresh($(".icon", b)); }); });

    // 업무 현황 탭
    $$(".widget-work .tab").forEach(function (t) {
      t.addEventListener("click", function () {
        $$(".widget-work .tab").forEach(function (o) { o.setAttribute("aria-selected", o === t); });
        var fin = t.textContent.trim() === "재무회계";
        $("#workFinance").hidden = !fin; $("#workOther").hidden = fin;
      });
    });

    // 월별 지출현황 — dhx.Chart (DHTMLX Suite 9.4.3 · 실제 개발 라이브러리) · Figma 확정 841:29704
    //  · 축 0~120 · 격자 30 간격 · 0 기준선 진하게 · 11월 진행 중 = chart/progress 채움 · 12월 당년 값 없음 = 높이 0 (아래 설명 문구로 안내)
    //  · 막대 위 값 라벨 없음 → 막대에 마우스를 올리면 그 막대가 흐려지고(라이브러리 기본) 툴팁
    //    툴팁 내용 '{월} · {연도} : {값}백만원' = 대시보드 샘플(dashboard_sample.html) tooltipTemplate 형식 그대로
    //  · 색은 토큰(--allsharp-chart-*)을 읽어 넣고, 화면 모드가 바뀌면 다시 그린다
    var chartEl = $("#monthChart");
    if (chartEl && window.dhx && dhx.Chart) {
      var tok = function (n) { return getComputedStyle(chartEl).getPropertyValue(n).trim(); };
      var months = D.months || [];
      var rows = months.map(function (m, i) { return { id: "m" + (i + 1), month: m.m, prev: m.prev, cur: m.cur, progress: !!m.progress }; });
      var tip = function (year) {
        return function (p) { // p = [값, 월]
          return p[0] == null ? "" : p[1] + " · " + year + " : " + p[0] + "백만원";
        };
      };
      var BAR = 16; // 보이는 폭 14 + 양쪽 1px 테두리(카드 면 색) → 전년·당년 간격 2 (dhx 는 두 막대를 붙여 그린다)
      var monthChart = new dhx.Chart(chartEl, {
        type: "bar",
        scales: {
          bottom: { text: "month", grid: false },
          left: { min: 0, max: 120, maxTicks: 4, grid: true }
        },
        series: [
          { id: "prev", value: "prev", barWidth: BAR, fill: function () { return tok("--allsharp-chart-previous"); }, tooltipTemplate: tip("2025") },
          { id: "cur", value: "cur", barWidth: BAR, fill: function (r) { return tok(r.progress ? "--allsharp-chart-progress" : "--allsharp-chart-current"); }, tooltipTemplate: tip("2026") }
        ]
      });
      monthChart.data.parse(rows);
      var chartLabel = chartEl.getAttribute("aria-label");
      chartEl.removeAttribute("role"); chartEl.removeAttribute("aria-label");
      // 이번 달 축 라벨 강조 — 라이브러리가 눈금 글자에 개별 클래스를 주지 않아 다시 그릴 때마다 표시를 붙인다
      var nowLabel = (months.filter(function (m) { return m.now; })[0] || {}).m;
      var markNow = function () {
        // 차트 이름: 라이브러리 위젯(.dhx_chart, 키보드 포커스를 받는 요소)에 role="img" + 한국어 이름을 준다.
        //   라이브러리 기본 aria-label(영문 축 설명)은 role 없는 div 에 붙어 규칙 위반이라 덮어쓴다. 감싼 요소의 role="img" 는 차트가 안 그려졌을 때의 대체용
        var w = $(".dhx_chart", chartEl);
        if (w && w.getAttribute("aria-label") !== chartLabel) { w.setAttribute("role", "img"); w.setAttribute("aria-label", chartLabel); }
        //   안쪽 svg 는 이름 없는 graphics-document 로 그려진다 → 그림 역할을 빼서 위젯 이름 하나만 읽히게
        $$("svg[role]", chartEl).forEach(function (s) { s.setAttribute("role", "presentation"); });
        $$(".scale-text", chartEl).forEach(function (t) {
          if (t.textContent.trim() === nowLabel) t.setAttribute("data-now", ""); else t.removeAttribute("data-now");
        });
        // 값 없는 달(12월 당년)은 높이 0 막대로 그려진다 — 간격용 테두리가 0 기준선을 지우지 않게 표시
        $$("path.chart.bar", chartEl).forEach(function (b) {
          var v = ((b.getAttribute("d") || "").match(/V\s*[\d.]+/g) || []).map(function (s) { return parseFloat(s.slice(1)); });
          if (v.length === 2 && Math.abs(v[0] - v[1]) <= 1) b.setAttribute("data-empty", ""); else b.removeAttribute("data-empty");
        });
      };
      markNow();
      new MutationObserver(markNow).observe(chartEl, { childList: true, subtree: true });
      // 글자 크기(body zoom) 110·125% — 툴팁은 body 에 붙고 마우스 좌표로 자리를 잡으므로 zoom 만큼 되돌린다
      monthChart.events.on("seriaMouseMove", function () {
        var z = parseFloat(getComputedStyle(document.body).zoom) || 1, t = $(".dhx_chart_tooltip__visible");
        if (z === 1 || !t) return;
        t.style.left = parseFloat(t.style.left) / z + "px";
        t.style.top = parseFloat(t.style.top) / z + "px";
      });
      new MutationObserver(function () { monthChart.paint(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode", "data-dhx-theme"] });
      // 차트가 좁아지면(글자 125% 등) 막대 폭을 줄인다 — 한 달 칸의 80% 안에 두 막대 (대시보드 샘플 buildChart 와 같은 방식)
      var fitBars = function () {
        var plotW = chartEl.clientWidth - 80; // dhx 여백 좌우 20 + 왼쪽 축 글자 칸 (592 → 512 실측)
        if (plotW <= 0) return;
        var w = Math.max(6, Math.min(BAR, Math.floor(plotW / rows.length * 0.8 / 2)));
        if (w === monthChart.getSeries("prev").config.barWidth) return;
        ["prev", "cur"].forEach(function (id) { monthChart.getSeries(id).config.barWidth = w; });
        monthChart.paint();
      };
      fitBars();
      if (window.ResizeObserver) new ResizeObserver(function () { setTimeout(fitBars, 0); }).observe(chartEl);
      // 등장 애니메이션 — 대시보드 샘플과 같은 회사 공통(app_dhtmlxChartAnim.js): 막대가 아래→위로 자람 · 막대별 시차 · 화면에 보일 때 1회 · OS '동작 줄이기'면 생략
      if (window.appChart && appChart.animate) appChart.animate(chartEl, "bar");
    }

    // 오늘 근태 (home-1) — 처리 중 → 기록 시각 → 토스트. GNB 출퇴근 묶음과는 연동하지 않음 (시안 확정 뒤 작업)
    // 오늘 근태 — 대시보드 샘플(dashboard_sample.html) 구현 로직 + Figma '근태 / 오늘 근태 위젯'(617:1135) 설명
    //  · 출근·퇴근·익일퇴근·외출·복귀 = 각각 시각을 한 번 기록하는 버튼(토글 아님)
    //  · 상태: 출근 전(Neutral) → 근무중(Success) → (외출중(Warning) ↔ 근무중) → 퇴근·익일퇴근(Info)
    //  · 일한 시간 = (퇴근 또는 지금) − 출근 − 외출 시간. 외출중에는 외출 시각에서 멈춤. 휴게시간은 빼지 않음
    //  · 타임라인 08:00~18:00: 초록 = 일한 구간 · 주황 빗금 = 외출 구간 · 파란 선 = 지금 · 진한 선 = 퇴근
    //  · 퇴근 예정 = 출근 + 9시간 · 출퇴근 허용 IP 밖이면 기록 버튼 막음(?ip=off 로 확인)
    //  · 기록 시각은 정의서 예시 값(08:52 · 13:10 · 14:02 · 18:05 · 익일 01:20) — 실제는 서버 시각
    var w = $("#attWidget"), badge = $("#attBadge");
    var B = function (k) { return $('[data-att="' + k + '"]', w); };
    var toMin = function (s) { if (!s) return null; var p = s.split(":"); return +p[0] * 60 + +p[1]; };
    var toHHMM = function (m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
    var dur = function (m) { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ":" + pad(m % 60); };
    var after = function (t, base) { return t != null && base != null && t < base ? t + 1440 : t; }; // 자정 넘긴 시각
    var D0 = { schStart: "08:00", schEnd: "18:00", expectMin: 9 * 60 };
    var DEMO = { in: "08:52", away: "13:10", back: "14:02", out: "18:05", next: "01:20" };
    var ipAllowed = !/[?&]ip=off\b/.test(location.search);
    // 처음 화면 = Figma 시안 '근무중'(출근 08:52 · 지금 09:00)
    var A = { rec: { in: "08:52", out: null, next: null, away: null, back: null, outings: [] }, now: "09:00" };
    var LABEL = { in: "출근", out: "퇴근", next: "익일퇴근", away: "외출", back: "복귀" };
    var STATE = { before: ["출근 전", "neutral"], working: ["근무중", "success"], away: ["외출중", "warning"], done: ["퇴근", "info"] };
    function stateOf(r) { if (!r.in) return "before"; if (r.out || r.next) return "done"; if (r.away && !r.back) return "away"; return "working"; }
    // 버튼 상태표 (Figma 설명 · 샘플 buttonStates 와 같음)
    function buttonStates(r) {
      var s = stateOf(r), rec = function (k) { return r[k] ? "recorded" : "disabled"; };
      if (s === "before") return { in: "primary", out: "disabled", next: "disabled", away: "disabled", back: "disabled" };
      if (s === "working") return { in: "recorded", out: "primary", next: "enabled", away: "enabled", back: rec("back") };
      if (s === "away") return { in: "recorded", out: "disabled", next: "disabled", away: "recorded", back: "primary" };
      return { in: "recorded", out: r.out ? "recorded" : "disabled", next: r.next ? "recorded" : "disabled", away: rec("away"), back: rec("back") };
    }
    function workMinutes(r, now) {
      var tin = toMin(r.in); if (tin == null) return 0;
      var s = stateOf(r), end = s === "done" ? after(toMin(r.out || r.next), tin) : s === "away" ? after(toMin(r.away), tin) : after(now, tin), away = 0;
      r.outings.forEach(function (o) { away += after(toMin(o.b), tin) - after(toMin(o.g), tin); });
      if (r.away && r.back) away += after(toMin(r.back), tin) - after(toMin(r.away), tin);
      return Math.max(0, end - tin - away);
    }
    function segments(r, now) {
      var tin = toMin(r.in); if (tin == null) return [];
      var s = stateOf(r), end = s === "done" ? after(toMin(r.out || r.next), tin) : after(now, tin);
      var outs = r.outings.map(function (o) { return { g: after(toMin(o.g), tin), b: after(toMin(o.b), tin) }; });
      if (r.away) outs.push({ g: after(toMin(r.away), tin), b: r.back ? after(toMin(r.back), tin) : end });
      var segs = [], cur = tin;
      outs.forEach(function (o) { segs.push({ k: "work", a: cur, b: o.g }); segs.push({ k: "away", a: o.g, b: o.b }); cur = o.b; });
      if (!(r.away && !r.back)) segs.push({ k: "work", a: cur, b: end });
      return segs.filter(function (g) { return g.b > g.a; });
    }
    function render() {
      var r = A.rec, s = stateOf(r), now = toMin(A.now), tin = toMin(r.in);
      var s0 = toMin(D0.schStart), span = toMin(D0.schEnd) - s0;
      var pct = function (m) { return Math.max(0, Math.min(100, (m - s0) / span * 100)); };
      w.dataset.state = s;
      badge.textContent = STATE[s][0]; badge.dataset.dsVariant = STATE[s][1];
      // 요약 칸
      var endKey = r.next ? "next" : r.out ? "out" : null;
      $("#attIn").textContent = r.in || "--:--"; $("#attInCheck").hidden = !r.in;
      $("#attOutLabel").textContent = endKey ? LABEL[endKey] : "퇴근 예정";
      $("#attOut").textContent = endKey ? r[endKey] : tin != null ? toHHMM(tin + D0.expectMin) : "--:--";
      $("#attOut").classList.toggle("is-expected", !endKey && !!r.in);
      $("#attOutCheck").hidden = !endKey;
      $("#attWork").textContent = dur(workMinutes(r, now));
      // 타임라인
      var track = $(".tl-track", w);
      $$(".tl-seg, .tl-line", track).forEach(function (n) { n.remove(); });
      track.classList.toggle("is-empty", tin == null);
      var plan = $(".tl-plan", track), endM = s === "done" ? after(toMin(r.out || r.next), tin) : after(now, tin);
      plan.hidden = s === "done";
      plan.style.left = (tin == null ? 0 : pct(endM)) + "%"; plan.style.right = "0.1%";
      segments(r, now).forEach(function (g) {
        var e = document.createElement("i"); e.className = "tl-seg tl-" + g.k;
        e.style.left = pct(g.a) + "%"; e.style.width = (pct(g.b) - pct(g.a)) + "%"; track.appendChild(e);
      });
      if (s === "working" || s === "away") { var n = document.createElement("i"); n.className = "tl-line tl-now"; n.style.left = pct(after(now, tin)) + "%"; n.title = "지금 " + A.now; track.appendChild(n); }
      if (s === "done") { var en = document.createElement("i"); en.className = "tl-line tl-end"; en.style.left = pct(endM) + "%"; en.title = LABEL[endKey] + " " + r[endKey]; track.appendChild(en); }
      // 버튼 (허용 IP 밖이면 기록된 것만 Recorded, 나머지 Disabled — 초기화는 항상)
      var bs = buttonStates(r);
      Object.keys(LABEL).forEach(function (k) {
        var st = ipAllowed ? bs[k] : bs[k] === "recorded" ? "recorded" : "disabled", b = B(k);
        b.className = "att-btn" + (st === "primary" ? " is-primary" : st === "recorded" ? " is-recorded" : "");
        b.disabled = !(st === "primary" || st === "enabled");
        b.title = st === "recorded" ? LABEL[k] + " " + (r[k] || "") + " 기록됨" : "";
      });
      $("#attWarn").hidden = ipAllowed;
    }
    function record(k) {
      var r = A.rec, t = DEMO[k];
      if (k === "away" && r.away && r.back) { r.outings.push({ g: r.away, b: r.back }); t = toHHMM(toMin(r.back) + 60); r.back = null; } // 외출 다시 → 복귀 비움
      if (k === "back" && r.outings.length) t = toHHMM(toMin(r.away) + 30);
      r[k] = t;
      A.now = { in: "09:00", away: toHHMM(toMin(t) + 52), back: toHHMM(toMin(t) + 8), out: t, next: t }[k]; // 샘플의 '지금' 진행
      return t;
    }
    // 마이크로 인터랙션: 클래스를 붙였다가 애니메이션이 끝나면 뗌 (render 가 className 을 다시 쓰므로 render 뒤에 호출)
    function flash(el, cls, ms) {
      if (!el || reduce) return;
      el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
      clearTimeout(el["_t" + cls]); el["_t" + cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
    }
    w.addEventListener("click", function (e) {
      var b = e.target.closest("[data-att]"); if (!b || b.disabled || b.classList.contains("is-loading")) return;
      var k = b.dataset.att;
      if (k === "reset") {
        confirmAsk({ title: "근태 기록 초기화", desc: "오늘 기록한 출근·퇴근·외출 시각을 모두 지웁니다. 계속할까요?", ok: "초기화", cancel: "취소",
          onOk: function () { A.rec = { in: null, out: null, next: null, away: null, back: null, outings: [] }; A.now = D0.schStart; render(); flash(B("in"), "is-cue", 2250); toast("근태 기록이 초기화되었습니다", "", "info"); } });
        return;
      }
      // 처리 중 → 기록 시각 표시 → 토스트 (11-B · Figma Button State=Loading)
      var sp = $("span", b), ic = $(".icon", b), prevL = sp.textContent, prevI = ic.className;
      b.classList.add("is-loading"); b.setAttribute("aria-busy", "true"); sp.textContent = LABEL[k] + " 중"; ic.className = "icon i-loader-circle";
      setTimeout(function () {
        b.classList.remove("is-loading"); b.removeAttribute("aria-busy"); sp.textContent = prevL; ic.className = prevI;
        var t = record(k); render();
        flash(b, "is-done", 650); $$(".att-btn.is-primary", w).forEach(function (n) { flash(n, "is-cue", 2250); });
        toast(LABEL[k] + " 처리되었습니다", "기록 시각 " + t);
      }, reduce ? 50 : 550);
    });
    render();

    // 개인복무 캘린더
    var cur = new Date(2026, 10, 1), TODAY = "2026-11-17";
    function renderCal() {
      var y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
      $("#calTitle").textContent = y + "년 " + (m + 1) + "월";
      // Figma 640:25004 — 요일 머리 + 주 단위 줄(위 경계선) · 날짜 아래 일정 점
      var h = '<div class="cal-head" role="row">' + WD.map(function (d, i) { return '<span class="' + (i === 0 ? "sun" : i === 6 ? "sat" : "") + '" role="columnheader">' + d + "</span>"; }).join("") + "</div>";
      var cells = Math.ceil((first + last) / 7) * 7;
      for (var i = 0; i < cells; i++) {
        if (i % 7 === 0) h += (i ? "</div>" : "") + '<div class="cal-week" role="row">';
        var day = i - first + 1, dt = new Date(y, m, day), key = dt.getFullYear() + "-" + pad(dt.getMonth() + 1) + "-" + pad(dt.getDate());
        var ev = (D.events || {})[key], dw = dt.getDay(), inMonth = day >= 1 && day <= last;
        h += '<span class="day' + (dw === 0 ? " sun" : dw === 6 ? " sat" : "") + (inMonth ? "" : " out") + (key === TODAY ? " today" : "") + (ev && inMonth ? " ev ev-" + ev : "") + '" role="gridcell"' + (key === TODAY ? ' aria-current="date"' : "") + "><span>" + dt.getDate() + "</span></span>";
      }
      $("#calGrid").innerHTML = h + "</div>";
    }
    $("#calPrev").addEventListener("click", function () { cur.setMonth(cur.getMonth() - 1); renderCal(); });
    $("#calNext").addEventListener("click", function () { cur.setMonth(cur.getMonth() + 1); renderCal(); });
    $("#calToday").addEventListener("click", function () { cur = new Date(2026, 10, 1); renderCal(); });
    renderCal();
  }

  /* =====================================================================
   * 02 인사현황(재직기준일)
   * ===================================================================== */
  function initHr() {
    // Figma Grid 640:25287 · Row 640:25317 — 열 폭(w) · 정렬(al) · 글자(cls: num=Medium · strong=SemiBold · muted-num=Medium tertiary)
    var COLS = [
      { k: "no", t: "No", w: 44, al: "center", cls: "muted-num" }, { k: "code", t: "사원코드", w: 92, sort: true, cls: "num" }, { k: "name", t: "사원명", w: 76, cls: "strong" },
      { k: "site", t: "사업장", w: 128 }, { k: "dept", t: "부서" }, { k: "grade", t: "직급", w: 60, al: "center" }, { k: "kind", t: "직종", w: 68, al: "center" },
      { k: "pos", t: "직위", w: 68, al: "center" }, { k: "status", t: "재직구분", w: 84, al: "center" }, { k: "join", t: "입사일", w: 96, al: "center", cls: "num" },
      { k: "appoint", t: "임용일", w: 96, al: "center", cls: "num" }, { k: "sex", t: "성별", w: 52, al: "center" }, { k: "rrn", t: "주민등록번호", w: 132, al: "center" }
    ];
    var S = { status: "전체", sort: { k: "code", dir: 0 }, page: 1, per: 50, frozen: 2, hidden: {}, sel: {}, last: null, query: { name: store.get("hrQuery", ""), dept: "" } };
    store.set("hrQuery", "");
    // Figma 초기 상태: 3 · 5행 선택
    S.sel[D.hr[2].code] = true; S.sel[D.hr[4].code] = true;
    var BADGE = { "재직": ["success", "circle-check"], "휴직": ["warning", "triangle-alert"], "파견": ["info", "info"], "퇴직 예정": ["neutral", "clock"] };
    var rows = function () {
      var r = D.hr.filter(function (p) {
        if (S.status !== "전체" && p.status !== S.status) return false;
        if (S.query.name && p.name.indexOf(S.query.name) < 0 && p.code.indexOf(S.query.name) < 0) return false;
        if (S.query.dept && p.dept !== S.query.dept && p.dept.indexOf(S.query.dept + " ") !== 0) return false; // 하위 부서 포함
        return true;
      });
      if (S.sort.dir) r = r.slice().sort(function (a, b) { return (a[S.sort.k] > b[S.sort.k] ? 1 : a[S.sort.k] < b[S.sort.k] ? -1 : 0) * S.sort.dir; });
      return r;
    };
    if (S.query.name) $("#f-name").value = S.query.name;

    function head() {
      var h = '<th class="col-check"><input type="checkbox" class="checkbox" id="selAll" aria-label="이 페이지 전체 선택"></th>';
      var cols = '<col style="width:40px">';
      COLS.forEach(function (c, i) {
        if (S.hidden[c.k]) return;
        cols += c.w ? '<col style="width:' + c.w + 'px">' : "<col>";
        var sortIc = c.k === S.sort.k && S.sort.dir ? icon(S.sort.dir > 0 ? "arrow-up" : "arrow-down") : c.sort ? icon("arrow-up-down") : "";
        h += '<th data-k="' + c.k + '" class="is-sortable' + (c.al ? " " + c.al : "") + (i === S.frozen ? " is-frozen-edge" : "") + '" aria-sort="' + (c.k === S.sort.k && S.sort.dir ? (S.sort.dir > 0 ? "ascending" : "descending") : "none") + '">' + c.t + (sortIc ? '<span class="sort">' + sortIc + "</span>" : "") + "</th>";
      });
      $("#gridCols").innerHTML = cols;
      $("#gridHead").innerHTML = h;
    }
    function body() {
      var all = rows(), start = (S.page - 1) * S.per, page = all.slice(start, start + S.per), showRrn = $("#rrnToggle").checked;
      $("#gridBody").innerHTML = page.map(function (p, ri) {
        var tds = COLS.map(function (c, i) {
          if (S.hidden[c.k]) return "";
          var v = p[c.k], cls = (c.cls || "") + (c.al ? " " + c.al : "") + (i === S.frozen ? " is-frozen-edge" : "");
          if (c.k === "status") { var b = BADGE[v] || BADGE["재직"]; v = '<span class="badge" data-ds-variant="' + b[0] + '">' + icon(b[1]) + v + "</span>"; }
          if (c.k === "rrn") { v = '<span class="mask">' + p.rrn + "-" + (showRrn ? (p.sex === "여" ? "2" : "1") + "******" : "*******") + "</span>"; }
          if (c.k === "pos" && p.no === 1) { cls += " is-modified"; v += '<span class="sr-only">수정됨, 저장 전</span>'; }
          return '<td class="' + cls + '">' + v + "</td>";
        }).join("");
        return '<tr data-code="' + p.code + '" data-idx="' + (start + ri) + '" class="' + (S.sel[p.code] ? "is-selected" : "") + '"><td class="col-check"><input type="checkbox" class="checkbox" aria-label="' + p.name + ' 선택"' + (S.sel[p.code] ? " checked" : "") + "></td>" + tds + "</tr>";
      }).join("");
      freeze();
      $("#gridTotal").textContent = all.length;
      $("#rangeText").textContent = (all.length ? start + 1 : 0) + "–" + Math.min(start + S.per, all.length) + " / " + all.length + "건";
      pager(all.length);
      bulk();
    }
    function freeze() {
      // 틀 고정: 체크 열 + 0..frozen 열을 sticky (Figma: 사원명까지)
      var ths = $$("#gridHead th"), left = 0, edge = 1 + COLS.filter(function (c, i) { return i <= S.frozen && !S.hidden[c.k]; }).length;
      ths.forEach(function (th, i) {
        var on = i < edge, cells = $$("#gridBody tr > :nth-child(" + (i + 1) + ")").concat([th]);
        cells.forEach(function (c) { c.style.position = on ? "sticky" : ""; c.style.left = on ? left + "px" : ""; c.style.zIndex = on ? (c === th ? 3 : 1) : ""; });
        if (on) left += th.offsetWidth;
      });
    }
    function pager(total) {
      var n = Math.max(1, Math.ceil(total / S.per)), h = '<button type="button" class="pg-arrow" data-p="' + (S.page - 1) + '" aria-label="이전 페이지"' + (S.page === 1 ? " disabled" : "") + ">" + icon("chevron-left") + "</button>";
      for (var i = 1; i <= n; i++) h += '<button type="button" class="pg' + (i === S.page ? " is-current" : "") + '" data-p="' + i + '"' + (i === S.page ? ' aria-current="page"' : "") + ">" + i + "</button>";
      h += '<button type="button" class="pg-arrow" data-p="' + (S.page + 1) + '" aria-label="다음 페이지"' + (S.page === n ? " disabled" : "") + ">" + icon("chevron-right") + "</button>";
      $("#pager").innerHTML = h;
    }
    $("#pager").addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (!b || b.disabled) return; S.page = +b.dataset.p; body(); $("#gridScroll").scrollTop = 0; });
    function bulk() {
      var n = Object.keys(S.sel).length, onPage = $$("#gridBody tr"), checked = onPage.filter(function (r) { return S.sel[r.dataset.code]; }).length;
      $("#bulkBar").hidden = !n; $("#bulkCount").textContent = n + "명 선택됨";
      var all = $("#selAll"); if (all) { all.checked = checked && checked === onPage.length; all.indeterminate = checked > 0 && checked < onPage.length; }
    }
    // 행 체크 (hr-status-4) — 전체선택 + 일괄작업 바 (04-B), Shift+클릭 범위 선택 (04-C)
    $("#grid").addEventListener("click", function (e) {
      var cb = e.target.closest('input[type="checkbox"]'); if (!cb) return;
      if (cb.id === "selAll") { $$("#gridBody tr").forEach(function (r) { if (cb.checked) S.sel[r.dataset.code] = true; else delete S.sel[r.dataset.code]; }); body(); return; }
      var tr = cb.closest("tr"), idx = +tr.dataset.idx, list = rows();
      if (e.shiftKey && S.last != null && S.last !== idx) {
        var lo = Math.min(S.last, idx), hi = Math.max(S.last, idx);
        for (var i = lo; i <= hi; i++) { if (cb.checked) S.sel[list[i].code] = true; else delete S.sel[list[i].code]; }
        body();
        $$("#gridBody tr").forEach(function (r) { var k = +r.dataset.idx; if (k >= lo && k <= hi) { r.classList.add("is-wave"); $$("td", r).forEach(function (td) { td.style.animationDelay = (reduce ? 0 : (k - lo) * 25) + "ms"; }); } });
      } else {
        if (cb.checked) S.sel[tr.dataset.code] = true; else delete S.sel[tr.dataset.code];
        tr.classList.toggle("is-selected", cb.checked); bulk();
      }
      S.last = idx;
    });
    $("#bulkClear").addEventListener("click", function () { S.sel = {}; body(); });

    // 컬럼 정렬 · 숨기기 · 틀 고정 (hr-status-5)
    $("#gridHead").addEventListener("click", function (e) {
      var th = e.target.closest("th[data-k]"); if (!th) return;
      var k = th.dataset.k;
      S.sort = { k: k, dir: S.sort.k === k ? (S.sort.dir === 1 ? -1 : S.sort.dir === -1 ? 0 : 1) : 1 };
      head(); body();
    });
    var menu = $("#colMenu");
    $("#gridHead").addEventListener("contextmenu", function (e) {
      var th = e.target.closest("th[data-k]"); if (!th) return;
      e.preventDefault();
      var k = th.dataset.k, idx = COLS.map(function (c) { return c.k; }).indexOf(k), c = COLS[idx];
      menu.innerHTML = '<p class="menu-title">' + c.t + "</p>" +
        '<button type="button" class="menu-item" data-m="asc">' + icon("arrow-up") + "오름차순 정렬</button>" +
        '<button type="button" class="menu-item" data-m="desc">' + icon("arrow-down") + "내림차순 정렬</button>" +
        '<div class="menu-sep"></div><button type="button" class="menu-item" data-m="freeze">' + icon("columns-3") + (S.frozen === idx ? "틀 고정 해제" : "이 컬럼까지 틀 고정") + "</button>" +
        '<button type="button" class="menu-item" data-m="hide">' + icon("eye-off") + "컬럼 숨기기</button>";
      menu.style.left = e.clientX + "px"; menu.style.top = e.clientY + "px";
      menu.onclick = function (ev) {
        var m = ev.target.closest("[data-m]"); if (!m) return;
        if (m.dataset.m === "asc") S.sort = { k: k, dir: 1 };
        if (m.dataset.m === "desc") S.sort = { k: k, dir: -1 };
        if (m.dataset.m === "freeze") S.frozen = S.frozen === idx ? -1 : idx;
        if (m.dataset.m === "hide") { S.hidden[k] = true; }
        closeLayer(menu); head(); body();
      };
      openLayer(menu, th, { focus: ".menu-item" });
    });
    $("#rrnToggle").addEventListener("change", body);

    // 재직기준일 입력 (hr-status-1) — 마스킹 + 요일 (13-D), 프리셋 (13-C)
    var dateIn = $("#f-date"), wd = $("#f-date-wd"), dmsg = $("#f-date-msg"), dField = dateIn.closest(".field");
    function checkDate() {
      var d = dateIn.value.replace(/\D/g, "").slice(0, 8);
      dateIn.value = [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join("-");
      dField.classList.remove("is-invalid"); dmsg.textContent = ""; wd.textContent = "";
      if (d.length < 8) return false;
      var y = +d.slice(0, 4), mo = +d.slice(4, 6), da = +d.slice(6, 8), last = new Date(y, mo, 0).getDate();
      var err = mo < 1 || mo > 12 ? "월은 01~12 사이로 입력하세요" : da < 1 || da > last ? "일은 01~" + last + " 사이로 입력하세요" : "";
      if (err) { dField.classList.add("is-invalid"); dmsg.innerHTML = icon("circle-x") + err; return false; }
      wd.textContent = "(" + WD[new Date(y, mo - 1, da).getDay()] + ")";
      return true;
    }
    dateIn.addEventListener("input", function () { checkDate(); setPreset(null); stale(); });
    var PRESET = { today: "2026-11-17", month: "2026-11-30", year: "2026-12-31" };
    function setPreset(p) { $$("[data-preset]").forEach(function (b) { b.classList.toggle("is-selected", b.dataset.preset === p); b.setAttribute("aria-pressed", b.dataset.preset === p); }); }
    $$("[data-preset]").forEach(function (b) { b.addEventListener("click", function () { dateIn.value = PRESET[b.dataset.preset]; checkDate(); setPreset(b.dataset.preset); stale(); }); });

    // 상세 조건 · 다중 선택 칩 (hr-status-2) — 적용 조건 칩 · '조회 필요' 강조
    $$('[data-toggle="detail"]').forEach(function (b) {
      b.addEventListener("click", function () { var row = $("#detailRow"); row.hidden = !row.hidden; $$('[data-toggle="detail"][aria-expanded]').forEach(function (x) { x.setAttribute("aria-expanded", !row.hidden); }); });
    });
    $$(".multi .chip").forEach(function (c) { c.addEventListener("click", function () { c.classList.toggle("is-selected"); c.setAttribute("aria-pressed", c.classList.contains("is-selected")); stale(); }); });
    $("#f-site").addEventListener("change", stale);
    $("#f-name").addEventListener("input", stale);
    var dept = orgPicker($("#f-dept").closest("[data-org-picker]"), D.depts, function () { stale(); });
    function conds() {
      var multi = function (n) { var s = $$('[data-multi="' + n + '"] .chip.is-selected').map(function (c) { return c.textContent; }); return s.length ? s.join("·") : "전체"; };
      return [["재직기준일", dateIn.value + " " + wd.textContent], ["사업장", $("#f-site").value]].concat(dept.value() ? [["부서", dept.label()]] : []).concat([["직급", multi("직급")], ["직종", multi("직종")]]).concat($("#f-name").value.trim() ? [["사원/사번", $("#f-name").value.trim()]] : []);
    }
    function applied() {
      $("#appliedChips").innerHTML = conds().map(function (c) { return '<span class="chip-remove" data-ds="chip">' + c[0] + " " + c[1] + '<button type="button" data-rm="' + c[0] + '" aria-label="' + c[0] + ' 조건 해제">' + icon("x") + "</button></span>"; }).join("");
    }
    $("#appliedChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-rm]"); if (!b) return;
      var k = b.dataset.rm;
      if (k === "직급" || k === "직종") $$('[data-multi="' + k + '"] .chip').forEach(function (c) { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); });
      if (k === "사원/사번") $("#f-name").value = "";
      if (k === "부서") dept.set("", true);
      if (k === "재직기준일") { dateIn.value = PRESET.today; checkDate(); setPreset("today"); }
      if (k === "사업장") $("#f-site").selectedIndex = 0;
      b.parentElement.remove(); stale();
    });
    function resetConds() {
      dateIn.value = PRESET.today; checkDate(); setPreset("today"); $("#f-site").selectedIndex = 0; $("#f-name").value = ""; dept.set("", true);
      $$(".multi .chip").forEach(function (c) { var on = c.textContent === "일반직" || c.textContent === "공무직"; c.classList.toggle("is-selected", on); c.setAttribute("aria-pressed", on); });
      stale();
    }
    $("#resetBtn").addEventListener("click", resetConds);
    $("#clearAll").addEventListener("click", function () { $$(".multi .chip").forEach(function (c) { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); }); $("#f-name").value = ""; dept.set("", true); stale(); applied(); });
    function stale() { markStale(true); $(".grid-card").classList.add("is-stale"); }

    // 조회 (hr-status-3) — 버튼 처리 중 → 그리드 오버레이 → 완료 토스트 (Figma 확정 · 로딩·토스트)
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!checkDate()) { dateIn.focus(); if (!dField.classList.contains("is-invalid")) { dField.classList.add("is-invalid"); dmsg.innerHTML = icon("circle-x") + "재직기준일을 YYYY-MM-DD 로 입력하세요"; } return; }
      var btn = $("#queryBtn"), done = busy(btn, "조회 중"), ov = $("#gridLoading");
      markStale(false); ov.hidden = false; $("#gridScroll").setAttribute("aria-busy", "true");
      setTimeout(function () {
        done(); ov.hidden = true; $("#gridScroll").removeAttribute("aria-busy"); $(".grid-card").classList.remove("is-stale");
        S.query.name = $("#f-name").value.trim(); S.query.dept = dept.value(); S.page = 1; body(); applied();
        toast("조회 완료", rows().length + "건이 조회되었습니다.");
      }, reduce ? 50 : (+document.documentElement.dataset.queryMs || 900)); // 응답 시간: 로딩 케이스(loading/) 가 data-query-ms 로 바꿈
    });

    // 재직구분 칩
    $$("[data-status]").forEach(function (c) {
      c.addEventListener("click", function () {
        $$("[data-status]").forEach(function (o) { o.classList.toggle("is-selected", o === c); o.setAttribute("aria-pressed", o === c); });
        S.status = c.dataset.status; S.page = 1; body();
      });
    });

    // 엑셀 다운로드 (hr-status-6) — 버튼 안 진행 → 완료 토스트 (11-B · 10-B 응용)
    $("#excelBtn").addEventListener("click", function () {
      var btn = this, lab = $(".btn-label", btn), done = busy(btn, "엑셀 다운로드 0%"), p = 0;
      var t = setInterval(function () {
        p = Math.min(100, p + 20); lab.textContent = "엑셀 다운로드 " + p + "%";
        if (p >= 100) { clearInterval(t); setTimeout(function () { done(); toast("엑셀 다운로드 완료", rows().length + "건"); }, 150); }
      }, reduce ? 10 : 180);
    });

    head(); body(); checkDate(); applied();
    if (S.query.name) toast("조회 완료", rows().length + "건이 조회되었습니다.");
  }

  /* =====================================================================
   * 03 근무기준설정
   * ===================================================================== */
  function initWs() {
    // 목록 — Figma 640:25866: 이정엽(0000) 편집 중 · 목록에 근무조 수정 표시 — 인사현황과 같은 Grid Cell Modified(606:388: 연파랑 배경 + 셀 우상단 점)로 통일 (2026-11-27 결정) · 2명 선택
    //  상세 폼(640:26307)은 같은 프레임에서 수정 없음 · 오류 1건 상태라, 목록 표시는 '목록에서 바뀐 행' 플래그로 따로 둔다 (저장 시 지움)
    var checked = { "15040401": true, "10031209": true };
    var listMod = true;
    function list() {
      $("#wsBody").innerHTML = D.ws.map(function (p, i) {
        var cur = i === 0, shiftMod = cur && (listMod || changedShift());
        return '<tr class="' + (cur ? "is-current" : "") + (checked[p.code] ? " is-selected" : "") + '" data-i="' + i + '"><td class="col-check"><input type="checkbox" class="checkbox" aria-label="' + p.name + ' 선택"' + (checked[p.code] ? " checked" : "") + "></td>" +
          "<td>" + p.code + "</td><td>" + p.name + "</td><td>" + p.dept + '</td><td class="center">' + p.grade + "</td>" + (shiftMod ? '<td class="is-modified">' : "<td>") + (cur ? $("#d-shift").value : p.shift) + (shiftMod ? '<span class="sr-only">수정됨, 저장 전</span>' : "") + '</td><td class="center">' + p.basis + '</td><td class="center"><span class="badge" data-ds-variant="' + (p.ot === "사용" ? "success" : "neutral") + '">' + icon(p.ot === "사용" ? "circle-check" : "circle-dashed") + p.ot + "</span></td></tr>";
      }).join("");
      $("#wsRange").textContent = "1–60 / 267명 · " + Object.keys(checked).length + "명 선택";
    }
    $("#wsBody").addEventListener("change", function (e) { var tr = e.target.closest("tr"); var code = D.ws[+tr.dataset.i].code; if (e.target.checked) checked[code] = true; else delete checked[code]; tr.classList.toggle("is-selected", e.target.checked); $("#wsRange").textContent = "1–60 / 267명 · " + Object.keys(checked).length + "명 선택"; });
    $("#wsBody").addEventListener("click", function (e) {
      if (e.target.closest("input")) return;
      var tr = e.target.closest("tr"); if (!tr || tr.dataset.i === "0") return;
      var p = D.ws[+tr.dataset.i];
      var show = function () { toast("시안 범위 밖", p.name + " 의 상세는 시안에 없습니다. 이정엽(0000) 만 편집할 수 있습니다.", "info"); };
      if (dirty.value) { dirty.desc = "이정엽 의 변경 내용을 저장하지 않았습니다."; confirmLeave(show); } else show();
    });

    // 폼 원래 값 (data-orig 가 있으면 그 값이 저장된 값 — Figma 초기 상태 재현)
    var fields = $$("#wsForm input:not([type=checkbox]):not([readonly]), #wsForm select, #wsForm input[type=checkbox]");
    fields.forEach(function (f) { f.dataset.saved = f.dataset.orig != null ? f.dataset.orig : (f.type === "checkbox" ? String(f.checked) : f.value); });
    var val = function (f) { return f.type === "checkbox" ? String(f.checked) : f.value; };
    var changedShift = function () { var s = $("#d-shift"); return val(s) !== s.dataset.saved; };
    // Figma Detail/Field — 라벨 옆 '수정됨' 표시와 '이전 값' 안내 자리를 만든다
    $$(".form-grid .field").forEach(function (fd) {
      var lab = $("label", fd); if (lab && !$(".mod-mark", lab)) lab.insertAdjacentHTML("beforeend", '<span class="mod-mark">수정됨</span>');
      fd.insertAdjacentHTML("beforeend", '<p class="field-prev"></p>');
    });
    var timers = new WeakMap();

    // 시간·숫자 입력 (work-standard-1) — 마스킹, 입력 멈춤 0.4초 뒤 실시간 검증 (01-C · 01-B)
    function validate(f) {
      if (!f.dataset.time) return true;
      var row = f.closest(".ot-row"), msg = $(".inline-msg", row);
      var bad = $$("[data-time]", row).filter(function (x) { var n = +x.value; return x.value === "" || (x.dataset.time === "m" ? n > 59 : n > 999); });
      $$("[data-time]", row).forEach(function (x) { x.classList.toggle("is-invalid", bad.indexOf(x) >= 0); x.setAttribute("aria-invalid", bad.indexOf(x) >= 0); });
      if (msg) {
        row.classList.toggle("is-invalid", bad.length > 0);
        // 문구가 바뀔 때만 다시 채운다 (입력 멈출 때마다 아이콘이 다시 흔들리지 않게)
        var text = bad.length ? (bad[0].dataset.time === "m" ? "분은 00~59로 입력해 주세요." : "시간을 숫자로 입력해 주세요.") : "";
        if (msg.textContent !== text) { msg.innerHTML = text ? icon("circle-x") : ""; if (text) msg.append(text); }
      }
      return !bad.length;
    }
    $$("[data-time]").forEach(function (f) {
      if (!$(".inline-msg", f.closest(".ot-row"))) f.closest(".ot-row").insertAdjacentHTML("beforeend", '<p class="field-msg inline-msg" role="alert"></p>');
      f.addEventListener("input", function () {
        f.value = f.value.replace(/\D/g, "").slice(0, f.dataset.time === "m" ? 2 : 3);
        clearTimeout(timers.get(f));
        timers.set(f, setTimeout(function () { validate(f); update(); }, 400));
        update();
      });
      f.addEventListener("blur", function () { if (f.dataset.time === "m" && f.value.length === 1) f.value = "0" + f.value; validate(f); update(); });
    });

    // 사용 여부 토글 (work-standard-2) — 하위 필드 펼침·접힘
    var ot = $("#otUse"), otf = $("#otFields");
    function syncOt() { otf.classList.toggle("is-collapsed", !ot.checked); otf.setAttribute("aria-hidden", !ot.checked); $$("input", otf).forEach(function (i) { i.disabled = !ot.checked; }); }
    ot.addEventListener("change", function () { syncOt(); update(); });

    // 값 수정 (work-standard-3) — 필드 · 섹션 · 탭 ● 수정됨, 저장 활성 + 변경 건수
    function update() {
      var changes = 0, errors = 0;
      $$(".form-section").forEach(function (sec) {
        var mod = false, err = false;
        $$("input, select", sec).forEach(function (f) {
          if (f.dataset.saved == null) return;
          var m = val(f) !== f.dataset.saved;
          // 입력폼 '수정됨' 표시(필드·이전 값·섹션/TOC 점·헤더 배지)는 기능 디자인만 — 시안·프로토타입에선 보여주지 않음 (2026-11-27)
          if (m) { mod = true; changes++; }
          if (f.classList.contains("is-invalid") && !f.disabled) err = true;
        });
        if (err) errors += $$(".ot-row.is-invalid", sec).length || 1;
        sec.classList.toggle("is-error", err);
        var toc = $('.toc-item[data-sec="' + sec.dataset.sec + '"]'); toc.classList.toggle("is-error", err);
      });
      $("#errCount").textContent = errors; $("#errBadge").hidden = !errors;
      $("#chgCount").textContent = changes; $("#modBadge").hidden = !changes;
      $("#saveHint").textContent = errors ? "오류를 고친 뒤 저장할 수 있습니다." : "";
      $("#saveBtn").title = $("#errBadge").title = $("#saveHint").textContent; // 좁은 화면(1600 미만)에선 안내 글이 숨으므로 툴팁으로도 남긴다
      dirty.value = changes > 0; dirty.desc = "근무기준설정 · 이정엽 의 변경 " + changes + "건을 저장하지 않았습니다.";
      setTabDirty(dirty.value || listMod);
      list();
    }
    fields.forEach(function (f) { if (!f.dataset.time) f.addEventListener("change", update); });

    // 섹션 목차
    $$(".toc-item").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        $$(".toc-item").forEach(function (o) { o.classList.toggle("is-current", o === a); });
        var sec = document.getElementById(a.getAttribute("href").slice(1));
        sec.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    });

    // 저장 / 미저장 이탈 (work-standard-4)
    $("#saveBtn").addEventListener("click", function () {
      var first = $$("#wsForm .is-invalid").filter(function (f) { return !f.disabled; })[0];
      if (first) { first.focus(); toast("저장할 수 없습니다", "오류 " + $("#errCount").textContent + "건을 먼저 고쳐 주세요.", "danger"); return; }
      var n = +$("#chgCount").textContent || (listMod ? 1 : 0);
      if (!n) { toast("저장할 변경 사항이 없습니다", "이정엽", "info"); return; }
      var done = busy(this, "저장 중");
      setTimeout(function () {
        done();
        fields.forEach(function (f) { f.dataset.saved = val(f); });
        listMod = false;
        update();
        toast("저장되었습니다", "이정엽 · 변경 " + n + "건");
      }, reduce ? 50 : 800);
    });
    // 사원 목록 폭 조절 · 접기 (P5-LST1, 화면템플릿 wireframe-site "‹ 접기 · 폭 조절")
    //  드래그 · ←/→ 키(16px, Shift 64px) · 더블클릭=기본 폭. 폭·접힘은 sessionStorage 에 둔다
    (function () {
      var split = $("#wsSplit"), rz = $("#wsResizer"), fold = $("#wsFold"), unfold = $("#wsUnfold");
      var MIN = 360, DETAIL_MIN = 560, GAP = 16;
      var maxW = function () { return Math.max(MIN, split.clientWidth - GAP - DETAIL_MIN); };
      var curW = function () { return $("#wsList").getBoundingClientRect().width; };
      function setW(w, save) {
        if (w == null) { split.style.gridTemplateColumns = ""; if (save) store.set("wsListW", null); }
        else { w = Math.round(Math.min(maxW(), Math.max(MIN, w))); split.style.gridTemplateColumns = w + "px " + GAP + "px minmax(0, 1fr)"; if (save) store.set("wsListW", w); }
        rz.setAttribute("aria-valuemin", MIN); rz.setAttribute("aria-valuemax", Math.round(maxW())); rz.setAttribute("aria-valuenow", Math.round(w == null ? curW() : w));
      }
      function setFolded(on, focus) {
        split.classList.toggle("is-list-collapsed", on);
        unfold.hidden = !on; fold.setAttribute("aria-expanded", !on); unfold.setAttribute("aria-expanded", !on);
        rz.tabIndex = on ? -1 : 0; rz.setAttribute("aria-disabled", on);
        if (on) split.style.gridTemplateColumns = ""; else setW(store.get("wsListW", null), false);
        store.set("wsListFolded", on);
        if (focus) (on ? unfold : fold).focus();
      }
      fold.addEventListener("click", function () { setFolded(true, true); });
      unfold.addEventListener("click", function () { setFolded(false, true); });
      rz.addEventListener("pointerdown", function (e) {
        if (split.classList.contains("is-list-collapsed")) return;
        e.preventDefault(); rz.setPointerCapture(e.pointerId);
        var x0 = e.clientX, w0 = curW();
        rz.classList.add("is-dragging"); document.body.classList.add("is-col-resizing");
        function move(ev) { setW(w0 + ev.clientX - x0, false); }
        function up() { rz.removeEventListener("pointermove", move); rz.removeEventListener("pointerup", up); rz.removeEventListener("pointercancel", up); rz.classList.remove("is-dragging"); document.body.classList.remove("is-col-resizing"); setW(curW(), true); }
        rz.addEventListener("pointermove", move); rz.addEventListener("pointerup", up); rz.addEventListener("pointercancel", up);
      });
      rz.addEventListener("keydown", function (e) {
        var step = e.shiftKey ? 64 : 16;
        if (e.key === "ArrowLeft") { e.preventDefault(); setW(curW() - step, true); }
        else if (e.key === "ArrowRight") { e.preventDefault(); setW(curW() + step, true); }
        else if (e.key === "Home") { e.preventDefault(); setW(MIN, true); }
        else if (e.key === "End") { e.preventDefault(); setW(maxW(), true); }
      });
      rz.addEventListener("dblclick", function () { setW(null, true); });
      addEventListener("resize", function () { if (!split.classList.contains("is-list-collapsed") && store.get("wsListW", null) != null) setW(store.get("wsListW", null), false); });
      setFolded(!!store.get("wsListFolded", false), false);
    })();

    // 신규 · 삭제 (P5-ACT1) — 동작 흐름은 시안 범위 밖
    $("#newBtn").addEventListener("click", function () { toast("시안 범위 밖", "신규 등록 화면은 시안에 없습니다.", "info"); });
    $("#delBtn").addEventListener("click", function () { toast("시안 범위 밖", "삭제 확인 흐름은 시안에 없습니다.", "info"); });
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = $("#queryBtn"), ov = $("#wsLoading"), sc = $("#wsScroll");
      // 조회 — 버튼 처리 중 → 사원 목록 그리드 오버레이(로딩 1안 굵은 링, 인사현황과 같음) → 완료 토스트
      var run = function () {
        markStale(false); var done = busy(btn, "조회 중"); ov.hidden = false; sc.setAttribute("aria-busy", "true");
        setTimeout(function () { done(); ov.hidden = true; sc.removeAttribute("aria-busy"); applied(); toast("조회 완료", "267건이 조회되었습니다."); }, reduce ? 50 : 900);
      };
      if (dirty.value) confirmLeave(run); else run();
    });
    // 조회 조건 = AS-IS (사업장 · 부서 · 직급 · 사원명 / 상세 조건: 재직구분 · 임용일) — 상세 조건 토글 · 적용 조건 칩은 인사현황과 같음
    $$("#searchForm select, #searchForm input, #detailRow select, #detailRow input").forEach(function (f) { f.addEventListener("input", function () { markStale(true); }); });
    var wsDept = orgPicker($("#w-dept").closest("[data-org-picker]"), D.depts, function () { markStale(true); });
    var wsEmp = empPicker($("[data-emp-picker]"), D.ws, function () { markStale(true); });
    $$('[data-toggle="detail"]').forEach(function (b) {
      b.addEventListener("click", function () { var row = $("#detailRow"); row.hidden = !row.hidden; b.setAttribute("aria-expanded", !row.hidden); });
    });
    var HIRE = ["1970-01-01", "2026-12-01"];
    // 적용 조건 칩 — '전체'(걸러내지 않는 값)는 칩으로 그리지 않는다 (모두 해제 후 칩이 남지 않게)
    function conds() {
      var name = $("#w-name").value.trim(), v = function (id) { return $(id).value; };
      var hire = v("#w-hire-from") !== HIRE[0] || v("#w-hire-to") !== HIRE[1];
      return [].concat(v("#w-site") !== "전체" ? [["사업장", v("#w-site")]] : []).concat(wsDept.value() ? [["부서", wsDept.label()]] : [])
        .concat(v("#w-grade") !== "전체" ? [["직급", v("#w-grade")]] : []).concat(name ? [["사원명", name]] : [])
        .concat(v("#w-status") !== "전체" ? [["재직구분", v("#w-status")]] : []).concat(hire ? [["임용일", v("#w-hire-from") + " ~ " + v("#w-hire-to")]] : []);
    }
    function applied() { $("#appliedChips").innerHTML = conds().map(condChip).join(""); }
    var setSel = function (id, v) { $(id).value = v; };
    $("#appliedChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-rm]"); if (!b) return;
      var k = b.dataset.rm;
      if (k === "사업장") setSel("#w-site", "전체");
      if (k === "부서") wsDept.set("", true);
      if (k === "직급") setSel("#w-grade", "전체");
      if (k === "사원명") wsEmp.clear();
      if (k === "재직구분") setSel("#w-status", "전체");
      if (k === "임용일") { $("#w-hire-from").value = HIRE[0]; $("#w-hire-to").value = HIRE[1]; }
      b.parentElement.remove(); markStale(true);
    });
    $("#resetBtn").addEventListener("click", function () {
      setSel("#w-site", "전체"); wsDept.set("", true); setSel("#w-grade", "전체"); wsEmp.clear(); setSel("#w-status", "재직");
      $("#w-hire-from").value = HIRE[0]; $("#w-hire-to").value = HIRE[1]; markStale(true);
    });
    $("#clearAll").addEventListener("click", function () {
      setSel("#w-site", "전체"); wsDept.set("", true); setSel("#w-grade", "전체"); wsEmp.clear(); setSel("#w-status", "전체"); markStale(true); applied();
    });
    applied();

    syncOt();
    $$("[data-time]").forEach(validate);
    update();
  }

  /* =====================================================================
   * 로그인 — 3안 추천 (v3-recommended.html + login-form.js)
   * ===================================================================== */
  function initLogin() {
    // 화면 모드 (로그인에서 고른 모드는 앱에도 이어진다)
    var segBtns = $$("[data-mode-btn]");
    function setMode(m) {
      var p = prefs(); p.mode = m; store.set("prefs", p); applyPrefs();
      segBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.modeBtn === m); });
    }
    segBtns.forEach(function (b) { b.addEventListener("click", function () { setMode(b.dataset.modeBtn); }); });
    segBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.modeBtn === document.documentElement.dataset.mode); });

    var id = $("#f-id"), pw = $("#f-pw"), caps = $("#f-caps"), form = $("#loginForm");
    // Caps Lock (login-1 · 02-C)
    //   role="status" 자리는 항상 두고, 상태가 바뀔 때만 채우거나 비운다 (키마다 다시 읽히거나 흔들리지 않게)
    var capsOn = false;
    function setCaps(on) {
      if (on === capsOn) return; capsOn = on;
      caps.innerHTML = on ? icon("triangle-alert") : "";
      if (on) caps.append("Caps Lock이 켜져 있습니다.");
    }
    var capsCheck = function (e) { setCaps(!!(e.getModifierState && e.getModifierState("CapsLock"))); };
    pw.addEventListener("keydown", capsCheck); pw.addEventListener("keyup", capsCheck);
    pw.addEventListener("blur", function () { setCaps(false); });
    // 비밀번호 보기
    var eye = $("#f-eye");
    eye.addEventListener("click", function () {
      var show = pw.type === "password"; pw.type = show ? "text" : "password";
      eye.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
      eye.innerHTML = icon(show ? "eye" : "eye-off");
    });
    // 필수값 누락 (login-2 · 01-B) · 로그인 처리 (login-3 · 11-B)
    var left = 5;
    //   필드 메시지: 빈 자리(<p class="field-msg">)에 아이콘 + 문구를 채운다. 문구는 textContent 로만 (HTML 로 해석하지 않음)
    function fieldErr(input, msg) {
      var f = input.closest(".field"), m = $(".field-msg", f);
      f.classList.toggle("is-invalid", !!msg);
      msg ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
      m.innerHTML = msg ? icon("circle-x") : "";
      if (msg) m.append(msg);
    }
    //   오류 알림: 오류 칸으로 포커스를 옮기면 화면낭독기가 연결된 메시지(aria-describedby)를 읽는다.
    //   이미 그 칸에 있으면(Enter 로 제출) 포커스 이동이 없어 읽히지 않으므로 숨은 알림 영역(#f-live)으로 한 번만 읽힌다
    var live = $("#f-live");
    function alertAt(input, msg) {
      if (document.activeElement !== input) { input.focus(); return; }
      live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 50);
    }
    //   검사는 로그인을 누를 때만 (칸을 벗어날 때 검사하면 포커스가 이미 다음 칸이라 오류를 놓친다). 다시 입력하면 지운다
    [id, pw].forEach(function (i) { i.addEventListener("input", function () { fieldErr(i, ""); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var idMsg = id.value.trim() ? "" : "아이디를 입력해 주세요.", pwMsg = pw.value ? "" : "비밀번호를 입력해 주세요.";
      fieldErr(id, idMsg); fieldErr(pw, pwMsg);
      if (idMsg) { alertAt(id, idMsg); return; }
      if (pwMsg) { alertAt(pw, pwMsg); return; }
      var btn = $('[data-action="primary"]', form), done = busy(btn, "로그인 중");
      setTimeout(function () {
        // 실패 흐름 보기: 비밀번호를 8자 미만으로 넣으면 실패 (README.txt)
        if (pw.value.length < 8) {
          done(); left = Math.max(0, left - 1);
          var failMsg = left ? "아이디 또는 비밀번호가 맞지 않습니다. (남은 횟수 " + left + "회)" : "5회 연속 실패로 계정이 잠겼습니다.";
          fieldErr(pw, failMsg); alertAt(pw, failMsg); pw.select(); return;
        }
        location.href = "home.html";
      }, reduce ? 50 : 700);
    });
    // 폼 입력 중이면 비주얼 움직임을 줄인다 (3안 규칙)
    var typing = false;
    form.addEventListener("focusin", function (e) { if (e.target.matches("input")) { typing = true; calm(true); } });
    form.addEventListener("focusout", function () { setTimeout(function () { if (!form.contains(document.activeElement) || !document.activeElement.matches("input")) { typing = false; calm(false); } }, 0); });

    // 달라진 점 (한 번에 1건, 8초)
    var NEWS = D.news || [], itemEl = $("#newsItem"), bar = $("#newsBar"), cnt = $("#newsCnt"), DUR = 8000, cur = -1, timer, startAt, leftMs = DUR, hover = false;
    var html = function (n) { return '<div class="in"><span class="ic">' + icon(n[0]) + "</span><span><b>" + n[1] + "</b><small>" + n[2] + "</small></span>" + (n[3] ? "<kbd>" + n[3] + "</kbd>" : "<span></span>") + "</div>"; };
    function show(i, dir) {
      dir = dir || 1; i = (i + NEWS.length) % NEWS.length; if (i === cur) return; cur = i;
      $$("div", itemEl).forEach(function (old) { if (old.parentElement !== itemEl) return; if (old.dataset.leaving) { old.remove(); return; } old.dataset.leaving = "1"; old.classList.add("out"); old.style.transform = "translateY(" + (-12 * dir) + "px)"; setTimeout(function () { old.remove(); }, 260); });
      itemEl.insertAdjacentHTML("beforeend", html(NEWS[i]));
      var n = itemEl.lastElementChild; n.style.transform = "translateY(" + 12 * dir + "px)";
      requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.remove("in"); n.style.transform = ""; }); });
      cnt.textContent = (i + 1) + " / " + NEWS.length;
      leftMs = DUR; bar.classList.remove("run", "hold"); void bar.offsetWidth; run();
    }
    var held = function () { return typing || hover || reduce; };
    function run() { clearTimeout(timer); if (held()) { bar.classList.toggle("run", !reduce); bar.classList.add("hold"); return; } bar.classList.add("run"); bar.classList.remove("hold"); startAt = performance.now(); timer = setTimeout(function () { show(cur + 1); }, leftMs); }
    function hold() { clearTimeout(timer); leftMs = Math.max(0, leftMs - (performance.now() - startAt)); bar.classList.add("hold"); }
    $("#newsPrev").addEventListener("click", function () { show(cur - 1, -1); });
    $("#newsNext").addEventListener("click", function () { show(cur + 1, 1); });
    var news = $(".news");
    news.addEventListener("mouseenter", function () { hover = true; hold(); });
    news.addEventListener("mouseleave", function () { hover = false; run(); });
    if (NEWS.length) show(0);

    // 물결 히어로 — 키워드 칩을 메인 물결선 20·40·60·80% 지점에
    var panel = $(".visual"), hero = $("#hero"), mainWave = $("#mainWave"), heroWave = $("#heroWave");
    function placeKw() {
      var hb = hero.getBoundingClientRect(), m = mainWave.getScreenCTM(), L = mainWave.getTotalLength();
      if (!m) return;
      $$(".kw", hero).forEach(function (k) {
        var pt = mainWave.getPointAtLength(L * +k.dataset.at), x = m.a * pt.x + m.c * pt.y + m.e, y = m.b * pt.x + m.d * pt.y + m.f;
        k.style.left = (x - hb.left) + "px"; k.style.top = (y - hb.top - 34) + "px";
      });
    }
    addEventListener("resize", placeKw); placeKw();
    function calm(on) { hero.classList.toggle("calm", on); if (!reduce) { if (on) heroWave.pauseAnimations(); else heroWave.unpauseAnimations(); } if (on) hold(); else run(); }
    if (reduce) heroWave.pauseAnimations();
    else {
      panel.addEventListener("pointermove", function (e) { var b = panel.getBoundingClientRect(); hero.style.setProperty("--mx", ((e.clientX - b.left) / b.width - 0.5) * 2); hero.style.setProperty("--my", ((e.clientY - b.top) / b.height - 0.5) * 2); });
      panel.addEventListener("pointerleave", function () { hero.style.setProperty("--mx", 0); hero.style.setProperty("--my", 0); });
    }
  }
})();
