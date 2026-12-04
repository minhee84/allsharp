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

  /* ── 즐겨찾기 — 한 곳에서 관리 (MDI 탭 별 · 메뉴 드로어 · 즐겨찾기 전체 보기가 같은 값 · 1안과 같음) ──
     키 = "모듈›그룹›메뉴". 처음 값 = 1안과 같은 3개 (인사기록카드 · 직급별인원현황 · 근무기준설정 — 2안 MDI 근무기준설정 ★ 와도 맞음) */
  var favs = store.get('favKeys') || { '인사관리›인사정보관리›인사기록카드': true, '인사관리›인사현황/통계관리›직급별인원현황': true, '복무관리›복무관리›근무기준설정': true };
  var favListeners = [];
  var isFav = function (key) { return !!favs[key]; };
  function setFav(key, on) { favs[key] = on; store.set('favKeys', favs); favListeners.forEach(function (fn) { fn(); }); }
  window.BFav = { isFav: isFav, set: setFav, listen: function (fn) { favListeners.push(fn); } };

  /* ── 열린 화면 탭 (MDI) — 3안과 같은 탭 2개: 인사현황(재직기준일) · 근무기준설정 (2026-12-02)
     별 = 즐겨찾기 토글 (★ 등록됨 · ☆ 미등록, 값은 위 favs 한 곳) · 파란 점 = 저장 안 됨 (1안처럼 근무기준설정은 처음부터 저장 안 됨)
     저장 안 됨 값은 화면끼리 같이 쓴다 (이 브라우저에 저장) — 근무기준설정 저장 시 work-standard.js 가 BTabs.setDirty 로 지운다 */
  var dirtyTabs = store.get('dirtyTabs') || { 'work-standard': true };
  /* 탭 'Active · 수정됨' 표시(저장 안 됨 점) = 사용 보류 (2026-12-03 · 개발 구현 검토 중 · 시연할 때만 숨김 · 폐기 아님)
     케이스는 디자인 시스템에 남긴다 (hr-status.css .mdi-dirty · ds/components.json mdiTab.hold) — 다시 켤 때 true 로만 바꾼다
     끄는 것은 탭의 표시뿐이다. 저장 안 한 변경이 있을 때 이동 확인 창은 그대로 동작한다 */
  var TAB_DIRTY_MARK = false;
  function paintTabs() {
    $$('.mdi-tab[data-tab]').forEach(function (t) {
      var d = TAB_DIRTY_MARK && !!dirtyTabs[t.getAttribute('data-tab')], dot = $('.mdi-dirty', t), sr = $('.mdi-dirty-sr', t);
      t.classList.toggle('is-dirty', d);
      if (dot) dot.hidden = !d;
      if (sr) sr.textContent = d ? ' (저장 안 됨)' : '';
    });
    $$('.mdi-fav').forEach(function (b) {
      var on = isFav(b.getAttribute('data-fav-key')), label = b.getAttribute('data-label');
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', label + (on ? ' 즐겨찾기 해제' : ' 즐겨찾기 등록'));
      $('.icon', b).className = 'icon ' + (on ? 'i-star-fill' : 'i-star');
    });
  }
  $$('.mdi-fav').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      setFav(b.getAttribute('data-fav-key'), on);
      toast('‘' + b.getAttribute('data-label') + '’ 을(를) 즐겨찾기' + (on ? '에 등록했습니다.' : '에서 해제했습니다.'));
    });
  });
  favListeners.push(paintTabs);
  window.BTabs = {
    isDirty: function (id) { return !!dirtyTabs[id]; },
    setDirty: function (id, on) { if (on) dirtyTabs[id] = true; else delete dirtyTabs[id]; store.set('dirtyTabs', dirtyTabs); paintTabs(); }
  };
  paintTabs();
  // 탭 선택 인터랙션은 탭을 눌러 들어왔을 때만 재생한다 (2026-12-03) — 메뉴로 열거나 새로고침하면 재생하지 않음
  //  - 탭 이름을 누르면 그 탭 id 를 sessionStorage 에 적어 두고, 다음 화면이 열릴 때 같은 탭이면 .is-entering 을 붙인다 (CSS 가 이 클래스에서만 모션 재생)
  //  - 다른 링크로 이동하면 표시를 지운다 (탭을 눌렀다가 '계속 편집'으로 남은 뒤 메뉴로 이동하는 경우)
  (function () {
    var KEY = 'allsharp.tabEnter';
    var curLabel = document.querySelector('.mdi-label[aria-current="page"]'), curTab = curLabel && curLabel.closest('.mdi-tab');
    try {
      if (curTab && sessionStorage.getItem(KEY) === curTab.getAttribute('data-tab')) curTab.classList.add('is-entering');
      sessionStorage.removeItem(KEY);
    } catch (e) { /* 저장소를 못 쓰면 모션 없이 그대로 */ }
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : e.target.parentElement; if (!t) return;
      var label = t.closest('.mdi-label');
      try {
        if (label) sessionStorage.setItem(KEY, label.closest('.mdi-tab').getAttribute('data-tab'));
        else if (t.closest('a[href], [data-nav]')) sessionStorage.removeItem(KEY);
      } catch (err) { /* 무시 */ }
    }, true);
  })();

  /* ── 타이틀 영역 고정 그림자 (2026-12-02) — 본문을 내려 타이틀이 위에 붙은 동안만 아래 그림자 (.page-head.is-stuck · hr-status.css) ──
     고정은 본문이 8px 이상 내려가면 시작된다 (page-head 위 여백 12 · sticky top -20) */
  var pageHead = $('.page-head'), mainEl = $('#main');
  if (pageHead && mainEl) {
    var paintStuck = function () { pageHead.classList.toggle('is-stuck', mainEl.scrollTop > 8); };
    mainEl.addEventListener('scroll', paintStuck, { passive: true });
    paintStuck();
  }

  /* ── 메뉴 드로어 · 즐겨찾기 전체 보기 — 1안(a-krds proto.js)과 같은 구성 · 동작 (1안 Figma 384:15931 최종 ①②③) ──
     LNB 인사관리 · 복무관리 → 드로어 400(LNB 오른쪽) · [전체 보기] → 오른쪽에 즐겨찾기 패널 400(보기 전용) · 나머지 본문 딤
     Esc(위 층부터 하나씩) · [닫기] · 딤 클릭으로 닫힘 → 연 버튼으로 초점. 메뉴 데이터는 1안과 같은 사용자 제공 AS-IS 메뉴(2026-11-27) */
  var MENU = [
    { id: 'hr', title: '인사관리', groups: [
      { name: '인사기준정보관리', items: ['정원 관리', '정원/현원 관리', '정원/현원 현황', '정원/현원 현황 (팀)', '조직도(팀원)정보', '인사(사용자) 환경설정', '조직도', '정원/현원 관리(직급별)', '정원/현원 현황(직급별)'] },
      { name: '인사정보관리', items: ['인사정보등록', '인사기록카드', '인사정보변경승인', '직원보증관리', '일정관리', '인수인계정보', '퇴직자(보존)인사정보관리', '근로계약등록(제주)', '근로계약확인(제주)', '연봉통보서등록', '승진포인트 관리', '외부강사관리', '근로계약서 설정', '근로계약서', '근로계약서(개인)', '업무분장등록', '인사정보등록(계약직)', '인사정보 엑셀 업로드'] },
      { name: '제증명서발급관리', items: ['증명서발급신청', '증명서발급대장', '제증명서발급관리(구)', '증명서발급대장(구)', 'API 증명서 발급', '기타인명록', '참여자 인명록', '증명서발급신청(소속부서)'] },
      { name: '인사발령관리', items: ['인사발령', '인사발령공고', '인사발령이력', '인사발령현황'] },
      { name: '인사현황/통계관리', items: ['인사정보현황', '학력/경력현황', '가족현황', '책정임금현황', '호봉승급예정현황', '상벌현황', '사원휴직현황', '근속년수현황', '사원입사및퇴사현황', '병역현황', '비정규직현황', '외국어현황', '직급별인원현황', '직렬별인원현황', '자격증현황', '겸직사항현황', '보훈현황', '장애현황', '연구창작현황', '외부겸직현황', '고시현황', '부서별인사현황(전문건설용)', { label: '인사현황(재직기준일)', nav: 'hr-status' }, '노조가입현황', '개인 비상연락망'] },
      { name: '교육사항관리', items: ['상벌사항관리', '교육과정등록', '교육사항관리', '교육목표시간관리(구)', '교육목표대비현황', '교육실적현황'] },
      { name: '교육사항관리(신규)', items: ['교육신청', '교육과정관리', '교육사항관리(신규)', '교육목표시간관리(신)', '교육목표대비현황', '교육사항현황', '개인별교육목표대비현황', '개인별교육사항현황', '교육신청(제주)', '교육목표시간관리(제주)', '교육결과보고', '교육결재관리'] },
      { name: '지원근무', items: ['지원근무 편성', '지원근무 배정'] },
      { name: '교육사항관리(양주)', items: ['교육신청관리', '교육과정관리(양주)', '교육목표시간관리(양주)', '교육사항관리', '세부교육내역', '개인별교육사항현황', '관리자교육사항현황'] }
    ] },
    { id: 'work', title: '복무관리', groups: [
      { name: '복무관리', items: [{ label: '근무기준설정', nav: 'work-standard' }, '교대근무관리', '초과근무정산', '근무유형관리', '근무조 스케줄관리', '사원별 스케줄관리', '사원별 근무관리', '미마감 근무관리', '날짜별 근무관리', '근태결과 관리', '출퇴근현황', '근태현황', '연차관리', '연차정산', '연차현황', '휴가정보관리', '초과근무정산(신)', '복무팝업관리', '항공마일리지 관리 대장', '복지포인트관리', '복지포인트신청확인', '휴일관리', '근무스케줄관리(엑셀)', '근태현황(인천시체육회)', '기타업체지문자료관리(엑셀)', '초과근무총량데이터 점검', '완전선택적 시간근로제 정산', '초과 월(금액) 한도 관리', '사회공헌활동등록', '사회공헌활동승인', '연차차감관리', '연차촉진관리', '사용연차관리', '연차촉진대상자관리', '연차촉진대상자관리(1년미만)'] },
      { name: '복무현황', items: ['복무현황', '근무구분현황', '출장신청현황', '초과근무신청현황', '휴가신청현황', '근무유형현황', '연차촉진제현황', '외부강의신청현황', '지각/조퇴현황', '유연근무신청현황', '출장복명현황', '초과근무현황', '출퇴근연계현황', '초과근무정산현황', '출장신청현황B', '초과근무신청현황B', '휴가신청현황B', '외부강의신청현황B', '초과근무정산현황(신)', '근태소명신청현황', '초과근무결과보고현황', '탄력근무신청현황', '연간업무일정현황', '월간업무일정현황', '복무현황(신)', '근무현황(신)', '복무신청현황', '근태현황C'] },
      { name: '개인복무관리', items: ['연봉통보서(개인)', '근무현황', '휴가신청', '출장신청', '출장결과보고서(신)', '탄력근무신청', '초과근무신청', '근무변경(대직)신청', '급여명세서', '당직신청(대체휴무)', '근태소명신청', '연차사용계획서출력', '인사정보변경신청', '유연근무신청', '개인인사기록카드', '외부강의신청', '출장결과보고서(구)', '개인급여지급현황', '출장여비등록(공주)', '개인별출퇴근연계현황', '초과근무신청(신)', '초과근무결과보고서', '복지포인트신청', '개인연차촉진재관리', '개인초과근무정산현황', '휴가발생/사용현황', '개인별 휴가발생/사용현황', '개인초과근무정산현황(신)', '연간세부업무등록', '연간업무일정관리', '월간업무일정관리', '출장신청(신)', '출장복명서(신)', '근태확인(마감)', '출장신청이력', '출장결과보고서이력', '초과근무신청서(신)_소망', '출장결과보고서(관리자)', '출장신청(관리자)', '식수관리', '개인별 근태결과 관리', '사회공헌활동등록', '사회공헌활동승인', '연차사용계획서출력(소망)'] }
    ] }
  ];
  MENU.forEach(function (m) { m.groups.forEach(function (g) { g.items = g.items.map(function (it) { it = typeof it === 'string' ? { label: it } : it; it.key = m.title + '›' + g.name + '›' + it.label; return it; }); }); });
  var PAGES = { home: true, 'hr-status': true, 'work-standard': true }; // 2안에 있는 화면 (근무기준설정 2026-12-02 추가 · 1안 구성)
  var screen = document.body.getAttribute('data-page');
  var hEsc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var hIco = function (n) { return '<i class="icon i-' + n + '" aria-hidden="true"></i>'; };
  var favCount = function () { return Object.keys(favs).filter(function (k) { return favs[k] && MENU.some(function (m) { return k.indexOf(m.title + '›') === 0; }); }).length; };
  // 새 창 표시 — 드로어 새 창 토글이 켜졌을 때만 보임 (proto.css html[data-newwin-on])
  var NW_MARK = '<span class="nw-sr sr-only">(새 창)</span><i class="icon i-external-link nw-mark" aria-hidden="true"></i>';
  function menuLink(it, cls, inner) {
    if (it.nav && PAGES[it.nav]) return '<a class="' + cls + '" href="' + it.nav + '.html"' + (it.nav === screen ? ' aria-current="page"' : '') + '>' + inner + '</a>';
    return '<button type="button" class="' + cls + '" data-menu-todo="' + hEsc(it.label) + '">' + inner + '</button>';
  }
  var mdDim = $('#mdrawerDim'), favPanel = $('#favPanel'), openDrawer = null, drawerTrigger = null, favTrigger = null;
  var drawerOpenGroups = { '인사정보관리': true, '복무관리': true }; // 1안 Figma ①: 인사정보관리 펼침 · 복무관리는 근무기준설정이 있는 그룹을 펼침
  function moduleOf(el) { var id = el.getAttribute('data-module'); return MENU.filter(function (m) { return m.id === id; })[0]; }
  function renderDrawer(dr) {
    var m = moduleOf(dr), q = ($('[data-menu-search]', dr).value || '').trim();
    var total = m.groups.reduce(function (s, g) { return s + g.items.length; }, 0);
    $('[data-menu-summary]', dr).textContent = m.groups.length + '개 그룹 · ' + total + '개 메뉴';
    var h = '';
    m.groups.forEach(function (g, gi) {
      var items = q ? g.items.filter(function (it) { return it.label.indexOf(q) >= 0; }) : g.items;
      if (q && !items.length) return;
      var open = !!q || !!drawerOpenGroups[g.name], gid = dr.id + '-g' + gi;
      h += '<button type="button" class="mdrawer-group" aria-expanded="' + open + '" aria-controls="' + gid + '" data-group="' + hEsc(g.name) + '">' +
        hIco('chevron-right') + '<span>' + hEsc(g.name) + '</span><span class="count-chip" data-ds="countChip">' + g.items.length + '</span></button>';
      // 닫힌 그룹도 항목을 그려 두고 접는다 — 접기 · 펼치기 전환이 보이게. 닫힌 쪽은 inert 로 포커스 제외
      h += '<div class="mdrawer-fold' + (open ? ' is-open' : '') + '"' + (open ? '' : ' inert') + '><div class="mdrawer-items" id="' + gid + '">' + items.map(function (it) {
        return menuLink(it, 'mdrawer-link', '<span>' + hEsc(it.label) + '</span>' + (isFav(it.key) ? '<i class="icon i-star-fill" role="img" aria-label="즐겨찾기 등록됨"></i>' : '') + NW_MARK);
      }).join('') + '</div></div>';
    });
    $('[data-menu-tree]', dr).innerHTML = h;
  }
  // 즐겨찾기 전체 보기: 등록된 즐겨찾기 목록만 보여 준다 (등록 · 해제는 MDI 탭 별에서)
  var favClosed = {};
  function renderFavPanel() {
    var q = ($('[data-fav-search]', favPanel).value || '').trim(), h = '';
    MENU.forEach(function (m, mi) {
      var groups = m.groups.map(function (g) {
        return { g: g, items: g.items.filter(function (it) { return isFav(it.key) && (!q || it.label.indexOf(q) >= 0); }) };
      }).filter(function (x) { return x.items.length; });
      if (!groups.length) return;
      var mk = 'm' + mi, mOpen = !favClosed[mk];
      // 접기: 드로어 메뉴(.mdrawer-fold)와 같은 높이·투명도 전환 — 다시 그리지 않고 클래스만 바꾼다
      h += '<div class="fav-module"><button type="button" class="fav-row" aria-expanded="' + mOpen + '" aria-controls="favf-' + mk + '" data-fold="' + mk + '">' + hIco('chevron-right') + '<span>' + hEsc(m.title) + '</span></button>' + favFold(mOpen) + '<div class="fav-fold-body" id="favf-' + mk + '">';
      groups.forEach(function (x, gi) {
        var gk = mk + 'g' + gi, gOpen = !favClosed[gk];
        h += '<div class="fav-group"><button type="button" class="fav-row" aria-expanded="' + gOpen + '" aria-controls="favf-' + gk + '" data-fold="' + gk + '">' + hIco('chevron-right') + '<span>' + hEsc(x.g.name) + '</span></button>';
        h += favFold(gOpen) + '<div class="fav-items" id="favf-' + gk + '">' + x.items.map(function (it) {
          return '<div class="fav-item">' + (it.nav && PAGES[it.nav] ? '<a href="' + it.nav + '.html"' + (it.nav === screen ? ' aria-current="page"' : '') + '>' + hEsc(it.label) + '</a>' : '<span>' + hEsc(it.label) + '</span>') + '</div>';
        }).join('') + '</div></div>';
        h += '</div>';
      });
      h += '</div></div></div>';
    });
    $('[data-fav-tree]', favPanel).innerHTML = h;
  }
  function favFold(open) { return '<div class="mdrawer-fold fav-fold' + (open ? ' is-open' : '') + '"' + (open ? '' : ' inert') + '>'; }
  function renderFavCounts() { $$('[data-fav-count]').forEach(function (c) { c.textContent = favCount(); }); }
  // 위치는 CSS 가 LNB 폭(펼침 240 · 접힘 72)을 따라 정한다. 딤은 즐겨찾기 패널이 열리면 한 칸 더 오른쪽부터
  function placeDim() { mdDim.classList.toggle('is-wide', !favPanel.hidden); }
  function closeFavPanel(back) {
    if (favPanel.hidden) return;
    favPanel.hidden = true; placeDim();
    if (favTrigger) favTrigger.setAttribute('aria-expanded', 'false');
    if (openDrawer) renderDrawer(openDrawer);
    if (back !== false && favTrigger && document.contains(favTrigger)) favTrigger.focus();
  }
  function closeDrawer(back) {
    if (!openDrawer) return;
    closeFavPanel(false);
    openDrawer.hidden = true; mdDim.hidden = true; openDrawer = null;
    if (drawerTrigger) { drawerTrigger.setAttribute('aria-expanded', 'false'); if (back !== false) drawerTrigger.focus(); }
  }
  // 지금 화면의 메뉴를 메뉴 트리 가운데로 옮겨 보여 준다 (트리 안에서만 스크롤)
  function scrollToCurrent(dr) {
    var tree = $('[data-menu-tree]', dr), cur = $('.mdrawer-link[aria-current="page"]', dr);
    if (!cur) return;
    var t = tree.getBoundingClientRect(), c = cur.getBoundingClientRect();
    tree.scrollTop += (c.top - t.top) - (tree.clientHeight - c.height) / 2;
  }
  function openMenuDrawer(dr, trigger) {
    closeAlli(false); wpClose(false);
    $('[data-menu-search]', dr).value = '';
    moduleOf(dr).groups.forEach(function (g) { if (g.items.some(function (it) { return it.nav === screen; })) drawerOpenGroups[g.name] = true; });
    renderDrawer(dr);
    openDrawer = dr; drawerTrigger = trigger;
    dr.hidden = false; mdDim.hidden = false; placeDim();
    trigger.setAttribute('aria-expanded', 'true');
    scrollToCurrent(dr);
    setTimeout(function () { $('[data-menu-search]', dr).focus(); }, 0);
  }
  function openFavPanel(trigger) {
    favClosed = {}; favTrigger = trigger;
    $('[data-fav-search]', favPanel).value = '';
    renderFavPanel();
    favPanel.hidden = false; placeDim();
    trigger.setAttribute('aria-expanded', 'true');
    setTimeout(function () { $('[data-fav-search]', favPanel).focus(); }, 0);
  }
  $$('.lnb-item[data-drawer]').forEach(function (b) {
    b.addEventListener('click', function () {
      var dr = document.getElementById(b.getAttribute('data-drawer'));
      if (!dr) return;
      if (openDrawer === dr) { closeDrawer(); return; }
      if (openDrawer) closeDrawer(false); // 다른 모듈 드로어가 열려 있으면 바꿔 연다
      openMenuDrawer(dr, b);
    });
  });
  $$('.mdrawer[data-module]').forEach(function (dr) {
    $('[data-menu-search]', dr).addEventListener('input', function () { renderDrawer(dr); });
    $('[data-menu-tree]', dr).addEventListener('click', function (e) {
      var todo = e.target.closest('[data-menu-todo]');
      if (todo) { toast('‘' + todo.getAttribute('data-menu-todo') + '’ 화면은 이 프로토타입에 없습니다.'); return; }
      var g = e.target.closest('.mdrawer-group');
      if (!g) return;
      // 다시 그리지 않고 상태만 바꾼다 (CSS 전환이 이어지도록)
      var open = g.getAttribute('aria-expanded') !== 'true', fold = g.nextElementSibling;
      drawerOpenGroups[g.getAttribute('data-group')] = open;
      g.setAttribute('aria-expanded', String(open));
      if (fold && fold.classList.contains('mdrawer-fold')) { fold.classList.toggle('is-open', open); fold.inert = !open; }
    });
    $('[data-drawer-close]', dr).addEventListener('click', function () { closeDrawer(); });
    $('[data-fav-open]', dr).addEventListener('click', function (e) {
      if (!favPanel.hidden) { closeFavPanel(); return; }
      openFavPanel(e.currentTarget);
    });
    $$('.menu-chip', dr).forEach(function (c) { c.addEventListener('click', function () { toast('‘' + c.firstChild.textContent.trim() + '’ 화면은 이 프로토타입에 없습니다.'); }); });
  });
  $('[data-fav-close]', favPanel).addEventListener('click', function () { closeFavPanel(); });
  $('[data-fav-search]', favPanel).addEventListener('input', renderFavPanel);
  $('[data-fav-tree]', favPanel).addEventListener('click', function (e) {
    var fold = e.target.closest('[data-fold]');
    if (!fold) return;
    var open = fold.getAttribute('aria-expanded') !== 'true', box = fold.nextElementSibling;
    favClosed[fold.getAttribute('data-fold')] = !open;
    fold.setAttribute('aria-expanded', String(open));
    if (box && box.classList.contains('fav-fold')) { box.classList.toggle('is-open', open); box.inert = !open; }
  });
  mdDim.addEventListener('click', function () { closeDrawer(false); });
  // Esc — 위 층부터 하나씩 닫는다 (즐겨찾기 패널 → 드로어). 다른 Esc 처리(검색 · 화면 설정)보다 먼저 받는다
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !openDrawer) return;
    var gp = $('#gsearchPop'), sp = $('#settings');
    if ((gp && !gp.hidden) || (sp && !sp.hidden)) return; // GNB 메뉴 검색 목록 · 화면 설정이 열려 있으면 그쪽이 먼저
    e.preventDefault(); e.stopPropagation();
    if (!favPanel.hidden) closeFavPanel(); else closeDrawer();
  }, true);
  favListeners.push(function () { renderFavCounts(); if (!favPanel.hidden) renderFavPanel(); if (openDrawer) renderDrawer(openDrawer); });
  renderFavCounts();

  /* ── 메뉴 드로어 새 창 토글 (1안 B안 확정 2026-12-02 · KRDS 토글 스위치 component_06_07) ──
     켜면 드로어 메뉴 중 화면이 있는 것을 새 브라우저 창으로 연다 (드로어는 열어 둠) · 화면이 없는 메뉴 · 최근 사용 칩은 지금처럼 안내 토스트
     두 드로어의 스위치는 같은 설정 · 기억(store) · Ctrl/⌘ + 클릭 · 가운데 클릭은 브라우저 기본 동작 */
  (function () {
    var sws = $$('[data-newwin]'); if (!sws.length) return;
    var on = false;
    function apply(v) { on = v; document.documentElement.setAttribute('data-newwin-on', String(v)); sws.forEach(function (b) { b.setAttribute('aria-checked', String(v)); }); }
    sws.forEach(function (b) { b.addEventListener('click', function () { apply(!on); store.set('newwin', on); }); });
    $$('.mdrawer .menu-chip').forEach(function (c) { c.insertAdjacentHTML('beforeend', NW_MARK); });
    window.addEventListener('click', function (e) {
      if (!on || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      var a = e.target.closest && e.target.closest('.mdrawer[data-module] a.mdrawer-link[href]');
      if (!a) return;
      e.preventDefault(); e.stopPropagation();
      window.open(a.href, '_blank', 'noopener,popup');
    }, true);
    apply(!!store.get('newwin'));
  })();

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
    if (it.nav) { // 2안 화면 = 홈 · 인사현황 · 근무기준설정. 지금 화면이면 그대로, 아니면 그 화면으로 이동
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

  // 탭 위치 (2026-12-04 · 사용자 요청 · 근거: AS-IS 탭 메뉴 '탭 위치 › 상단 · 하단'): 탭 설정 버튼 → 메뉴에서 상단 / 하단 선택 · 1·2·3안 같은 방식
  //  - 하단 = 탭 바를 화면 본문 아래로 옮긴다 (.shell.is-tabs-bottom). 초점 순서가 보이는 순서와 같도록 DOM 에서도 본문 뒤로 옮긴다 (CSS order 안 씀)
  //  - 탭(화면)을 옮겨도 유지: 고른 위치를 저장해 두고 새 화면에서 바로 적용한다 · 메뉴는 하단일 때 버튼 위로 연다
  //  - AS-IS 메뉴의 좌측 · 우측 · 탭 스타일 · 닫기 항목은 이번 범위가 아니라 넣지 않았다
  (function () {
    var btn = $(".mdi-settings"), bar = $(".mdi"), app = $("#shell"), body = $("#main"); if (!btn || !bar || !app || !body) return;
    var store = { // 탭 이동 사이에만 유지 — sessionStorage (전체화면과 같음)
      get: function (k, d) { try { var v = sessionStorage.getItem("b-erp:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: function (k, v) { try { sessionStorage.setItem("b-erp:" + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 동작 */ } }
    };
    var menu = document.createElement("div");
    menu.className = "tab-menu"; menu.id = "tabPosMenu"; menu.hidden = true;
    menu.setAttribute("role", "menu"); menu.setAttribute("aria-label", "탭 설정");
    menu.innerHTML = '<div class="tab-menu-group" role="group" aria-labelledby="tabPosTitle"><div class="tab-menu-title" id="tabPosTitle">탭 위치</div>' +
      [["top", "상단"], ["bottom", "하단"]].map(function (p) {
        return '<button type="button" class="tab-menu-item" role="menuitemradio" tabindex="-1" aria-checked="false" data-pos="' + p[0] + '"><span>' + p[1] + '</span><i class="icon i-check" aria-hidden="true"></i></button>';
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

  // 전체화면 (2026-12-02): GNB·LNB 를 숨기고 탭 + 화면 본문이 창 전체를 쓴다 (.shell.is-fullscreen) · 1·2·3안 같은 방식
  //  - 브라우저 전체화면(Fullscreen API)은 쓰지 않는다 (2026-12-02 사용자 결정 · 탭 이동 때마다 브라우저가 풀어 버림)
  //  - 탭(화면)을 옮겨도 유지: 켜짐 상태를 store("fullscreen") 에 두고 새 화면에서 바로 GNB·LNB 를 숨긴다
  //  - 끄기: 버튼 다시 누르기 또는 Esc (열린 레이어가 없을 때만 — 레이어가 Esc 를 먼저 쓴다)
  (function () {
    var btn = $("#mdiFullscreen"), app = $("#shell"); if (!btn || !app) return;
    var store = { // 탭 이동 사이에만 유지 — sessionStorage (2안 공용 store 는 localStorage)
      get: function (k, d) { try { var v = sessionStorage.getItem("b-erp:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set: function (k, v) { try { sessionStorage.setItem("b-erp:" + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 동작 */ } }
    };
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

  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('is-ready'); }); });
})();
