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

  /* ── ALL#_i (Alt+I) — 3안(c-global-erp)과 같은 오른쪽 패널 ──
     버튼 · Alt+I 로 열고 닫음(토글) · 열면 입력칸에 초점 · Esc · 닫기 버튼 → 닫고 여는 버튼으로 초점
     비모달: 딤 없음 · 바깥 클릭으로 닫지 않음 (3안과 같음) */
  var aiBtn = $('#aiBtn'), alli = $('#alli');
  function fillAlli() {
    var txt = function (s) { var el = $(s); return el ? el.textContent.trim() : ''; };
    var refs = [];
    if ($('[data-widget="kpi-approval"]')) refs = ['홈 대시보드', '결재대기 ' + txt('[data-widget="kpi-approval"] .kpi-num') + '건', '지출진행 대기 ' + txt('[data-widget="kpi-expense"] .kpi-num') + '건', '근태 · ' + txt('#attBadge')];
    else refs = [txt('.page-title'), '조회 ' + txt('.grid-total b') + '명', '선택 ' + $$('tr.is-selected').length + '명'];
    var box = $('#alliRefs'); box.textContent = '';
    refs.filter(Boolean).forEach(function (r) {
      var c = document.createElement('span'); c.className = 'ref-chip';
      c.innerHTML = '<i class="icon i-check" aria-hidden="true"></i>'; c.appendChild(document.createTextNode(r));
      box.appendChild(c);
    });
  }
  function openAlli() {
    fillAlli();
    alli.hidden = false; aiBtn.setAttribute('aria-expanded', 'true');
    setTimeout(function () { $('#alliText').focus(); }, 0);
  }
  function closeAlli(back) {
    if (alli.hidden) return;
    alli.hidden = true; aiBtn.setAttribute('aria-expanded', 'false');
    if (back !== false) aiBtn.focus();
  }
  function toggleAlli() { if (alli.hidden) openAlli(); else closeAlli(); }
  aiBtn.addEventListener('click', toggleAlli);
  $('[data-alli-close]', alli).addEventListener('click', function () { closeAlli(); });
  alli.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAlli(); } });
  document.addEventListener('keydown', function (e) {
    if (e.altKey && (e.key === 'i' || e.key === 'I' || e.code === 'KeyI')) { e.preventDefault(); toggleAlli(); }
  });
  $('#alliForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('#alliText'), q = t.value.trim(); if (!q) return;
    var log = $('#alliLog'), me = document.createElement('p');
    me.className = 'bubble me'; me.textContent = q; log.appendChild(me);
    t.value = '';
    setTimeout(function () { log.insertAdjacentHTML('beforeend', '<p class="bubble ai">프로토타입이라 답변은 만들지 않습니다. 실제 ALL#_i 는 위 참조 데이터를 바탕으로 답합니다.</p>'); }, 500);
  });

  /* ── 세션 타이머 ── */
  var sessionLeft = 59 * 60 + 40, sessionEl = $('#sessionTime');
  function paintSession() {
    var m = Math.floor(sessionLeft / 60), s = sessionLeft % 60;
    sessionEl.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  setInterval(function () { if (sessionLeft > 0) sessionLeft--; paintSession(); }, 1000);
  // 연장 — 60:00 으로 되돌리고 토스트(aria-live)로 알림 (WCAG 2.2.1 · 4.1.3)
  $('#sessionExtend').addEventListener('click', function () { sessionLeft = 60 * 60; paintSession(); toast('세션 시간이 연장되었습니다 (남은 시간 60:00)'); });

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

  /* ── 사업장 선택 (Figma 02 Components › 2안 · 사업장 선택 4465:1251) ──
     버튼 누름 → 바로 아래 목록(listbox) 열림 · 항목 누름 → 사업장 바뀌고 닫힘
     키보드: 버튼에서 Enter · Space · ↓ 로 열기(현재 사업장에 초점) · ↑↓ Home End 이동 · Enter Space 선택 · Esc 닫기(버튼으로 초점) · Tab 닫기
     바깥 누름 → 닫힘. 이 프로토타입은 사업장별 데이터가 없어 이름만 바꾼다 (이 브라우저에 저장) */
  var wpBtn = $('#wpBtn'), wpMenu = $('#wpMenu'), wpName = $('.workplace-name', wpBtn), wpOpts = $$('.wp-option', wpMenu);
  function wpSelected() { return wpOpts.filter(function (o) { return o.getAttribute('aria-selected') === 'true'; })[0] || wpOpts[0]; }
  function wpMark(opt) {
    wpOpts.forEach(function (o) { o.setAttribute('aria-selected', String(o === opt)); });
    wpName.textContent = $('.wp-option-name', opt).textContent;
  }
  function wpOpen() {
    if (!wpMenu.hidden) return;
    wpMenu.hidden = false; wpBtn.setAttribute('aria-expanded', 'true');
    wpSelected().focus();
  }
  function wpClose(back) {
    if (wpMenu.hidden) return;
    wpMenu.hidden = true; wpBtn.setAttribute('aria-expanded', 'false');
    if (back !== false) wpBtn.focus();
  }
  function wpChoose(opt) {
    var changed = opt !== wpSelected();
    wpMark(opt); store.set('workplace', opt.id); wpClose();
    if (changed) toast('사업장을 ‘' + wpName.textContent + '’(으)로 바꿨습니다. 이 프로토타입은 사업장별 화면 데이터가 없어 이름만 바뀝니다.');
  }
  wpBtn.addEventListener('click', function () { if (wpMenu.hidden) wpOpen(); else wpClose(); });
  wpBtn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); wpOpen(); }
  });
  wpOpts.forEach(function (o) { o.addEventListener('click', function () { wpChoose(o); }); });
  wpMenu.addEventListener('keydown', function (e) {
    var i = wpOpts.indexOf(document.activeElement), n = wpOpts.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); wpOpts[(i + 1) % n].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); wpOpts[(i - 1 + n) % n].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); wpOpts[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); wpOpts[n - 1].focus(); }
    else if ((e.key === 'Enter' || e.key === ' ') && i > -1) { e.preventDefault(); wpChoose(wpOpts[i]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); wpClose(); }
    else if (e.key === 'Tab') { wpClose(false); }
  });
  document.addEventListener('mousedown', function (e) { if (!wpMenu.hidden && !wpMenu.contains(e.target) && !wpBtn.contains(e.target)) wpClose(false); });
  (function () { var saved = store.get('workplace'), o = saved && document.getElementById(saved); if (o && wpOpts.indexOf(o) > -1) wpMark(o); })();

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
    if (it.nav) { // 2안 화면 = 홈 · 인사현황. 지금 화면이면 그대로, 아니면 그 화면으로 이동
      if (document.body.getAttribute('data-page') === it.nav) { search.value = ''; pClear.hidden = true; return; }
      location.href = it.nav + '.html'; return;
    }
    toast('‘' + it.t + '’ 화면은 이 프로토타입에 없습니다.');
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); search.focus(); search.select(); popOpen(); }
    if (e.key === 'Escape') { var wp = $('#widgetPanel'); if (wp && !wp.hidden) $('#wpClose').click(); else if (document.activeElement === search) search.blur(); }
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
     버튼 5개 (Figma 2안 근태 카드 4312:3857 · 윗줄 3 + 아랫줄 2): 출근 · 퇴근 · 익일퇴근 · 외출 · 복귀
     익일퇴근: 근무중에만 누를 수 있음(주 버튼 아님) · 누르면 퇴근과 같은 '퇴근' 상태
     활성: 출근=출근 전 · 퇴근·외출=근무중 · 복귀=외출중
     주 버튼: 출근 전→출근, 근무중→퇴근, 외출중→복귀. 기록된 버튼=Recorded. 외출 재기록 시 복귀 비움 */
  var INITIAL = { in: '08:52:00', out: null, next: null, away: null, back: null, last: 'in' };
  // 근태 기록은 저장하지 않는다 — 새로고침하면 처음 상태(근무중 · 출근 08:52:00)로 돌아간다
  var att = JSON.parse(JSON.stringify(INITIAL));
  try { localStorage.removeItem('b-erp:att'); } catch (e) { /* 예전 저장값 정리 · 막혀도 동작 */ }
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
      var t = att[a], enabled, primary = false, recorded = false;
      if (a === 'in') { enabled = st === 'before'; primary = enabled; recorded = !!t; }
      else if (a === 'out') { enabled = st === 'working'; primary = enabled; recorded = !!t; }
      else if (a === 'next') { enabled = st === 'working'; recorded = !!t; } // Figma: 근무중=Enabled · 익일퇴근=Recorded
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
    if (badge) { // 근태 카드는 홈에만 있다 (다른 화면은 GNB 칩만)
      badge.textContent = s.badge; badge.className = 'badge ' + s.cls;
      $('#attTime').textContent = att.last ? att[att.last] : '--:--:--';
      $('#attCaption').textContent = att.last ? LABEL[att.last] + ' 시각' : '출근 기록 없음';
    }
    // GNB 출퇴근 상시 칩
    $('#gnbBadge').className = 'status-badge ' + s.cls;
    $('#gnbBadgeText').textContent = s.gnb;
    $('#gnbInTime').textContent = att.in ? att.in.slice(0, 5) : '--:--';
    var gb = $('#gnbAttBtn'), next = st === 'before' ? 'in' : st === 'working' ? 'out' : st === 'away' ? 'back' : null;
    gb.hidden = !next;
    if (next) { gb.setAttribute('data-act', next); $('#gnbAttBtnText').textContent = LABEL[next]; }
  }
  function record(a) {
    att[a] = now(); att.last = a;
    if (a === 'away') att.back = null; // 외출 재기록 시 복귀 비움
    renderAtt();
  }

  /* ── 근태 버튼 마이크로 인터랙션 (1안 a-krds 와 같은 흐름) ──
     호버 = 아이콘 의미 동작 1회(끝까지 재생) · 누름 = 누른 자리 물결
     클릭 = 처리 중('OO 중' + 스피너) → 기록 시각 표시 → 아이콘 튀어오름 + 다음 차례 버튼 빛 2회 → 토스트 */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var attCard = $('.att-card') || document.createElement('div'); // 홈 밖에서는 빈 요소 (GNB 칩만 동작)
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
    if (!b) { record(a); toast(LABEL[a] + ' 처리되었습니다. 기록 시각 ' + att[a]); return; } // 홈 밖: 근태 카드 없이 GNB 칩만 갱신
    if (b.classList.contains('is-loading')) return;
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

  $$('.att-btn').forEach(function (b) {
    b.addEventListener('click', function () { process(b.getAttribute('data-act'), b); });
  });
  $('#gnbAttBtn').addEventListener('click', function () { process(this.getAttribute('data-act'), this); });
  renderAtt();

  if (document.body.getAttribute('data-page') === 'home') (function () { // ── 홈 전용 (주제 탭 · 회계연도 · 도넛 · 막대 · 위젯) ──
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
  })();
  /* ── 화면 설정 (1안 방식 · 3안과 같은 동작) — GNB 버튼 아래 드롭다운, 모달·dim 없음.
     테마는 이 HTML 에 Trust Blue 만 들어 있어 고르면 안내만 한다. 화면 모드(밝게 · 어둡게 · 시스템 설정)와 글자 크기는 바로 적용한다 ── */
  var PREF_DEFAULT = { theme: 'trust-blue', mode: 'light', scale: '100' };
  var setPanel = $('#settings'), setBtn = $('#settingsBtn');
  function prefs() { var p = store.get('prefs') || {}; return { theme: p.theme || PREF_DEFAULT.theme, mode: p.mode || PREF_DEFAULT.mode, scale: p.scale || PREF_DEFAULT.scale }; }
  function applyPrefs() {
    var root = document.documentElement, p = prefs();
    var dark = p.mode === 'dark' || (p.mode === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-dhx-theme', 'trust-blue'); // 이 프로토타입에 들어 있는 테마
    root.dataset.mode = dark ? 'dark' : 'light';
    root.dataset.scale = p.scale;
  }
  function syncSettings() {
    var p = prefs();
    ['theme', 'mode', 'scale'].forEach(function (n) { $$('#settings input[name="' + n + '"]').forEach(function (i) { i.checked = i.value === p[n]; }); });
  }
  function placeSettings() {
    var z = (+prefs().scale || 100) / 100, r = setBtn.getBoundingClientRect(), w = setPanel.offsetWidth;
    var left = Math.min(r.right / z + 46 - w, window.innerWidth / z - 16 - w);
    setPanel.style.top = Math.round(r.bottom / z + 8) + 'px';
    setPanel.style.left = Math.round(Math.max(16, left)) + 'px';
  }
  function openSettings() {
    syncSettings(); setPanel.hidden = false; placeSettings();
    setBtn.setAttribute('aria-expanded', 'true');
    var c = $('#settings input:checked'); if (c) c.focus();
  }
  function closeSettings(back) {
    if (setPanel.hidden) return;
    setPanel.hidden = true; setBtn.setAttribute('aria-expanded', 'false');
    if (back !== false) setBtn.focus();
  }
  setBtn.addEventListener('click', function () { if (setPanel.hidden) openSettings(); else closeSettings(); });
  $$('[data-settings]', setPanel).forEach(function (b) {
    b.addEventListener('click', function () {
      var act = b.getAttribute('data-settings');
      if (act === 'close') { closeSettings(); return; }
      if (act === 'reset') { store.set('prefs', PREF_DEFAULT); syncSettings(); applyPrefs(); return; }
      var v = function (n) { var i = $('#settings input[name="' + n + '"]:checked'); return i ? i.value : PREF_DEFAULT[n]; };
      var p = { theme: v('theme'), mode: v('mode'), scale: v('scale') };
      store.set('prefs', { theme: 'trust-blue', mode: p.mode, scale: p.scale });
      applyPrefs(); closeSettings();
      if (p.theme !== 'trust-blue') toast('이 프로토타입에는 Trust Blue 테마만 들어 있어 그대로 표시합니다. 화면 모드와 글자 크기는 적용했습니다.');
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !setPanel.hidden) { e.stopPropagation(); closeSettings(); } });
  document.addEventListener('mousedown', function (e) { if (!setPanel.hidden && !setPanel.contains(e.target) && !setBtn.contains(e.target)) closeSettings(false); });
  window.addEventListener('resize', function () { if (!setPanel.hidden) placeSettings(); });
  // 시스템 설정 모드 — OS 다크 모드가 바뀌면 바로 따라간다
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)'), onMq = function () { if (prefs().mode === 'system') applyPrefs(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }
  applyPrefs();

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('is-ready'); }); });
})();
