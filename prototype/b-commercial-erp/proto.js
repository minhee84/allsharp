/* 2안 홈 대시보드 프로토타입 — 인터랙션 (서버 호출 없음 · file:// 동작) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('b-erp:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('b-erp:' + k, JSON.stringify(v)); } catch (e) { /* 저장 불가여도 동작 */ } }
  };

  /* ── 토스트 (하단 고정 · 최대 3 · 4초) ── */
  var toasts = $('#toasts');
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    toasts.appendChild(el);
    while (toasts.children.length > 3) toasts.removeChild(toasts.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4000);
  }

  /* ── 연결 전 화면 ── */
  $$('[data-todo]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      toast('‘' + el.getAttribute('data-todo') + '’ 은(는) 이 프로토타입에 아직 연결되지 않았습니다.');
    });
  });

  /* ── ALL#_i (Alt+I) — 2안 Figma 에 패널 화면이 아직 없어 안내만 ── */
  function openAi() { toast('ALL#_i 패널은 2안 Figma 에 아직 화면이 없어 연결되지 않았습니다.'); }
  $('#aiBtn').addEventListener('click', openAi);
  document.addEventListener('keydown', function (e) {
    if (e.altKey && (e.key === 'i' || e.key === 'I' || e.code === 'KeyI')) { e.preventDefault(); openAi(); }
  });

  /* ── 세션 타이머 ── */
  var sessionLeft = 59 * 60 + 40, sessionEl = $('#sessionTime');
  setInterval(function () {
    if (sessionLeft > 0) sessionLeft--;
    var m = Math.floor(sessionLeft / 60), s = sessionLeft % 60;
    sessionEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }, 1000);

  /* ── LNB 접기 ── */
  var shell = $('#shell'), collapseBtn = $('#lnbCollapse');
  function setCollapsed(on) {
    shell.classList.toggle('is-lnb-collapsed', on);
    collapseBtn.setAttribute('aria-expanded', String(!on));
    $('#lnbCollapseText').textContent = on ? '메뉴 펼치기' : '메뉴 접기';
    collapseBtn.setAttribute('aria-label', on ? '메뉴 펼치기' : '메뉴 접기');
  }
  collapseBtn.addEventListener('click', function () {
    var on = !shell.classList.contains('is-lnb-collapsed');
    setCollapsed(on); store.set('lnb', on);
  });
  if (store.get('lnb')) setCollapsed(true);

  /* ── 메뉴 검색 (1안 확정 A안과 통일 · GNB 인라인 콤보박스 · WAI-ARIA APG Combobox · 목록 팝업 · 자동 선택) ──
     초점은 입력창에 둔 채 aria-activedescendant 로 선택 항목을 알린다. 모달·dim 없음 → Tab 으로 빠져나감.
     열기: 입력창 클릭 · 입력 · ↓ · Ctrl+K / 닫기: Esc(1번 닫기 · 2번 지우기) · Tab · 바깥 클릭 */
  var search = $('#gsearch'), sWrap = $('.gsearch'), pPop = $('#gsearchPop'), pList = $('#gsearchList'), pMeta = $('#gsearchMeta'),
    pHead = $('#gsearchHead'), pClear = $('.gsearch-clear'), pSel = 0, pItems = [];
  var SI = window.SEARCH_INDEX || { menus: [], people: [] };
  var CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  var chosung = function (s) { return s.replace(/[가-힣]/g, function (ch) { return CHO[Math.floor((ch.charCodeAt(0) - 44032) / 588)]; }); };
  var isCho = function (q) { return /^[ㄱ-ㅎ]+$/.test(q); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
  var ico = function (n) { return '<i class="icon i-' + n + '" aria-hidden="true"></i>'; };
  function hl(t, q) {
    if (!q) return esc(t);
    var i = isCho(q) ? chosung(t).indexOf(q) : t.indexOf(q);
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
  }
  function setSel(i) {
    var opts = $$('li[role="option"]', pList);
    pSel = opts.length ? (i + opts.length) % opts.length : 0;
    opts.forEach(function (o, k) { o.setAttribute('aria-selected', k === pSel); });
    if (opts[pSel]) { search.setAttribute('aria-activedescendant', opts[pSel].id); opts[pSel].scrollIntoView({ block: 'nearest' }); }
    else search.removeAttribute('aria-activedescendant');
  }
  function render(q) {
    pClear.hidden = !q;
    var recent = store.get('recent') || [];
    if (!q) {
      pItems = recent;
      pHead.hidden = !recent.length;
      pMeta.textContent = recent.length ? '' : '최근 검색어가 없습니다. 메뉴 이름이나 초성으로 찾아보세요.';
      pList.innerHTML = recent.map(function (it, i) { return '<li role="option" id="gso-' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + ico('history') + '<span>' + esc(it.t) + '</span><small>' + esc(it.path) + '</small></li>'; }).join('');
      setSel(0); return;
    }
    pHead.hidden = true;
    var all = SI.menus.map(function (m) { return { t: m.t, path: m.path, nav: m.nav, kind: 'menu' }; })
      .concat(SI.people.map(function (p) { return { t: p.t, path: p.path, kind: 'user' }; }));
    var hit = all.filter(function (it) { return isCho(q) ? chosung(it.t).indexOf(q) >= 0 : it.t.indexOf(q) >= 0 || (it.path || '').indexOf(q) >= 0; });
    pItems = hit.slice(0, 12);
    pMeta.textContent = '결과 ' + hit.length + '건' + (hit.length > pItems.length ? ' · 상위 ' + pItems.length + '건 표시' : '');
    pList.innerHTML = pItems.map(function (it, i) {
      return '<li role="option" id="gso-' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '">' + ico(it.kind === 'user' ? 'user' : 'file-text') + '<span>' + hl(it.t, q) + '</span><small>' + esc(it.path) + (it.nav ? '' : ' · 시안 범위 밖') + '</small></li>';
    }).join('') || '<li class="group" role="presentation">일치하는 메뉴·직원이 없습니다.</li>';
    setSel(0);
  }
  function popOpen() { if (!pPop.hidden) return; pPop.hidden = false; search.setAttribute('aria-expanded', 'true'); render(search.value.trim()); }
  function popClose() { if (pPop.hidden) return; pPop.hidden = true; search.setAttribute('aria-expanded', 'false'); search.removeAttribute('aria-activedescendant'); }
  function pick(i) {
    var it = pItems[i]; if (!it) return;
    var recent = (store.get('recent') || []).filter(function (r) { return r.t !== it.t; });
    recent.unshift({ t: it.t, path: it.path, nav: it.nav }); store.set('recent', recent.slice(0, 5));
    popClose();
    if (it.nav === 'home') { search.value = ''; pClear.hidden = true; return; } // 2안은 홈 화면뿐 — 이미 홈
    toast('‘' + it.t + '’ 화면은 이 프로토타입에 없습니다.');
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); search.focus(); search.select(); popOpen(); }
    if (e.key === 'Escape') { if (!panel.hidden) closePanel(false); else if (document.activeElement === search) search.blur(); }
  });
  search.addEventListener('click', popOpen);
  search.addEventListener('input', function () { popOpen(); render(search.value.trim()); });
  search.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (pPop.hidden) { popOpen(); return; }
      setSel(pSel + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      if (!pPop.hidden) { e.preventDefault(); pick(pSel); }
    } else if (e.key === 'Escape') {
      // APG: 목록이 열려 있으면 닫기, 닫혀 있으면 검색어 지우기 (빈 입력에서 한 번 더 누르면 위 문서 단축키가 초점을 뺀다)
      if (!pPop.hidden) { e.preventDefault(); e.stopPropagation(); popClose(); }
      else if (search.value) { e.preventDefault(); e.stopPropagation(); search.value = ''; pClear.hidden = true; }
    }
  });
  pPop.addEventListener('mousedown', function (e) { e.preventDefault(); });
  pList.addEventListener('click', function (e) { var li = e.target.closest('li[role="option"]'); if (li) pick(+li.dataset.i); });
  pList.addEventListener('mousemove', function (e) { var li = e.target.closest('li[role="option"]'); if (li && +li.dataset.i !== pSel) setSel(+li.dataset.i); });
  pClear.addEventListener('mousedown', function (e) { e.preventDefault(); });
  pClear.addEventListener('click', function () { search.value = ''; pClear.hidden = true; search.focus(); popOpen(); render(''); });
  $('#gsearchRecentClear').addEventListener('click', function () { store.set('recent', []); render(''); search.focus(); });
  document.addEventListener('mousedown', function (e) { if (!sWrap.contains(e.target)) popClose(); });
  sWrap.addEventListener('focusout', function (e) { if (!e.relatedTarget || !sWrap.contains(e.relatedTarget)) popClose(); });

  /* ── 근태 (Figma C2 / 근태 카드 설명의 로직) ──
     활성: 출근=출근 전 · 퇴근·익일퇴근·외출=근무중 · 복귀=외출중 · 초기화 항상
     주 버튼: 출근 전→출근, 근무중→퇴근, 외출중→복귀. 기록된 버튼=Recorded. 외출 재기록 시 복귀 비움 */
  var INITIAL = { in: '08:52:00', out: null, next: null, away: null, back: null, last: 'in' };
  var att = store.get('att') || JSON.parse(JSON.stringify(INITIAL));
  var LABEL = { in: '출근', out: '퇴근', next: '익일퇴근', away: '외출', back: '복귀' };
  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function status() {
    if (!att.in) return 'before';
    if (att.out || att.next) return 'off';
    if (att.away && !att.back) return 'away';
    return 'working';
  }
  var STATUS = {
    before: { badge: '출근 전', gnb: '출근 전', cls: 'is-before' },
    working: { badge: '근무중', gnb: '근무 중', cls: '' },
    away: { badge: '외출중', gnb: '외출 중', cls: 'is-away' },
    off: { badge: '퇴근', gnb: '퇴근', cls: 'is-off' }
  };
  function renderAtt() {
    var st = status();
    $$('.att-btn').forEach(function (b) {
      var a = b.getAttribute('data-act');
      if (a === 'reset') return;
      var t = att[a], enabled, primary = false, recorded = false;
      if (a === 'in') { enabled = st === 'before'; primary = enabled; recorded = !!t; }
      else if (a === 'out') { enabled = st === 'working'; primary = enabled; recorded = !!t; }
      else if (a === 'next') { enabled = st === 'working'; recorded = !!t; }
      else if (a === 'away') { enabled = st === 'working'; recorded = !!t && !enabled; }
      else if (a === 'back') { enabled = st === 'away'; primary = enabled; recorded = !!t && !enabled; }
      b.classList.toggle('is-primary', primary && enabled);
      b.classList.toggle('is-recorded', recorded && !enabled);
      b.classList.toggle('is-disabled', !enabled && !recorded);
      b.disabled = !enabled;
      b.querySelector('[data-time]').textContent = t || '--:--:--';
    });
    var s = STATUS[st];
    var badge = $('#attBadge');
    badge.textContent = s.badge; badge.className = 'badge ' + s.cls;
    $('#attTime').textContent = att.last ? att[att.last] : '--:--:--';
    $('#attCaption').textContent = att.last ? LABEL[att.last] + ' 시각' : '출근 기록 없음';
    // GNB 출퇴근 상시 칩
    $('#gnbBadge').className = 'status-badge ' + s.cls;
    $('#gnbBadgeText').textContent = s.gnb;
    $('#gnbInTime').textContent = att.in ? att.in.slice(0, 5) : '--:--';
    var gb = $('#gnbAttBtn'), next = st === 'before' ? 'in' : st === 'working' ? 'out' : st === 'away' ? 'back' : null;
    gb.hidden = !next;
    if (next) { gb.setAttribute('data-act', next); $('#gnbAttBtnText').textContent = LABEL[next]; }
  }
  function record(a) {
    if (a === 'reset') att = { in: null, out: null, next: null, away: null, back: null, last: null };
    else {
      att[a] = now(); att.last = a;
      if (a === 'away') att.back = null; // 외출 재기록 시 복귀 비움
    }
    store.set('att', att);
    renderAtt();
  }

  /* ── 근태 버튼 마이크로 인터랙션 (1안 a-krds 와 같은 흐름) ──
     호버 = 아이콘 의미 동작 1회(끝까지 재생) · 누름 = 누른 자리 물결
     클릭 = 처리 중('OO 중' + 스피너) → 기록 시각 표시 → 아이콘 튀어오름 + 다음 차례 버튼 빛 2회 → 토스트
     초기화 = 확인 대화상자 → 비우고 출근 버튼에 빛 */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var attCard = $('.att-card');
  var ixOff = function (b) { return !b || b.disabled || b.classList.contains('is-loading') || reduce; };
  attCard.addEventListener('pointerover', function (e) {
    var b = e.target.closest('.att-btn'); if (ixOff(b) || b.contains(e.relatedTarget) || b.classList.contains('is-hover')) return;
    b.classList.add('is-hover');
    setTimeout(function () { b.classList.remove('is-hover'); }, 720);
  });
  attCard.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.att-btn'); if (ixOff(b)) return;
    var r = b.getBoundingClientRect(), rp = document.createElement('span');
    rp.className = 'ix-ripple'; rp.setAttribute('aria-hidden', 'true');
    rp.style.setProperty('--rx', (e.clientX - r.left) + 'px'); rp.style.setProperty('--ry', (e.clientY - r.top) + 'px');
    b.appendChild(rp); setTimeout(function () { if (rp.parentNode) rp.parentNode.removeChild(rp); }, 700);
  });
  // 클래스를 붙였다가 애니메이션이 끝나면 뗌
  function flash(el, cls, ms) {
    if (!el || reduce) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  var cueNext = function () { $$('.att-btn.is-primary', attCard).forEach(function (n) { flash(n, 'is-cue', 2250); }); };
  var attBtn = function (a) { return $('.att-btn[data-act="' + a + '"]', attCard); };
  function process(a, src) {
    var b = attBtn(a);
    if (!b || b.classList.contains('is-loading')) return;
    var lb = $('b', b), prev = lb.textContent;
    b.classList.add('is-loading'); b.setAttribute('aria-busy', 'true'); lb.textContent = LABEL[a] + ' 중';
    if (src && src !== b) src.disabled = true;
    setTimeout(function () {
      b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); lb.textContent = prev;
      if (src && src !== b) src.disabled = false;
      record(a);
      flash(b, 'is-done', 650); cueNext();
      toast(LABEL[a] + ' 처리되었습니다. 기록 시각 ' + att[a]);
      if (src && src.focus && !src.disabled && !src.hidden) src.focus();
    }, reduce ? 50 : 550);
  }

  // 초기화 확인 대화상자
  var cf = $('#attConfirm'), cfScrim = $('#confirmScrim'), cfReturn = null;
  function openConfirm(from) { cfReturn = from; cf.hidden = false; cfScrim.hidden = false; $('#acCancel').focus(); }
  function closeConfirm(ok) {
    cf.hidden = true; cfScrim.hidden = true;
    if (ok) { record('reset'); flash(attBtn('in'), 'is-cue', 2250); toast('근태 기록이 초기화되었습니다.'); }
    if (cfReturn) cfReturn.focus();
  }
  $('#acOk').addEventListener('click', function () { closeConfirm(true); });
  $('#acCancel').addEventListener('click', function () { closeConfirm(false); });
  cfScrim.addEventListener('click', function () { closeConfirm(false); });
  cf.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeConfirm(false); }
    if (e.key === 'Tab') { // 포커스 가두기
      var f = $$('button', cf), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  $$('.att-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-act');
      if (a === 'reset') openConfirm(b); else process(a, b);
    });
  });
  $('#gnbAttBtn').addEventListener('click', function () { process(this.getAttribute('data-act'), this); });
  renderAtt();

  /* ── 주제 탭 ── */
  var tabs = $$('.tab');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    $('#fyTools').hidden = tab.id !== 'tab-fin';
    store.set('tab', tab.id);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); selectTab(n); }
    });
  });
  selectTab($('#' + (store.get('tab') || 'tab-fin')) || $('#tab-fin'));

  /* ── 회계연도 ── */
  $('#fySelect').addEventListener('change', function () {
    if (this.value !== '2026') { toast(this.value + ' 회계연도 데이터는 2안 Figma 에 없어 2026 값을 유지합니다.'); this.value = '2026'; }
  });

  /* ── 도넛 ↔ 비목 표 연동 ── */
  var donut = $('#donut'), dnValue = $('#dnValue'), dnCaption = $('#dnCaption');
  $$('.budget-table tbody tr').forEach(function (tr) {
    var seg = tr.getAttribute('data-seg');
    function on() {
      donut.classList.add('is-focus');
      $$('.dn-seg', donut).forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-seg') === seg); });
      dnValue.textContent = tr.cells[2].textContent;
      dnCaption.textContent = tr.querySelector('th').textContent.trim() + ' 집행률';
    }
    function off() { donut.classList.remove('is-focus'); dnValue.textContent = '62.9%'; dnCaption.textContent = '전체 집행률'; }
    tr.addEventListener('mouseenter', on); tr.addEventListener('focus', on);
    tr.addEventListener('mouseleave', off); tr.addEventListener('blur', off);
  });

  /* ── 월별 막대 툴팁 (전년 대비는 Figma 막대 높이 비율) ── */
  var bars = $('#bars'), tip = $('#barTip');
  $$('.bar-group', bars).forEach(function (g) {
    g.addEventListener('mouseenter', function () {
      var a = parseFloat(g.getAttribute('data-a')), b = parseFloat(g.getAttribute('data-b'));
      var html = '<b>' + g.getAttribute('data-m') + '</b>';
      if (isNaN(b)) html += ' · 2026 집계 전';
      else {
        var r = (b / a - 1) * 100;
        html += ' · 전년 대비 ' + (r >= 0 ? '+' : '') + r.toFixed(1) + '%' + (g.getAttribute('data-pending') ? ' (집계 중)' : '');
      }
      tip.innerHTML = html; tip.hidden = false;
      tip.style.left = (g.offsetLeft + g.offsetWidth / 2) + 'px';
      bars.classList.add('is-hover'); g.classList.add('is-on');
    });
    g.addEventListener('mouseleave', function () { tip.hidden = true; bars.classList.remove('is-hover'); g.classList.remove('is-on'); });
  });

  /* ── 위젯 관리 (2안 · 위젯 개인화) ── */
  var panel = $('#widgetPanel'), scrim = $('#scrim'), widgetBtn = $('#widgetBtn');
  var hiddenWidgets = store.get('hidden') || [];
  function applyWidgets() {
    $$('[data-widget]').forEach(function (w) { w.hidden = hiddenWidgets.indexOf(w.getAttribute('data-widget')) >= 0; });
  }
  function syncChecks() { $$('#wpList input').forEach(function (c) { c.checked = hiddenWidgets.indexOf(c.value) < 0; }); }
  function openPanel() { syncChecks(); panel.hidden = false; scrim.hidden = false; $('#wpList input').focus(); }
  function closePanel(apply) {
    if (apply) {
      hiddenWidgets = $$('#wpList input').filter(function (c) { return !c.checked; }).map(function (c) { return c.value; });
      store.set('hidden', hiddenWidgets); applyWidgets();
      toast('위젯 구성을 적용했습니다.');
    }
    panel.hidden = true; scrim.hidden = true; widgetBtn.focus();
  }
  widgetBtn.addEventListener('click', openPanel);
  $('#wpClose').addEventListener('click', function () { closePanel(false); });
  $('#wpCancel').addEventListener('click', function () { closePanel(false); });
  $('#wpApply').addEventListener('click', function () { closePanel(true); });
  $('#wpReset').addEventListener('click', function () { $$('#wpList input').forEach(function (c) { c.checked = true; }); });
  scrim.addEventListener('click', function () { closePanel(false); });
  panel.addEventListener('keydown', function (e) { // 포커스 가두기
    if (e.key !== 'Tab') return;
    var f = $$('button, input', panel), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  applyWidgets();

  /* ── 위젯 갱신 (screens.json home-3) — 스켈레톤 → 값 갱신, 바뀐 숫자만 1회 강조 ──
     두 번 누르기 또는 위젯에 포커스 후 R. 시연용으로 두 묶음 값을 번갈아 보여 준다 (합계 59건 유지 · 3안과 같은 값) */
  var stageW = $('#stageWidget');
  var STAGE_SETS = [[12, 17, 20, 10], [11, 18, 20, 10]], stageIdx = 0;
  function refreshStage() {
    if (stageW.classList.contains('is-refreshing')) return;
    stageW.classList.add('is-refreshing'); stageW.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      stageIdx = (stageIdx + 1) % STAGE_SETS.length;
      var vals = STAGE_SETS[stageIdx], total = vals.reduce(function (x, y) { return x + y; }, 0), changed = 0;
      $$('.stage', stageW).forEach(function (st, i) {
        var b = $('.stage-value b', st), sh = $('.stage-share', st), rate = Math.round(vals[i] / total * 100) + '%';
        if (b.textContent !== String(vals[i])) { b.textContent = vals[i]; flash(b, 'stage-changed', 1200); changed++; }
        if (sh.textContent !== rate) { sh.textContent = rate; flash(sh, 'stage-changed', 1200); }
      });
      $('#stageTotal').textContent = total;
      stageW.classList.remove('is-refreshing'); stageW.removeAttribute('aria-busy');
      toast('지출진행 대기현황을 갱신했습니다. ' + (changed ? '바뀐 단계 ' + changed + '곳' : '바뀐 값 없음'));
    }, 700);
  }
  stageW.addEventListener('dblclick', function (e) { if (!e.target.closest('a, button')) refreshStage(); });
  stageW.addEventListener('keydown', function (e) { if (e.target === stageW && (e.key === 'r' || e.key === 'R')) { e.preventDefault(); refreshStage(); } });
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('is-ready'); }); });
})();
