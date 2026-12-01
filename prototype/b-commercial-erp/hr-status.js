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

  /* ── 조회 조건 ── */
  var dateInput = $('#fDate'), quick = $$('.quick-chip');
  var APPLIED_DEFAULT = [
    { key: 'date', text: '재직기준일 2026-11-17 (화)' },
    { key: 'site', text: '사업장 충남도립대학교' },
    { key: 'grade', text: '직급 전체', detail: true },
    { key: 'kind', text: '직종 일반직·공무직', detail: true }
  ];
  var applied = APPLIED_DEFAULT.slice();
  var chipsBox = $('#appliedChips');
  function renderApplied() {
    chipsBox.innerHTML = applied.map(function (c) {
      return '<li class="applied-chip" data-ds="chip">' + esc(c.text) + '<button type="button" data-key="' + c.key + '" aria-label="' + esc(c.text) + ' 조건 해제"><i class="icon i-x" aria-hidden="true"></i></button></li>';
    }).join('');
    var d = applied.filter(function (c) { return c.detail; }).length;
    $('#detailCount').textContent = d; $('#detailCount').hidden = d === 0;
    $('#clearAll').disabled = applied.length === 0;
  }
  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-key]'); if (!b) return;
    var k = b.getAttribute('data-key'), c = applied.filter(function (x) { return x.key === k; })[0];
    applied = applied.filter(function (x) { return x.key !== k; }); renderApplied();
    var next = $('button[data-key]', chipsBox); (next || $('#clearAll').disabled && dateInput || $('#clearAll')).focus();
    toast('‘' + c.text + '’ 조건을 해제했습니다.');
  });
  $('#clearAll').addEventListener('click', function () {
    applied = []; renderApplied(); dateInput.focus(); toast('적용 조건을 모두 해제했습니다.');
  });
  function setDate(chip) {
    quick.forEach(function (q) { q.setAttribute('aria-pressed', String(q === chip)); });
    dateInput.value = chip.getAttribute('data-date');
    var t = '재직기준일 ' + chip.getAttribute('data-date').replace(/\./g, '-') + ' (' + chip.getAttribute('data-wd') + ')';
    var has = false;
    applied = applied.map(function (c) { if (c.key === 'date') { has = true; return { key: 'date', text: t }; } return c; });
    if (!has) applied.unshift({ key: 'date', text: t });
    renderApplied();
  }
  quick.forEach(function (q) { q.addEventListener('click', function () { setDate(q); }); });
  dateInput.addEventListener('input', function () { quick.forEach(function (q) { q.setAttribute('aria-pressed', String(q.getAttribute('data-date') === dateInput.value)); }); });
  $('#resetBtn').addEventListener('click', function () {
    $('#fSite').selectedIndex = 0; $('#fName').value = '';
    applied = APPLIED_DEFAULT.slice(); setDate(quick[0]);
    toast('조회 조건을 처음 값으로 되돌렸습니다.');
  });
  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!/^\d{4}\.\d{2}\.\d{2}$/.test(dateInput.value)) { dateInput.setAttribute('aria-invalid', 'true'); dateInput.focus(); toast('재직기준일을 YYYY.MM.DD 형식으로 입력하세요.'); return; }
    dateInput.removeAttribute('aria-invalid');
    toast('조회했습니다. 총 266명 (시안 데이터 1페이지를 표시합니다)');
  });

  /* ── 페이지 (Figma 에 1페이지 목록만 있음) ── */
  $('#pager').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-page]'); if (!b || b.getAttribute('data-page') === '1') return;
    toast('시안에는 1페이지 목록만 있어 이동하지 않습니다.');
  });
  $('#pager [data-page="prev"]').disabled = true;

  /* ── 열린 화면 탭 즐겨찾기 (★ = 등록됨 · ☆ = 미등록) ── */
  $$('.mdi-fav').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      var label = $('.mdi-label', b.parentNode).textContent.replace(' (저장 안 됨)', '').trim();
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', label + (on ? ' 즐겨찾기 해제' : ' 즐겨찾기 등록'));
      $('.icon', b).className = 'icon ' + (on ? 'i-star-fill' : 'i-star');
      toast('‘' + label + '’ 을(를) 즐겨찾기' + (on ? '에 등록했습니다.' : '에서 해제했습니다.'));
    });
  });

  renderApplied();
  render();
})();
