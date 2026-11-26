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
  function confirmLeave(onLeave) {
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
    var left = 59 * 60 + 40;
    setInterval(function () { left = Math.max(0, left - 1); el.textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60); el.parentElement.classList.toggle("is-warning", left < 300); }, 1000);
  })();

  // GNB 드롭다운 (사용자 메뉴 · 화면 설정) — 클릭 · Enter · Space 로 열고 다시 누르면 닫힘. 호버로 열지 않음 (KRDS 메인 메뉴)
  $$("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.open, el = document.getElementById(id);
      if (id === "palette") { openPalette(b); return; }
      if (id === "alli") { togglePanel("alli", b); return; }
      if (id === "help") { togglePanel("help", b); return; }
      if (!el) return;
      if (!el.hidden) { closeLayer(el); return; }
      if (id === "settings") syncSettings();
      placeBelow(el, b, true);
      openLayer(el, b, { focus: id === "usermenu" ? ".menu-item" : "input:checked" });
    });
  });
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
    if ((e.ctrlKey || e.metaKey) && (e.code === "KeyK" || e.key === "k" || e.key === "K")) { e.preventDefault(); openPalette($(".gnb-search")); }
  });
  function fillAlli() {
    var refs = [];
    var title = ($(".page-title") || {}).textContent || "";
    if (screen === "home") refs = ["대시보드", "결재 대기 " + ($('[data-count="pending"]') || {}).textContent + "건", "지연 5건", "오늘 근태 · " + ($("#attBadge") || {}).textContent];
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
      var r = b.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1;
      fly.style.left = (r.right / z + 8) + "px"; fly.style.top = r.top / z + "px";
      openLayer(fly, b, { focus: ".flyout-item" });
    });
  });
  var app = $("#app"), col = $("#lnbCollapse");
  function setCollapsed(on) {
    app.classList.toggle("is-collapsed", on);
    col.setAttribute("aria-pressed", on);
    col.innerHTML = icon(on ? "panel-left-open" : "panel-left-close") + "<span>" + (on ? "메뉴 펼치기" : "메뉴 접기") + "</span>";
    $$(".lnb-item").forEach(function (i) { var s = $("span", i); if (on && s) i.setAttribute("aria-label", s.textContent); else i.removeAttribute("aria-label"); });
    store.set("lnbCollapsed", on);
  }
  if (col) { col.addEventListener("click", function () { setCollapsed(!app.classList.contains("is-collapsed")); }); if (store.get("lnbCollapsed", false)) setCollapsed(true); }

  // MDI 탭 — 즐겨찾기(토글) · 닫기 · 저장 안 됨 표시. 홈 탭은 고정 (메모: favorite-star-roles)
  var tabs = store.get("tabs", { closed: [], fav: { "hr-status": false, "work-standard": true } });
  tabs.closed = tabs.closed.filter(function (t) { return t !== screen; });
  function renderTabs() {
    var dirtyTabs = store.get("dirtyTabs", { "work-standard": true });
    $$(".mdi-tab").forEach(function (t) {
      var id = t.dataset.tab;
      t.hidden = tabs.closed.indexOf(id) >= 0;
      t.classList.toggle("is-dirty", !!dirtyTabs[id]);
      var f = $(".mdi-fav", t);
      if (f) { f.setAttribute("aria-pressed", !!tabs.fav[id]); f.setAttribute("aria-label", tabs.fav[id] ? "즐겨찾기 해제" : "즐겨찾기 등록"); }
    });
    var tf = $(".title-fav");
    if (tf) { var on = !!tabs.fav[tf.dataset.favFor]; tf.classList.toggle("is-on", on); tf.setAttribute("aria-label", on ? "즐겨찾기 등록됨" : "즐겨찾기 미등록"); }
    var n = $$(".mdi-tab").filter(function (t) { return !t.hidden; }).length;
    var c = $("#tabCount"); if (c) { c.textContent = n; c.parentElement.title = "열린 화면 " + n + "개"; }
    store.set("tabs", tabs);
  }
  $$(".mdi-fav").forEach(function (f) {
    f.addEventListener("click", function () {
      var id = f.closest(".mdi-tab").dataset.tab;
      tabs.fav[id] = !tabs.fav[id];
      f.classList.remove("is-pop"); void f.offsetWidth; f.classList.add("is-pop");
      renderTabs();
      toast(tabs.fav[id] ? "즐겨찾기에 등록했습니다" : "즐겨찾기에서 해제했습니다", $(".mdi-label", f.closest(".mdi-tab")).textContent.trim(), "info");
    });
  });
  $$(".mdi-close").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.closest(".mdi-tab").dataset.tab;
      var closeIt = function () {
        tabs.closed.push(id);
        var dt = store.get("dirtyTabs", {}); delete dt[id]; store.set("dirtyTabs", dt);
        renderTabs();
        if (id === screen) { dirty.value = false; location.href = "home.html"; }
      };
      var isDirty = !!store.get("dirtyTabs", { "work-standard": true })[id];
      if (isDirty) { dirty.desc = "‘" + $(".mdi-label", b.closest(".mdi-tab")).textContent.trim() + "’ 화면을 닫으면 변경 내용이 사라집니다."; confirmLeave(closeIt); }
      else closeIt();
    });
  });
  renderTabs();
  function setTabDirty(on) { var dt = store.get("dirtyTabs", { "work-standard": true }); if (on) dt[screen] = true; else delete dt[screen]; store.set("dirtyTabs", dt); renderTabs(); }

  /* ---------- 통합 검색 팔레트 (12-C 단축키 · 12-D 최근 검색어 · 12-B 지우기·결과 수) ---------- */
  var CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  var chosung = function (s) { return s.replace(/[가-힣]/g, function (c) { return CHO[Math.floor((c.charCodeAt(0) - 44032) / 588)]; }); };
  var isCho = function (q) { return /^[ㄱ-ㅎ]+$/.test(q); };
  function searchIndex() {
    var seen = {}, people = [];
    (D.hr || []).forEach(function (p) { if (!seen[p.name]) { seen[p.name] = 1; people.push({ t: p.name, path: p.dept + " · " + p.pos, nav: "hr-status", q: p.name, kind: "user" }); } });
    return (D.menus || []).map(function (m) { return { t: m.t, path: m.path, nav: m.nav, kind: "menu" }; }).concat(people);
  }
  var palette = $("#palette"), pInput = $("#paletteInput"), pList = $("#paletteList"), pMeta = $("#paletteMeta"), pTimer, pSel = 0, pItems = [];
  function openPalette(trigger) {
    if (!palette) return;
    var s = $(".gnb-search"); if (s) { s.classList.remove("is-summoned"); void s.offsetWidth; s.classList.add("is-summoned"); }
    openLayer(palette, trigger, { focus: "#paletteInput", onClose: function () { if (s) s.classList.remove("is-summoned"); } });
    pInput.value = ""; renderPalette("");
  }
  function hl(t, q) {
    if (!q) return t;
    if (isCho(q)) { var c = chosung(t), i = c.indexOf(q); return i < 0 ? t : t.slice(0, i) + "<mark>" + t.slice(i, i + q.length) + "</mark>" + t.slice(i + q.length); }
    var j = t.indexOf(q); return j < 0 ? t : t.slice(0, j) + "<mark>" + q + "</mark>" + t.slice(j + q.length);
  }
  function renderPalette(q) {
    $(".palette-clear", palette).hidden = !q;
    var recent = store.get("recent", []);
    if (!q) {
      pItems = recent.map(function (r) { return { t: r.t, path: r.path, nav: r.nav, q: r.q, kind: "recent" }; });
      pMeta.textContent = recent.length ? "" : "최근 검색어가 없습니다. 메뉴 이름이나 초성으로 찾아보세요.";
      pList.innerHTML = (recent.length ? '<li class="group" role="presentation">최근 검색어<button type="button" id="recentClear">모두 지우기</button></li>' : "") +
        pItems.map(function (it, i) { return '<li role="option" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + icon("history") + "<span>" + it.t + "</span><small>" + it.path + "</small></li>"; }).join("");
      var rc = $("#recentClear"); if (rc) rc.addEventListener("click", function () { store.set("recent", []); renderPalette(""); pInput.focus(); });
      pSel = 0; return;
    }
    var all = searchIndex();
    pItems = all.filter(function (it) { return isCho(q) ? chosung(it.t).indexOf(q) >= 0 : it.t.indexOf(q) >= 0 || (it.path || "").indexOf(q) >= 0; }).slice(0, 12);
    var total = all.filter(function (it) { return isCho(q) ? chosung(it.t).indexOf(q) >= 0 : it.t.indexOf(q) >= 0 || (it.path || "").indexOf(q) >= 0; }).length;
    pMeta.textContent = "결과 " + total + "건" + (total > pItems.length ? " · 상위 " + pItems.length + "건 표시" : "");
    pList.innerHTML = pItems.map(function (it, i) {
      return '<li role="option" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + icon(it.kind === "user" ? "user" : "corner-down-left") + "<span>" + hl(it.t, q) + "</span><small>" + it.path + (it.nav ? "" : " · 시안 범위 밖") + "</small></li>";
    }).join("") || '<li class="group" role="presentation">일치하는 메뉴·직원이 없습니다.</li>';
    pSel = 0;
  }
  function pick(i) {
    var it = pItems[i]; if (!it) return;
    var recent = store.get("recent", []).filter(function (r) { return r.t !== it.t; });
    recent.unshift({ t: it.t, path: it.path, nav: it.nav, q: it.q }); store.set("recent", recent.slice(0, 5));
    if (!it.nav) { toast("시안 범위 밖 메뉴입니다", it.t + " 화면은 이 프로토타입에 없습니다.", "info"); closeLayer(palette); return; }
    closeLayer(palette, false);
    if (it.q) store.set("hrQuery", it.q);
    if (it.nav === screen && it.q && screen === "hr-status") { location.reload(); return; }
    go(it.nav);
  }
  if (palette) {
    pInput.addEventListener("input", function () {
      var q = pInput.value.trim(), box = $(".palette", palette);
      box.classList.add("is-busy"); clearTimeout(pTimer);
      pTimer = setTimeout(function () { box.classList.remove("is-busy"); renderPalette(q); }, reduce ? 0 : 150);
    });
    pInput.addEventListener("keydown", function (e) {
      var opts = $$('li[role="option"]', pList);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!opts.length) return;
        pSel = (pSel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
        opts.forEach(function (o, i) { o.setAttribute("aria-selected", i === pSel); });
      }
      if (e.key === "Enter") { e.preventDefault(); pick(pSel); }
    });
    pList.addEventListener("click", function (e) { var li = e.target.closest('li[role="option"]'); if (li) pick(+li.dataset.i); });
    $(".palette-clear", palette).addEventListener("click", function () { pInput.value = ""; renderPalette(""); pInput.focus(); });
    palette.addEventListener("mousedown", function (e) { if (e.target === palette) closeLayer(palette); });
  }

  /* ---------- 화면별 ---------- */
  if (screen === "home") initHome();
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

    // 위젯 갱신 (home-3) — 스켈레톤 → 값 갱신, 바뀐 숫자만 1회 강조 (09-A 응용)
    var refreshing = false;
    function refresh(btn) {
      if (refreshing) return; refreshing = true;
      var nums = $$(".rail-num b, .cash b, .att-tile b");
      nums.forEach(function (n) { n.classList.add("is-skeleton"); });
      if (btn) btn.classList.add("spin");
      setTimeout(function () {
        nums.forEach(function (n) { n.classList.remove("is-skeleton"); });
        if (btn) btn.classList.remove("spin");
        var p = $('[data-count="pending"]'), v = +p.textContent + 1;
        p.textContent = v; p.classList.remove("is-bumped"); void p.offsetWidth; p.classList.add("is-bumped");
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

    // 월별 지출현황 막대
    var chart = $("#monthChart");
    if (chart) {
      // Figma 640:24876: 축 0~120 · 격자 30 간격 · 0 기준선 진하게 · 12월 당년 값 없음 → '—'
      var max = 120, h = "", TICKS = [0, 30, 60, 90, 120];
      h += TICKS.map(function (v) { return '<span class="gl' + (v === 0 ? " base" : "") + '" data-v="' + v + '"></span><span class="yl" data-v="' + v + '">' + v + "</span>"; }).join("");
      h += '<div class="plot">';
      (D.months || []).forEach(function (m) {
        h += '<div class="month' + (m.now ? " is-now" : "") + '">' +
          '<span class="bar prev" data-v="' + m.prev + '"></span>' +
          (m.cur != null ? '<span class="bar ' + (m.progress ? "prog" : "cur") + '" data-v="' + m.cur + '">' + (m.label ? "<b>" + m.label + "</b>" : "") + "</span>" : '<span class="none" aria-label="집계 전">—</span>') +
          '<span class="mlabel">' + m.m + "</span></div>";
      });
      chart.innerHTML = h + "</div>";
      // 막대 높이는 차트 높이에 비례 — 창 높이가 바뀌면(위젯이 늘고 줄면) 다시 계산
      var layoutChart = function () {
        var plot = $(".plot", chart), top = plot.offsetTop, plotH = plot.clientHeight;
        $$(".bar", chart).forEach(function (b) { b.style.height = (b.dataset.v / max * plotH) + "px"; });
        $$(".gl, .yl", chart).forEach(function (s) { s.style.top = (top + plotH - s.dataset.v / max * plotH) + "px"; });
      };
      layoutChart();
      if (window.ResizeObserver) new ResizeObserver(layoutChart).observe(chart); else addEventListener("resize", layoutChart);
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
    w.addEventListener("click", function (e) {
      var b = e.target.closest("[data-att]"); if (!b || b.disabled || b.classList.contains("is-loading")) return;
      var k = b.dataset.att;
      if (k === "reset") {
        confirmAsk({ title: "근태 기록 초기화", desc: "오늘 기록한 출근·퇴근·외출 시각을 모두 지웁니다. 계속할까요?", ok: "초기화", cancel: "취소",
          onOk: function () { A.rec = { in: null, out: null, next: null, away: null, back: null, outings: [] }; A.now = D0.schStart; render(); toast("근태 기록이 초기화되었습니다", "", "info"); } });
        return;
      }
      // 처리 중 → 기록 시각 표시 → 토스트 (11-B · Figma Button State=Loading)
      var sp = $("span", b), ic = $(".icon", b), prevL = sp.textContent, prevI = ic.className;
      b.classList.add("is-loading"); b.setAttribute("aria-busy", "true"); sp.textContent = LABEL[k] + " 중"; ic.className = "icon i-loader-circle";
      setTimeout(function () {
        b.classList.remove("is-loading"); b.removeAttribute("aria-busy"); sp.textContent = prevL; ic.className = prevI;
        var t = record(k); render();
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
    var S = { status: "전체", sort: { k: "code", dir: 0 }, page: 1, per: 50, frozen: 2, hidden: {}, sel: {}, last: null, query: { name: store.get("hrQuery", "") } };
    store.set("hrQuery", "");
    // Figma 초기 상태: 3 · 5행 선택
    S.sel[D.hr[2].code] = true; S.sel[D.hr[4].code] = true;
    var BADGE = { "재직": ["success", "circle-check"], "휴직": ["warning", "triangle-alert"], "파견": ["info", "info"], "퇴직 예정": ["neutral", "clock"] };
    var rows = function () {
      var r = D.hr.filter(function (p) {
        if (S.status !== "전체" && p.status !== S.status) return false;
        if (S.query.name && p.name.indexOf(S.query.name) < 0 && p.code.indexOf(S.query.name) < 0) return false;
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
    function hiddenCount() { var n = 2 + Object.keys(S.hidden).length; $("#hiddenCount").textContent = "숨김 " + n; }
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
        if (m.dataset.m === "hide") { S.hidden[k] = true; hiddenCount(); }
        closeLayer(menu); head(); body();
      };
      openLayer(menu, th, { focus: ".menu-item" });
    });
    $("#colBtn").addEventListener("click", function () {
      var b = this;
      if (!menu.hidden) { closeLayer(menu); return; }
      menu.innerHTML = '<p class="menu-title">표시할 컬럼</p>' + COLS.map(function (c) { return '<label class="menu-item"><input type="checkbox" class="checkbox" data-col="' + c.k + '"' + (S.hidden[c.k] ? "" : " checked") + ">" + c.t + "</label>"; }).join("") +
        '<div class="menu-sep"></div><p class="menu-title">그 밖에 숨긴 컬럼 2개 (시안에 이름 없음)</p>';
      menu.onchange = function (ev) { var k = ev.target.dataset.col; if (!k) return; if (ev.target.checked) delete S.hidden[k]; else S.hidden[k] = true; hiddenCount(); head(); body(); };
      menu.onclick = null;
      var r = b.getBoundingClientRect(); menu.style.left = (r.right - 200) + "px"; menu.style.top = (r.bottom + 4) + "px";
      openLayer(menu, b, { focus: "input" });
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
    function conds() {
      var multi = function (n) { var s = $$('[data-multi="' + n + '"] .chip.is-selected').map(function (c) { return c.textContent; }); return s.length ? s.join("·") : "전체"; };
      return [["재직기준일", dateIn.value + " " + wd.textContent], ["사업장", $("#f-site").value], ["직급", multi("직급")], ["직종", multi("직종")]].concat($("#f-name").value.trim() ? [["사원명/사번", $("#f-name").value.trim()]] : []);
    }
    function applied() {
      $("#appliedChips").innerHTML = conds().map(function (c) { return '<span class="chip-remove" data-ds="chip">' + c[0] + " " + c[1] + '<button type="button" data-rm="' + c[0] + '" aria-label="' + c[0] + ' 조건 해제">' + icon("x") + "</button></span>"; }).join("");
    }
    $("#appliedChips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-rm]"); if (!b) return;
      var k = b.dataset.rm;
      if (k === "직급" || k === "직종") $$('[data-multi="' + k + '"] .chip').forEach(function (c) { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); });
      if (k === "사원명/사번") $("#f-name").value = "";
      if (k === "재직기준일") { dateIn.value = PRESET.today; checkDate(); setPreset("today"); }
      if (k === "사업장") $("#f-site").selectedIndex = 0;
      b.parentElement.remove(); stale();
    });
    function resetConds() {
      dateIn.value = PRESET.today; checkDate(); setPreset("today"); $("#f-site").selectedIndex = 0; $("#f-name").value = "";
      $$(".multi .chip").forEach(function (c) { var on = c.textContent === "일반직" || c.textContent === "공무직"; c.classList.toggle("is-selected", on); c.setAttribute("aria-pressed", on); });
      stale();
    }
    $("#resetBtn").addEventListener("click", resetConds);
    $("#clearAll").addEventListener("click", function () { $$(".multi .chip").forEach(function (c) { c.classList.remove("is-selected"); c.setAttribute("aria-pressed", "false"); }); $("#f-name").value = ""; stale(); applied(); });
    function stale() { $("#queryBtn").classList.add("is-stale"); $(".grid-card").classList.add("is-stale"); }

    // 조회 (hr-status-3) — 버튼 처리 중 → 그리드 오버레이 → 완료 토스트 (Figma 확정 · 로딩·토스트)
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!checkDate()) { dateIn.focus(); if (!dField.classList.contains("is-invalid")) { dField.classList.add("is-invalid"); dmsg.innerHTML = icon("circle-x") + "재직기준일을 YYYY-MM-DD 로 입력하세요"; } return; }
      var btn = $("#queryBtn"), done = busy(btn, "조회 중"), ov = $("#gridLoading");
      btn.classList.remove("is-stale"); ov.hidden = false;
      setTimeout(function () {
        done(); ov.hidden = true; $(".grid-card").classList.remove("is-stale");
        S.query.name = $("#f-name").value.trim(); S.page = 1; body(); applied();
        toast("조회 완료", rows().length + "건이 조회되었습니다.");
      }, reduce ? 50 : 900);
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
    // 목록 — Figma 640:25866: 이정엽(0000) 편집 중 · 목록에 근무조 수정 표시(경고색 글자 + 이름 옆 점) · 2명 선택
    //  상세 폼(640:26307)은 같은 프레임에서 수정 없음 · 오류 1건 상태라, 목록 표시는 '목록에서 바뀐 행' 플래그로 따로 둔다 (저장·변경 취소 시 지움)
    var checked = { "15040401": true, "10031209": true };
    var listMod = true;
    function list() {
      $("#wsBody").innerHTML = D.ws.map(function (p, i) {
        var cur = i === 0, mod = cur && (listMod || dirty.value);
        return '<tr class="' + (cur ? "is-current" : "") + (checked[p.code] ? " is-selected" : "") + '" data-i="' + i + '"><td class="col-check"><input type="checkbox" class="checkbox" aria-label="' + p.name + ' 선택"' + (checked[p.code] ? " checked" : "") + "></td>" +
          "<td>" + p.code + '</td><td class="' + (mod ? "name-mod" : "") + '">' + p.name + (mod ? '<span class="sr-only">수정됨, 저장 전</span>' : "") + "</td><td>" + p.dept + '</td><td class="center">' + p.grade + '</td><td class="' + (cur && (listMod || changedShift()) ? "is-modified-text" : "") + '">' + (cur ? $("#d-shift").value : p.shift) + '</td><td class="center">' + p.basis + '</td><td class="center"><span class="badge" data-ds-variant="' + (p.ot === "사용" ? "success" : "neutral") + '">' + icon(p.ot === "사용" ? "circle-check" : "circle-dashed") + p.ot + "</span></td></tr>";
      }).join("");
      $("#wsRange").textContent = "1–60 / 267명 · " + Object.keys(checked).length + "명 선택";
      $("#modCount").textContent = listMod || dirty.value ? 1 : 0;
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
      if (msg) { row.classList.toggle("is-invalid", bad.length > 0); msg.innerHTML = bad.length ? icon("circle-x") + (bad[0].dataset.time === "m" ? "분은 00~59로 입력해 주세요." : "시간을 숫자로 입력해 주세요.") : ""; }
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
          if (f.type !== "checkbox") f.classList.toggle("is-modified", m);
          var fd = f.closest(".form-grid .field");
          if (fd) { fd.classList.toggle("is-modified", m); var pv = $(".field-prev", fd); if (pv) pv.textContent = m ? "이전 값: " + f.dataset.saved : ""; }
          if (m) { mod = true; changes++; }
          if (f.classList.contains("is-invalid") && !f.disabled) err = true;
        });
        if (err) errors += $$(".ot-row.is-invalid", sec).length || 1;
        sec.classList.toggle("is-modified", mod); sec.classList.toggle("is-error", err);
        var toc = $('.toc-item[data-sec="' + sec.dataset.sec + '"]'); toc.classList.toggle("is-modified", mod); toc.classList.toggle("is-error", err);
      });
      $("#errCount").textContent = errors; $("#errBadge").hidden = !errors;
      $("#chgCount").textContent = changes; $("#modBadge").hidden = !changes;
      $("#modCountHead").textContent = changes; $("#modBadgeHead").hidden = !changes;
      $("#saveHint").textContent = errors ? "오류를 고친 뒤 저장할 수 있습니다." : "";
      $("#revertBtn").disabled = !changes && !listMod;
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
    $("#revertBtn").addEventListener("click", function () {
      fields.forEach(function (f) { if (f.type === "checkbox") f.checked = f.dataset.saved === "true"; else f.value = f.dataset.saved; });
      listMod = false;
      $$("[data-time]").forEach(validate); syncOt(); update();
    });
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = $("#queryBtn"), run = function () { var done = busy(btn, "조회 중"); setTimeout(function () { done(); toast("조회 완료", "267건이 조회되었습니다."); }, reduce ? 50 : 700); };
      if (dirty.value) confirmLeave(run); else run();
    });
    $$("#searchForm select, #searchForm input").forEach(function (f) { f.addEventListener("input", function () { $("#queryBtn").classList.add("is-stale"); }); });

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
    var capsCheck = function (e) { caps.classList.toggle("is-on", !!(e.getModifierState && e.getModifierState("CapsLock"))); };
    pw.addEventListener("keydown", capsCheck); pw.addEventListener("keyup", capsCheck);
    pw.addEventListener("blur", function () { caps.classList.remove("is-on"); });
    // 비밀번호 보기
    var eye = $("#f-eye");
    eye.addEventListener("click", function () {
      var show = pw.type === "password"; pw.type = show ? "text" : "password";
      eye.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
      eye.innerHTML = icon(show ? "eye" : "eye-off");
    });
    // 필수값 누락 (login-2 · 01-B) · 로그인 처리 (login-3 · 11-B)
    var left = 5;
    function fieldErr(input, msg) {
      var f = input.closest(".field"), m = $(".field-msg", f);
      f.classList.toggle("is-invalid", !!msg); input.setAttribute("aria-invalid", !!msg);
      m.innerHTML = msg ? icon("circle-x") + msg : "";
    }
    [id, pw].forEach(function (i) { i.addEventListener("input", function () { fieldErr(i, ""); }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      fieldErr(id, id.value.trim() ? "" : "아이디를 입력해 주세요.");
      fieldErr(pw, pw.value ? "" : "비밀번호를 입력해 주세요.");
      var firstBad = !id.value.trim() ? id : !pw.value ? pw : null;
      if (firstBad) { firstBad.focus(); return; }
      var btn = $('[data-action="primary"]', form), done = busy(btn, "로그인 중");
      setTimeout(function () {
        // 실패 흐름 보기: 비밀번호를 8자 미만으로 넣으면 실패 (README.txt)
        if (pw.value.length < 8) {
          done(); left = Math.max(0, left - 1);
          fieldErr(pw, left ? "아이디 또는 비밀번호가 맞지 않습니다. (남은 횟수 " + left + "회)" : "5회 연속 실패로 계정이 잠겼습니다.");
          pw.focus(); pw.select(); return;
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
