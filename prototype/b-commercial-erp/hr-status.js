/* 2안 02 인사현황(재직기준일) — 화면 동작 (서버 호출 없음 · file:// 동작)
   데이터 = Figma 4010:1393 그리드 13행 + 더미 37행 (1페이지 50건). 공통 셸(LNB · GNB · 검색 · 화면 설정 · 토스트)은 proto.js */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
  function toast(msg) { // proto.js 와 같은 토스트 (하단 · 최대 3 · 4초)
    var box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4000);
  }

  /* ── 데이터 (Figma 행 인스턴스 속성값) · mod = 수정됨(저장 전) 셀 ── */
  var ROWS = [
    ['20240115', '김서연', '충남도립대학교', '사업운영본부', '5급', '일반직', '선임', '재직', '2024-01-15', '2024-01-15', '여', '240115-*******', 'pos'],
    ['20210302', '이민준', '충남도립대학교', '경영지원실', '6급', '일반직', '주무관', '재직', '2021-03-02', '2023-07-01', '남', '210302-*******'],
    ['20190610', '박지우', '충남도립대학교', '서비스혁신본부', '4급', '일반직', '팀장', '재직', '2019-06-10', '2024-02-01', '여', '190610-*******'],
    ['20170821', '최도윤', '충남도립대학교', '기획조정실', '5급', '일반직', '선임', '재직', '2017-08-21', '2022-01-03', '남', '170821-*******'],
    ['20150404', '정하은', '충남도립대학교', '정보화지원팀', '5급', '일반직', '주무관', '휴직', '2015-04-04', '2021-09-01', '여', '150404-*******'],
    ['20230115', '강서준', '충남도립대학교', '대외협력팀', '7급', '공무직', '주임', '재직', '2023-01-15', '2023-01-15', '남', '230115-*******'],
    ['20120709', '조수아', '평생교육원', '경영지원실', '4급', '일반직', '과장', '재직', '2012-07-09', '2020-03-02', '여', '120709-*******'],
    ['20180903', '윤예준', '충남도립대학교', '감사실', '6급', '일반직', '주무관', '파견', '2018-09-03', '2022-10-05', '남', '180903-*******'],
    ['20200217', '장지민', '충남도립대학교', '총무팀', '7급', '계약직', '주임', '재직', '2020-02-17', '2020-02-17', '여', '200217-*******'],
    ['20100312', '임시우', '충남도립대학교', '사업운영본부', '3급', '일반직', '팀장', '재직', '2010-03-12', '2021-01-04', '남', '100312-*******'],
    ['20220801', '한유진', '평생교육원', '서비스혁신본부 디지털전환추진단 데이터관리파트', '6급', '일반직', '주무관', '재직', '2022-08-01', '2022-08-01', '여', '220801-*******'],
    ['20160525', '오현우', '충남도립대학교', '기획조정실', '5급', '일반직', '선임', '재직', '2016-05-25', '2023-02-01', '남', '160525-*******'],
    ['20190722', '송민재', '충남도립대학교', '학생지원팀', '6급', '일반직', '주무관', '재직', '2019-07-22', '2020-01-02', '남', '190722-*******'],
    /* 이하 37행 = 1페이지 50건 채우기용 더미 (Figma 13행 이후 · 같은 형식) */
    ['20080101', '김도현', '충남도립대학교', '사업운영본부', '3급', '일반직', '팀장', '재직', '2008-01-01', '2008-01-01', '여', '080101-*******'],
    ['20150612', '이서윤', '충남도립대학교', '정보화지원팀', '6급', '일반직', '주무관', '재직', '2015-06-12', '2018-08-01', '남', '150612-*******'],
    ['20221123', '박하준', '충남도립대학교', '학생지원팀', '4급', '일반직', '과장', '재직', '2022-11-23', '2022-11-23', '여', '221123-*******'],
    ['20120406', '최지유', '평생교육원', '기획조정실', '7급', '공무직', '주임', '재직', '2012-04-06', '2015-10-01', '남', '120406-*******'],
    ['20190917', '정시윤', '충남도립대학교', '총무팀', '5급', '계약직', '선임', '휴직', '2019-09-17', '2019-09-17', '여', '190917-*******'],
    ['20090228', '강예린', '충남도립대학교', '서비스혁신본부', '3급', '일반직', '팀장', '재직', '2009-02-28', '2012-12-01', '남', '090228-*******'],
    ['20160711', '조주원', '충남도립대학교', '감사실', '6급', '일반직', '주무관', '재직', '2016-07-11', '2016-07-11', '여', '160711-*******'],
    ['20231222', '윤채원', '평생교육원', '경영지원실', '4급', '일반직', '과장', '재직', '2023-12-22', '2025-02-01', '남', '231222-*******'],
    ['20130505', '장건우', '충남도립대학교', '대외협력팀', '7급', '공무직', '주임', '파견', '2013-05-05', '2013-05-05', '여', '130505-*******'],
    ['20201016', '임수빈', '충남도립대학교', '사업운영본부', '5급', '계약직', '선임', '재직', '2020-10-16', '2023-04-01', '남', '201016-*******'],
    ['20100327', '한유찬', '충남도립대학교', '정보화지원팀', '3급', '일반직', '팀장', '재직', '2010-03-27', '2010-03-27', '여', '100327-*******'],
    ['20170810', '오다은', '평생교육원', '학생지원팀', '6급', '일반직', '주무관', '재직', '2017-08-10', '2020-06-01', '남', '170810-*******'],
    ['20240121', '서우진', '충남도립대학교', '기획조정실', '4급', '일반직', '과장', '재직', '2024-01-21', '2024-01-21', '여', '240121-*******'],
    ['20140604', '신소율', '충남도립대학교', '총무팀', '7급', '공무직', '주임', '재직', '2014-06-04', '2017-08-01', '남', '140604-*******'],
    ['20211115', '권현준', '충남도립대학교', '서비스혁신본부', '5급', '계약직', '선임', '재직', '2021-11-15', '2021-11-15', '여', '211115-*******'],
    ['20110426', '황가은', '평생교육원', '감사실', '3급', '일반직', '팀장', '휴직', '2011-04-26', '2014-10-01', '남', '110426-*******'],
    ['20180909', '안민서', '충남도립대학교', '경영지원실', '6급', '일반직', '주무관', '재직', '2018-09-09', '2018-09-09', '여', '180909-*******'],
    ['20080220', '송준호', '충남도립대학교', '대외협력팀', '4급', '일반직', '과장', '재직', '2008-02-20', '2011-12-01', '남', '080220-*******'],
    ['20150703', '류지안', '충남도립대학교', '사업운영본부', '7급', '공무직', '주임', '재직', '2015-07-03', '2015-07-03', '여', '150703-*******'],
    ['20221214', '홍태윤', '평생교육원', '정보화지원팀', '5급', '계약직', '선임', '재직', '2022-12-14', '2025-02-01', '남', '221214-*******'],
    ['20120525', '김나연', '충남도립대학교', '학생지원팀', '3급', '일반직', '팀장', '재직', '2012-05-25', '2012-05-25', '여', '120525-*******'],
    ['20191008', '이승현', '충남도립대학교', '기획조정실', '6급', '일반직', '주무관', '파견', '2019-10-08', '2022-04-01', '남', '191008-*******'],
    ['20090319', '박윤서', '충남도립대학교', '총무팀', '4급', '일반직', '과장', '재직', '2009-03-19', '2009-03-19', '여', '090319-*******'],
    ['20160802', '최재원', '평생교육원', '서비스혁신본부', '7급', '공무직', '주임', '재직', '2016-08-02', '2019-06-01', '남', '160802-*******'],
    ['20230113', '정서아', '충남도립대학교', '감사실', '5급', '계약직', '선임', '재직', '2023-01-13', '2023-01-13', '여', '230113-*******'],
    ['20130624', '강정우', '충남도립대학교', '경영지원실', '3급', '일반직', '팀장', '재직', '2013-06-24', '2016-08-01', '남', '130624-*******'],
    ['20201107', '조하린', '충남도립대학교', '대외협력팀', '6급', '일반직', '주무관', '휴직', '2020-11-07', '2020-11-07', '여', '201107-*******'],
    ['20100418', '윤동현', '평생교육원', '사업운영본부', '4급', '일반직', '과장', '재직', '2010-04-18', '2013-10-01', '남', '100418-*******'],
    ['20170901', '장수아', '충남도립대학교', '정보화지원팀', '7급', '공무직', '주임', '재직', '2017-09-01', '2017-09-01', '여', '170901-*******'],
    ['20240212', '임지훈', '충남도립대학교', '학생지원팀', '5급', '계약직', '선임', '재직', '2024-02-12', '2025-12-01', '남', '240212-*******'],
    ['20140723', '한은채', '충남도립대학교', '기획조정실', '3급', '일반직', '팀장', '재직', '2014-07-23', '2014-07-23', '여', '140723-*******'],
    ['20211206', '오성민', '평생교육원', '총무팀', '6급', '일반직', '주무관', '재직', '2021-12-06', '2024-02-01', '남', '211206-*******'],
    ['20110517', '서예서', '충남도립대학교', '서비스혁신본부', '4급', '일반직', '과장', '재직', '2011-05-17', '2011-05-17', '여', '110517-*******'],
    ['20181028', '신준혁', '충남도립대학교', '감사실', '7급', '공무직', '주임', '재직', '2018-10-28', '2021-04-01', '남', '181028-*******'],
    ['20080311', '권유나', '충남도립대학교', '경영지원실', '5급', '계약직', '선임', '파견', '2008-03-11', '2008-03-11', '여', '080311-*******'],
    ['20150822', '황시현', '평생교육원', '대외협력팀', '3급', '일반직', '팀장', '재직', '2015-08-22', '2018-06-01', '남', '150822-*******'],
    ['20220105', '안보람', '충남도립대학교', '사업운영본부', '6급', '일반직', '주무관', '재직', '2022-01-05', '2022-01-05', '여', '220105-*******']
  ].map(function (r, i) {
    return { no: i + 1, code: r[0], name: r[1], site: r[2], dept: r[3], grade: r[4], kind: r[5], pos: r[6], state: r[7], join: r[8], appoint: r[9], sex: r[10], rrn: r[11], mod: r[12] || '' };
  });
  var STATE_CLS = { '재직': 'is-active', '휴직': 'is-leave', '파견': 'is-dispatch' };
  var selected = { 3: true, 5: true }; // Figma: 3 · 5행 선택 상태
  var sortDir = 'none', lastClicked = null; // Figma 행 순서 = 정렬 안 함 (번호 순)

  /* ── 표 그리기 ── */
  var body = $('#gridBody');
  function order() {
    var list = ROWS.slice();
    if (sortDir !== 'none') list.sort(function (a, b) { return (a.code < b.code ? -1 : 1) * (sortDir === 'asc' ? 1 : -1); });
    return list;
  }
  function render() {
    body.innerHTML = order().map(function (r) {
      var on = !!selected[r.no];
      var posCell = r.mod === 'pos'
        ? '<td class="is-modified">' + esc(r.pos) + '<span class="sr-only"> (수정됨, 저장 전)</span></td>'
        : '<td>' + esc(r.pos) + '</td>';
      return '<tr data-no="' + r.no + '"' + (on ? ' class="is-selected" aria-selected="true"' : '') + '>' +
        '<td class="cb"><label class="cb-hit"><input type="checkbox" class="cb-input" data-no="' + r.no + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(r.name) + ' 선택"></label></td>' +
        '<td>' + r.no + '</td><td>' + r.code + '</td><td class="name freeze">' + esc(r.name) + '</td>' +
        '<td>' + esc(r.site) + '</td><td title="' + esc(r.dept) + '">' + esc(r.dept) + '</td><td>' + r.grade + '</td><td>' + esc(r.kind) + '</td>' + posCell +
        '<td><span class="state ' + STATE_CLS[r.state] + '">' + r.state + '</span></td>' +
        '<td>' + r.join + '</td><td>' + r.appoint + '</td><td>' + r.sex + '</td><td>' + r.rrn + '</td></tr>';
    }).join('');
    syncSelection();
  }

  /* ── 선택 (체크박스 · Shift+클릭 범위) ── */
  var checkAll = $('#checkAll'), bar = $('#selectBar');
  function syncSelection() {
    var n = Object.keys(selected).length;
    checkAll.checked = n === ROWS.length; checkAll.indeterminate = n > 0 && n < ROWS.length;
    bar.hidden = n === 0;
    $('#selectCount').textContent = n + '명 선택됨';
  }
  function setRow(no, on) {
    if (on) selected[no] = true; else delete selected[no];
    var tr = $('tr[data-no="' + no + '"]', body), cb = tr && $('.cb-input', tr);
    if (tr) { tr.classList.toggle('is-selected', on); if (on) tr.setAttribute('aria-selected', 'true'); else tr.removeAttribute('aria-selected'); }
    if (cb) cb.checked = on;
  }
  body.addEventListener('click', function (e) {
    var cb = e.target.closest('.cb-input'); if (!cb) return;
    var no = +cb.getAttribute('data-no'), on = cb.checked;
    if (e.shiftKey && lastClicked !== null) {
      var nos = $$('tr', body).map(function (tr) { return +tr.getAttribute('data-no'); });
      var a = nos.indexOf(lastClicked), b = nos.indexOf(no);
      nos.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(function (k) { setRow(k, on); });
    } else setRow(no, on);
    lastClicked = no; syncSelection();
  });
  checkAll.addEventListener('change', function () {
    var on = checkAll.checked; ROWS.forEach(function (r) { setRow(r.no, on); }); syncSelection();
  });
  $('#selectClear').addEventListener('click', function () {
    ROWS.forEach(function (r) { setRow(r.no, false); }); syncSelection(); checkAll.focus();
    toast('선택을 모두 해제했습니다.');
  });

  /* ── 정렬 (사원코드) ── */
  $('#sortBtn').addEventListener('click', function () {
    sortDir = { none: 'asc', asc: 'desc', desc: 'none' }[sortDir]; // 오름차순 → 내림차순 → 원래 순서
    $('#sortTh').setAttribute('aria-sort', { none: 'none', asc: 'ascending', desc: 'descending' }[sortDir]);
    $('#sortState').textContent = { none: '', asc: ', 오름차순 정렬됨', desc: ', 내림차순 정렬됨' }[sortDir];
    render();
  });

  /* ── 주민등록번호 표시 스위치 ── */
  var rrn = $('#rrnSwitch');
  rrn.addEventListener('click', function () {
    var on = rrn.getAttribute('aria-checked') !== 'true';
    rrn.setAttribute('aria-checked', String(on));
    toast(on ? '주민등록번호 전체 값은 시안 데이터에 없어 가린 값 그대로 표시합니다.' : '주민등록번호를 다시 가렸습니다.');
  });

  /* ── 정보 구분 탭 (기본만 Figma 에 있음 · 방향키 이동) ── */
  var gtabs = $$('.grid-tab');
  gtabs.forEach(function (t, i) {
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault(); var n = gtabs[(i + d + gtabs.length) % gtabs.length];
      gtabs.forEach(function (x) { x.tabIndex = x === n ? 0 : -1; }); n.focus();
    });
  });

  /* ── 조회 조건 — 1안(a-krds/proto.js hr-status)과 같은 내용 · 규칙 ── */
  var dateInput = $('#fDate'), wd = $('#fDateWd'), dmsg = $('#fDateMsg'), dField = dateInput.closest('.hr-field');
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var PRESET = { today: '2026-11-17', month: '2026-11-30', year: '2026-12-31' };
  // 재직기준일 — 숫자만 받아 YYYY-MM-DD 로 맞추고 요일 표시 · 잘못된 월/일은 필드 아래 메시지
  function checkDate() {
    var d = dateInput.value.replace(/\D/g, '').slice(0, 8);
    dateInput.value = [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join('-');
    dField.classList.remove('is-invalid'); dateInput.removeAttribute('aria-invalid'); dmsg.textContent = ''; wd.textContent = '';
    if (d.length < 8) return false;
    var y = +d.slice(0, 4), mo = +d.slice(4, 6), da = +d.slice(6, 8), last = new Date(y, mo, 0).getDate();
    var err = mo < 1 || mo > 12 ? '월은 01~12 사이로 입력하세요' : da < 1 || da > last ? '일은 01~' + last + ' 사이로 입력하세요' : '';
    if (err) { dField.classList.add('is-invalid'); dateInput.setAttribute('aria-invalid', 'true'); dmsg.textContent = err; return false; }
    wd.textContent = '(' + WD[new Date(y, mo - 1, da).getDay()] + ')';
    return true;
  }
  function setPreset(p) { $$('[data-preset]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-preset') === p)); }); }
  dateInput.addEventListener('input', function () { checkDate(); setPreset(null); });
  $$('[data-preset]').forEach(function (b) { b.addEventListener('click', function () { dateInput.value = PRESET[b.getAttribute('data-preset')]; checkDate(); setPreset(b.getAttribute('data-preset')); }); });

  // 상세 조건 펼치기 · 직급/직종 다중 선택
  var detailBtn = $('#detailBtn'), detailRow = $('#detailRow');
  detailBtn.addEventListener('click', function () { detailRow.hidden = !detailRow.hidden; detailBtn.setAttribute('aria-expanded', String(!detailRow.hidden)); });
  var multiChips = $$('[data-multi] .quick-chip');
  multiChips.forEach(function (c) { c.addEventListener('click', function () { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); }); });
  function multi(n) { return $$('[data-multi="' + n + '"] .quick-chip[aria-pressed="true"]').map(function (c) { return c.textContent; }).join('·'); }
  function clearMulti(n) { $$((n ? '[data-multi="' + n + '"]' : '[data-multi]') + ' .quick-chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); }); }

  /* ── 부서 선택 팝업 — 1안 orgPicker(a-krds/proto.js)와 같은 동작 · 같은 목록(a-krds/assets/data.js depts, Figma 1130:40081) ──
     칸 · 조직도 버튼 · Enter/Space/↓ 로 열기 → 검색어에 초점 · 조회 = 부서명/부서코드 필터 · 행 클릭/Space = 고르기 · 더블클릭/Enter = 바로 선택
     ↑↓ Home End 행 이동 · Tab 은 창 안에서만 · Esc/닫기/취소 = 닫고 부서 선택 버튼으로 초점 · 뒤 화면 inert */
  var DEPTS = [
    ['1000000', '충남도립대'], ['1010300', '전략기획팀'], ['1010800', '지역문화팀'], ['1020000', '학생지원처'], ['1010600', '문화사업본부'],
    ['1040000', '산학협력단'], ['1011000', '한국근대문학관'], ['1011300', '개발실'], ['1050000', '기획홍보처'], ['1060000', '융합디자인과']
  ].map(function (r) { return { code: r[0], name: r[1] }; });
  var dept = (function () {
    var input = $('#fDept'), openBtn = $('#fDeptOpen'), clearBtn = $('#fDeptClear');
    var dlg = $('#deptDialog'), box = $('.dept-dialog', dlg), rowsEl = $('#deptRows'), q = $('#deptQuery'), count = $('#deptCount');
    var value = null, pick = null, list = DEPTS, inerted = [];
    function render(focusCode) {
      rowsEl.innerHTML = list.map(function (d) {
        var on = !!(pick && pick.code === d.code);
        return '<div class="dept-row" role="row" tabindex="-1" data-code="' + d.code + '" aria-selected="' + on + '">' +
          '<span role="gridcell">' + d.code + '</span><span role="gridcell">' + esc(d.name) + (on ? '<i class="icon i-check" aria-hidden="true"></i>' : '') + '</span></div>';
      }).join('');
      count.textContent = '결과 ' + list.length + '건';
      var rs = $$('.dept-row', rowsEl);
      var f = rs.filter(function (r) { return r.getAttribute('data-code') === focusCode; })[0] || rs.filter(function (r) { return r.getAttribute('aria-selected') === 'true'; })[0] || rs[0];
      if (f) f.tabIndex = 0;
      return f;
    }
    function search() {
      var k = q.value.trim();
      list = DEPTS.filter(function (d) { return !k || d.name.indexOf(k) >= 0 || d.code.indexOf(k) >= 0; });
      render();
    }
    function select(code) { pick = DEPTS.filter(function (d) { return d.code === code; })[0] || null; var f = render(code); if (f) f.focus(); }
    function open() {
      pick = value; q.value = ''; list = DEPTS; render();
      inerted = Array.prototype.filter.call(document.body.children, function (el) { return el !== dlg && el.tagName !== 'SCRIPT' && !el.inert; });
      inerted.forEach(function (el) { el.inert = true; });
      dlg.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
      setTimeout(function () { q.focus(); }, 0);
    }
    function close() {
      if (dlg.hidden) return;
      dlg.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
      inerted.forEach(function (el) { el.inert = false; }); inerted = [];
      openBtn.focus();
    }
    function set(d) {
      value = d || null;
      input.value = value ? value.name : '';
      input.title = value ? value.code + ' ' + value.name : '';
      clearBtn.hidden = !value;
    }
    function confirm() { if (pick) set(pick); close(); }
    openBtn.addEventListener('click', open);
    input.addEventListener('click', open);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); open(); } });
    clearBtn.addEventListener('click', function () { set(null); input.focus(); });
    $('#deptSearch').addEventListener('submit', function (e) { e.preventDefault(); search(); });
    rowsEl.addEventListener('click', function (e) { var r = e.target.closest('.dept-row'); if (r) select(r.getAttribute('data-code')); });
    rowsEl.addEventListener('dblclick', function (e) { var r = e.target.closest('.dept-row'); if (r) { select(r.getAttribute('data-code')); confirm(); } });
    rowsEl.addEventListener('keydown', function (e) {
      var r = e.target.closest('.dept-row'); if (!r) return;
      var rs = $$('.dept-row', rowsEl), i = rs.indexOf(r);
      var go = function (el) { if (!el) return; r.tabIndex = -1; el.tabIndex = 0; el.focus(); };
      if (e.key === 'ArrowDown') go(rs[i + 1]);
      else if (e.key === 'ArrowUp') go(rs[i - 1]);
      else if (e.key === 'Home') go(rs[0]);
      else if (e.key === 'End') go(rs[rs.length - 1]);
      else if (e.key === ' ') select(r.getAttribute('data-code'));
      else if (e.key === 'Enter') { select(r.getAttribute('data-code')); confirm(); }
      else return;
      e.preventDefault();
    });
    $$('[data-dept-cancel]', dlg).forEach(function (b) { b.addEventListener('click', close); });
    $('[data-dept-ok]', dlg).addEventListener('click', confirm);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var fs = $$('input, button:not([disabled]), [tabindex="0"]', box).filter(function (el) { return el.offsetParent !== null; });
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return { value: function () { return value ? value.name : ''; }, set: set };
  })();

  // 적용 조건 칩 — 재직기준일 · 사업장은 필수(해제 불가, x 없음) · 나머지는 값이 있을 때만 (1안과 같음)
  var chipsBox = $('#appliedChips'), fName = $('#fName'), fSite = $('#fSite');
  function conds() {
    var name = fName.value.trim(), list = [['재직기준일', dateInput.value + ' ' + wd.textContent, true], ['사업장', fSite.value, true]];
    if (dept.value()) list.push(['부서', dept.value()]);
    if (multi('직급')) list.push(['직급', multi('직급')]);
    if (multi('직종')) list.push(['직종', multi('직종')]);
    if (name) list.push(['사원/사번', name]);
    return list;
  }
  function renderApplied() {
    chipsBox.innerHTML = conds().map(function (c) {
      return '<li class="applied-chip' + (c[2] ? ' is-fixed' : '') + '" data-ds="chip">' + esc(c[0] + ' ' + c[1]) +
        (c[2] ? '' : '<button type="button" data-key="' + esc(c[0]) + '" aria-label="' + esc(c[0]) + ' 조건 해제"><i class="icon i-x" aria-hidden="true"></i></button>') + '</li>';
    }).join('');
    syncClearAll();
  }
  function syncClearAll() { $('#clearAll').disabled = !$('button[data-key]', chipsBox); }
  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-key]'); if (!b) return;
    var k = b.getAttribute('data-key'), li = b.parentNode, text = li.textContent;
    if (k === '직급' || k === '직종') clearMulti(k);
    if (k === '사원/사번') fName.value = '';
    if (k === '부서') dept.set(null);
    li.parentNode.removeChild(li); syncClearAll();
    var next = $('button[data-key]', chipsBox); (next || dateInput).focus();
    toast('‘' + text + '’ 조건을 해제했습니다.');
  });
  // 모두 해제 — 해제할 수 있는 조건(부서 · 직급 · 직종 · 사원/사번)만 비운다. 필수 조건은 그대로
  $('#clearAll').addEventListener('click', function () {
    clearMulti(); fName.value = ''; dept.set(null); renderApplied(); dateInput.focus(); toast('적용 조건을 모두 해제했습니다.');
  });
  // 초기화 — 처음 값(오늘 · 첫 사업장 · 직종 일반직·공무직)으로
  $('#resetBtn').addEventListener('click', function () {
    dateInput.value = PRESET.today; checkDate(); setPreset('today'); fSite.selectedIndex = 0; fName.value = ''; dept.set(null);
    multiChips.forEach(function (c) { var on = c.textContent === '일반직' || c.textContent === '공무직'; c.setAttribute('aria-pressed', String(on)); });
    toast('조회 조건을 처음 값으로 되돌렸습니다.');
  });
  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!checkDate()) {
      if (!dField.classList.contains('is-invalid')) { dField.classList.add('is-invalid'); dateInput.setAttribute('aria-invalid', 'true'); dmsg.textContent = '재직기준일을 YYYY-MM-DD 로 입력하세요'; }
      dateInput.focus(); return;
    }
    renderApplied();
    toast('조회했습니다. 총 266명 (시안 데이터 1페이지를 표시합니다)');
  });

  /* ── 페이지 (Figma 에 1페이지 목록만 있음) ── */
  $('#pager').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-page]'); if (!b || b.getAttribute('data-page') === '1') return;
    toast('시안에는 1페이지 목록만 있어 이동하지 않습니다.');
  });
  $('#pager [data-page="prev"]').disabled = true;

  /* 열린 화면 탭(즐겨찾기 별 · 저장 안 됨 점)은 proto.js 공통 — 근무기준설정과 같이 쓴다 */

  checkDate();
  renderApplied();
  render();
})();
