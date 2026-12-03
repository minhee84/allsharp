/* 2안 03 근무기준설정 — 화면 동작 (서버 호출 없음 · file:// 동작 · 2026-12-02)
   동작 · 데이터 = 1안(a-krds/proto.js initWs · empPicker · orgPicker, a-krds/assets/data.js ws · depts)과 같다. 모양만 2안.
   공통 셸(LNB · GNB · 검색 · 화면 설정 · 토스트 · 열린 화면 탭)은 proto.js */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem('b-erp:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem('b-erp:' + k, JSON.stringify(v)); } catch (e) { /* 저장 불가여도 동작 */ } }
  };
  function toast(msg) { // proto.js 와 같은 토스트 (하단 · 최대 3 · 4초)
    var box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 4000);
  }
  // 버튼 처리 중 — 글자를 바꾸고 폭 유지 · 끝나면 되돌림 (1안 busy 와 같음)
  function busy(btn, label) {
    var lab = $('.btn-label', btn), prev = lab ? lab.textContent : '';
    btn.style.minWidth = btn.offsetWidth + 'px'; btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
    if (lab) lab.textContent = label;
    return function () { btn.removeAttribute('aria-busy'); btn.disabled = false; btn.style.minWidth = ''; if (lab) lab.textContent = prev; };
  }

  /* ── 데이터 — 1안 data.js 와 같음 (Figma 1안 03 근무기준설정 22행) ── */
  var DEPT_CODE = { '산학협력단': '1040000', '사업운영본부': '1020100', '경영지원실': '1030000', '서비스혁신본부': '1020200', '기획조정실': '1010100',
    '정보화지원팀': '1030200', '대외협력팀': '1010900', '감사실': '1000100', '총무팀': '1030100' };
  var WS = [
    ['0000', '이정엽', '산학협력단', '대표이사', '08시 출근조', '회계연도', '사용'],
    ['21030201', '김서연', '사업운영본부', '5급', '09시 출근조', '회계연도', '사용'],
    ['19061002', '이민준', '경영지원실', '6급', '09시 출근조', '회계연도', '사용'],
    ['17082101', '박지우', '서비스혁신본부', '4급', '지하상가조', '회계연도', '사용'],
    ['15040401', '최정민', '기획조정실', '5급', '09시 출근조', '회계연도', '사용'],
    ['23011505', '정하은', '정보화지원팀', '7급', '자율출퇴근조', '회계연도', '사용'],
    ['12070906', '강서준', '대외협력팀', '4급', '09시 출근조', '회계연도', '미사용'],
    ['18090307', '조수아', '감사실', '6급', '08시 출근조', '회계연도', '사용'],
    ['20021708', '윤예준', '총무팀', '7급', '09시 출근조', '회계연도', '사용'],
    ['10031209', '한도윤', '사업운영본부', '3급', '09시 출근조', '회계연도', '사용'],
    ['22010011', '장지민', '경영지원실', '6급', '09시 출근조', '입사일', '사용'],
    ['22010028', '임시우', '서비스혁신본부', '5급', '08시 출근조', '회계연도', '사용'],
    ['22010045', '오현우', '기획조정실', '6급', '09시 출근조', '회계연도', '사용'],
    ['22010062', '서다은', '정보화지원팀', '7급', '자율출퇴근조', '회계연도', '사용'],
    ['22010079', '신준서', '경영지원실', '5급', '09시 출근조', '입사일', '사용'],
    ['22010096', '권채원', '대외협력팀', '6급', '09시 출근조', '회계연도', '사용'],
    ['22010113', '황건우', '감사실', '4급', '08시 출근조', '회계연도', '미사용'],
    ['22010130', '안소윤', '총무팀', '6급', '09시 출근조', '회계연도', '사용'],
    ['22010147', '송우진', '사업운영본부', '5급', '지하상가조', '회계연도', '사용'],
    ['22010164', '류민서', '서비스혁신본부', '7급', '09시 출근조', '회계연도', '사용'],
    ['22010181', '홍지호', '기획조정실', '3급', '09시 출근조', '회계연도', '사용'],
    ['22010198', '김태희', '경영지원실', '6급', '09시 출근조', '회계연도', '사용']
  ].map(function (r) { return { code: r[0], name: r[1], dept: r[2], grade: r[3], shift: r[4], basis: r[5], ot: r[6], deptCode: DEPT_CODE[r[2]] || '' }; });
  // 부서 목록 = 인사현황 · 1안과 같음 (Figma 1130:40081)
  var DEPTS = [
    ['1000000', '충남도립대'], ['1010300', '전략기획팀'], ['1010800', '지역문화팀'], ['1020000', '학생지원처'], ['1010600', '문화사업본부'],
    ['1040000', '산학협력단'], ['1011000', '한국근대문학관'], ['1011300', '개발실'], ['1050000', '기획홍보처'], ['1060000', '융합디자인과']
  ].map(function (r) { return { code: r[0], name: r[1] }; });

  /* ── 모달 공통 (부서 · 사원 · 확인창) — 뒤 화면 inert · Tab 은 창 안에서만 · Esc 닫기 · 닫으면 여는 버튼으로 초점 ── */
  function modal(dlg, opts) {
    var box = $('.dept-dialog', dlg), inerted = [], trigger = null;
    function open(from, focusSel) {
      trigger = from || document.activeElement;
      inerted = Array.prototype.filter.call(document.body.children, function (el) { return el !== dlg && el.tagName !== 'SCRIPT' && !el.inert; });
      inerted.forEach(function (el) { el.inert = true; });
      dlg.hidden = false;
      setTimeout(function () { var f = $(focusSel, dlg); if (f) f.focus(); }, 0);
    }
    function close() {
      if (dlg.hidden) return;
      dlg.hidden = true;
      inerted.forEach(function (el) { el.inert = false; }); inerted = [];
      if (opts && opts.onClose) opts.onClose();
      if (trigger && trigger.focus) trigger.focus();
    }
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var fs = $$('input, select, button:not([disabled]), [tabindex="0"]', box).filter(function (el) { return el.offsetParent !== null; });
      var first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return { open: open, close: close };
  }
  // 목록형 팝업의 행 키보드 — ↑↓ Home End 이동 · Space 고르기 · Enter 고르고 닫기 (1안 · 인사현황과 같음)
  function rowKeys(rowsEl, select, confirm) {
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
  }
  function focusRow(rowsEl, code) {
    var rs = $$('.dept-row', rowsEl);
    var f = rs.filter(function (r) { return r.getAttribute('data-code') === code; })[0] || rs.filter(function (r) { return r.getAttribute('aria-selected') === 'true'; })[0] || rs[0];
    if (f) f.tabIndex = 0;
    return f;
  }

  /* ── 저장 안 하고 이동 확인 (1안 confirmLeave 와 같은 문구 · 버튼) ── */
  var dirty = { value: false, desc: '' };
  var confirmDlg = $('#confirmDialog'), confirmM = modal(confirmDlg), onLeave = null;
  // '저장하지 않은 변경 사항이 있습니다' 확인 창 = 시연할 때만 숨김 (2026-12-03 · 실제 개발에서는 쓴다 · 폐기 아님)
  //  - 꺼져 있으면 묻지 않고 바로 이동 · 닫기 · 사원 전환한다. 창 마크업 · 문구 · 스타일은 그대로 둔다 — 다시 켜기 = true
  var LEAVE_CONFIRM = false;
  function confirmLeave(fn) {
    if (!LEAVE_CONFIRM) { dirty.value = false; fn(); return; }
    onLeave = fn;
    $('#confirmDesc').textContent = dirty.desc || '이동하면 변경 내용이 사라집니다.';
    confirmM.open(document.activeElement, '[data-confirm="stay"]');
  }
  $('[data-confirm="stay"]', confirmDlg).addEventListener('click', function () { onLeave = null; confirmM.close(); });
  $('[data-confirm="leave"]', confirmDlg).addEventListener('click', function () { var fn = onLeave; onLeave = null; dirty.value = false; confirmM.close(); if (fn) fn(); });
  // 다른 화면으로 가는 링크(탭 · LNB · 메뉴 드로어 · 브레드크럼) — 저장 안 한 변경이 있으면 먼저 묻는다
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || !dirty.value || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href === 'work-standard.html') return;
    e.preventDefault(); e.stopPropagation();
    confirmLeave(function () { location.href = a.href; });
  }, true);

  /* ── 사원 목록 (P5-LST1) — 이정엽(0000) 편집 중 · 목록 근무조 수정 표시(1안 Figma 640:25866) · 2명 선택 ── */
  var checked = { '15040401': true, '10031209': true };
  var listMod = true; // 목록에서 바뀐 행 표시 (저장 시 지움 — 1안과 같음)
  var body = $('#wsBody'), wsAll = $('#wsAll');
  function rangeText() { $('#wsRange').textContent = '1–60 / 267명 · ' + Object.keys(checked).length + '명 선택'; }
  function syncAll() { var n = Object.keys(checked).length; wsAll.checked = n === WS.length; wsAll.indeterminate = n > 0 && n < WS.length; }
  function list() {
    body.innerHTML = WS.map(function (p, i) {
      var cur = i === 0, on = !!checked[p.code], shiftMod = cur && (listMod || changedShift());
      return '<tr class="' + (cur ? 'is-current' : '') + (on ? ' is-selected' : '') + '" data-i="' + i + '"' + (cur ? ' aria-current="true"' : '') + '>' +
        '<td class="cb"><label class="cb-hit"><input type="checkbox" class="cb-input" aria-label="' + esc(p.name) + ' 선택"' + (on ? ' checked' : '') + '></label></td>' +
        '<td>' + p.code + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.dept) + '</td><td class="center">' + esc(p.grade) + '</td>' +
        (shiftMod ? '<td class="is-modified">' : '<td>') + esc(cur ? $('#d-shift').value : p.shift) + (shiftMod ? '<span class="sr-only"> (수정됨, 저장 전)</span>' : '') + '</td>' +
        '<td class="center">' + esc(p.basis) + '</td>' +
        '<td class="center"><span class="state ' + (p.ot === '사용' ? 'is-active' : 'is-off') + '">' + p.ot + '</span></td></tr>';
    }).join('');
    rangeText(); syncAll();
  }
  body.addEventListener('change', function (e) {
    var tr = e.target.closest('tr'), code = WS[+tr.getAttribute('data-i')].code;
    if (e.target.checked) checked[code] = true; else delete checked[code];
    tr.classList.toggle('is-selected', e.target.checked); rangeText(); syncAll();
  });
  wsAll.addEventListener('change', function () {
    WS.forEach(function (p) { if (wsAll.checked) checked[p.code] = true; else delete checked[p.code]; });
    list();
  });
  body.addEventListener('click', function (e) {
    if (e.target.closest('input, label')) return;
    var tr = e.target.closest('tr'); if (!tr || tr.getAttribute('data-i') === '0') return;
    var p = WS[+tr.getAttribute('data-i')];
    var show = function () { toast(p.name + ' 의 상세는 시안에 없습니다. 이정엽(0000) 만 편집할 수 있습니다.'); };
    if (dirty.value) { dirty.desc = '이정엽 의 변경 내용을 저장하지 않았습니다.'; confirmLeave(show); } else show();
  });
  $('#pager').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-page]'); if (!b || b.getAttribute('data-page') === '1') return;
    toast('시안에는 1페이지 목록만 있어 이동하지 않습니다.');
  });

  /* ── 상세 폼 — 원래 값(저장된 값) 기억 · 변경 건수 · 오류 건수 (work-standard-3 · 4) ── */
  var ot = $('#otUse'), otf = $('#otFields');
  var fields = $$('#wsForm input:not([readonly]), #wsForm select');
  var val = function (f) { return f.type === 'checkbox' ? String(f.checked) : f.value; };
  fields.forEach(function (f) { f.setAttribute('data-saved', val(f)); });
  var otSaved = ot.getAttribute('aria-checked');
  var changedShift = function () { var s = $('#d-shift'); return s.value !== s.getAttribute('data-saved'); };

  // 시간 · 숫자 입력 (work-standard-1) — 숫자만 · 입력 멈춤 0.4초 뒤 검증 · 분은 00~59 (1안과 같은 문구)
  var timers = {};
  function validate(f) {
    var row = f.closest('.ws-ot-row'), msg = $('.ws-msg', row), ins = $$('[data-time]', row);
    var bad = ins.filter(function (x) { var n = +x.value; return x.value === '' || (x.getAttribute('data-time') === 'm' ? n > 59 : n > 999); });
    ins.forEach(function (x) {
      var on = bad.indexOf(x) >= 0;
      x.parentNode.classList.toggle('is-invalid', on);
      if (on) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', msg.id); } else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }
    });
    row.classList.toggle('is-invalid', bad.length > 0);
    var text = bad.length ? (bad[0].getAttribute('data-time') === 'm' ? '분은 00~59로 입력해 주세요.' : '시간을 숫자로 입력해 주세요.') : '';
    if (msg.textContent !== text) msg.innerHTML = text ? '<i class="icon i-circle-x" aria-hidden="true"></i>' + esc(text) : '';
    return !bad.length;
  }
  $$('.ws-msg').forEach(function (m, i) { m.id = 'otMsg' + i; });
  $$('[data-time]').forEach(function (f, i) {
    f.addEventListener('input', function () {
      f.value = f.value.replace(/\D/g, '').slice(0, f.getAttribute('data-time') === 'm' ? 2 : 3);
      clearTimeout(timers[i]);
      timers[i] = setTimeout(function () { validate(f); update(); }, 400);
      update();
    });
    f.addEventListener('blur', function () { if (f.getAttribute('data-time') === 'm' && f.value.length === 1) f.value = '0' + f.value; validate(f); update(); });
  });

  // 초과근무 사용 토글 (work-standard-2) — 끄면 하위 입력을 접고 비활성
  function syncOt() {
    var on = ot.getAttribute('aria-checked') === 'true';
    otf.classList.toggle('is-collapsed', !on); otf.inert = !on;
    $$('input', otf).forEach(function (i) { i.disabled = !on; });
  }
  ot.addEventListener('click', function () { ot.setAttribute('aria-checked', String(ot.getAttribute('aria-checked') !== 'true')); syncOt(); update(); });

  function update() {
    var changes = 0, errors = 0;
    $$('.ws-section').forEach(function (sec) {
      var err = false;
      $$('input, select', sec).forEach(function (f) {
        if (!f.hasAttribute('data-saved')) return;
        if (val(f) !== f.getAttribute('data-saved')) changes++;
        if (f.getAttribute('aria-invalid') === 'true' && !f.disabled) err = true;
      });
      if (sec.getAttribute('data-sec') === 'ot' && ot.getAttribute('aria-checked') !== otSaved) changes++;
      if (err) errors += $$('.ws-ot-row.is-invalid', sec).length || 1;
      sec.classList.toggle('is-error', err);
      var toc = $('.ws-toc-item[data-sec="' + sec.getAttribute('data-sec') + '"]'), sr = $('.ws-toc-err-sr', toc);
      toc.classList.toggle('is-error', err);
      if (sr) sr.textContent = err ? ' (오류)' : '';
    });
    $('#errCount').textContent = errors; $('#errBadge').hidden = !errors;
    $('#chgCount').textContent = changes; $('#modBadge').hidden = !changes;
    $('#saveHint').textContent = errors ? '오류를 고친 뒤 저장할 수 있습니다.' : '';
    $('#saveBtn').title = $('#saveHint').textContent; // 좁은 화면(1600 미만)에선 안내 글이 숨으므로 툴팁으로도
    dirty.value = changes > 0;
    dirty.desc = '근무기준설정 · 이정엽 의 변경 ' + changes + '건을 저장하지 않았습니다.';
    if (window.BTabs) window.BTabs.setDirty('work-standard', dirty.value || listMod);
    list();
  }
  fields.forEach(function (f) { if (!f.hasAttribute('data-time')) f.addEventListener('change', update); });

  // 섹션 목차 — 누르면 그 섹션으로 스크롤 · 현재 항목 표시
  $$('.ws-toc-item').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      $$('.ws-toc-item').forEach(function (o) { o.classList.toggle('is-current', o === a); if (o === a) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
      var sec = document.getElementById(a.getAttribute('href').slice(1));
      sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  // 저장 (work-standard-4) — 오류가 있으면 첫 오류 칸으로 · 변경 없으면 안내 · 저장 후 탭의 저장 안 됨 점 지움
  $('#saveBtn').addEventListener('click', function () {
    var first = $$('#wsForm [aria-invalid="true"]').filter(function (f) { return !f.disabled; })[0];
    if (first) { first.focus(); toast('저장할 수 없습니다. 오류 ' + $('#errCount').textContent + '건을 먼저 고쳐 주세요.'); return; }
    var n = +$('#chgCount').textContent || (listMod ? 1 : 0);
    if (!n) { toast('저장할 변경 사항이 없습니다.'); return; }
    var btn = this, done = busy(btn, '저장 중');
    setTimeout(function () {
      done();
      fields.forEach(function (f) { f.setAttribute('data-saved', val(f)); });
      otSaved = ot.getAttribute('aria-checked');
      listMod = false;
      update();
      toast('저장되었습니다. 이정엽 · 변경 ' + n + '건');
    }, reduce ? 50 : 800);
  });
  // 신규 · 삭제 (P5-ACT1) — 흐름은 시안 범위 밖 (1안과 같음)
  $('#newBtn').addEventListener('click', function () { toast('신규 등록 화면은 시안에 없습니다.'); });
  $('#delBtn').addEventListener('click', function () { toast('삭제 확인 흐름은 시안에 없습니다.'); });

  /* ── 사원 목록 폭 조절 · 접기 (화면템플릿 wireframe-site P5 "‹ 접기 · 폭 조절" · 1안과 같음)
     드래그 · ←/→ 키(16px, Shift 64px) · Home/End · 더블클릭 = 기본 폭. 폭 · 접힘은 이 탭(sessionStorage)에만 둔다 ── */
  (function () {
    var split = $('#wsSplit'), rz = $('#wsResizer'), fold = $('#wsFold'), unfold = $('#wsUnfold');
    var MIN = 360, DETAIL_MIN = 560, GAP = 16;
    var maxW = function () { return Math.max(MIN, split.clientWidth - GAP - DETAIL_MIN); };
    var curW = function () { return $('#wsList').getBoundingClientRect().width; };
    function setW(w, save) {
      if (w == null) { split.style.gridTemplateColumns = ''; if (save) store.set('wsListW', null); }
      else { w = Math.round(Math.min(maxW(), Math.max(MIN, w))); split.style.gridTemplateColumns = w + 'px ' + GAP + 'px minmax(0, 1fr)'; if (save) store.set('wsListW', w); }
      rz.setAttribute('aria-valuemin', MIN); rz.setAttribute('aria-valuemax', Math.round(maxW())); rz.setAttribute('aria-valuenow', Math.round(w == null ? curW() : w));
    }
    function setFolded(on, focus) {
      split.classList.toggle('is-list-collapsed', on);
      unfold.hidden = !on; fold.setAttribute('aria-expanded', String(!on)); unfold.setAttribute('aria-expanded', String(!on));
      rz.tabIndex = on ? -1 : 0; rz.setAttribute('aria-disabled', String(on));
      if (on) split.style.gridTemplateColumns = ''; else setW(store.get('wsListW'), false);
      store.set('wsListFolded', on);
      if (focus) (on ? unfold : fold).focus();
    }
    fold.addEventListener('click', function () { setFolded(true, true); });
    unfold.addEventListener('click', function () { setFolded(false, true); });
    rz.addEventListener('pointerdown', function (e) {
      if (split.classList.contains('is-list-collapsed')) return;
      e.preventDefault(); rz.setPointerCapture(e.pointerId);
      var x0 = e.clientX, w0 = curW();
      rz.classList.add('is-dragging'); document.body.classList.add('is-col-resizing');
      function move(ev) { setW(w0 + ev.clientX - x0, false); }
      function up() { rz.removeEventListener('pointermove', move); rz.removeEventListener('pointerup', up); rz.removeEventListener('pointercancel', up); rz.classList.remove('is-dragging'); document.body.classList.remove('is-col-resizing'); setW(curW(), true); }
      rz.addEventListener('pointermove', move); rz.addEventListener('pointerup', up); rz.addEventListener('pointercancel', up);
    });
    rz.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 64 : 16;
      if (e.key === 'ArrowLeft') { e.preventDefault(); setW(curW() - step, true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setW(curW() + step, true); }
      else if (e.key === 'Home') { e.preventDefault(); setW(MIN, true); }
      else if (e.key === 'End') { e.preventDefault(); setW(maxW(), true); }
    });
    rz.addEventListener('dblclick', function () { setW(null, true); });
    addEventListener('resize', function () { if (!split.classList.contains('is-list-collapsed') && store.get('wsListW') != null) setW(store.get('wsListW'), false); });
    setFolded(!!store.get('wsListFolded'), false);
  })();

  /* ── 부서 선택 팝업 — 인사현황 · 1안 orgPicker 와 같은 동작 ── */
  var dept = (function () {
    var input = $('#fDept'), openBtn = $('#fDeptOpen'), clearBtn = $('#fDeptClear');
    var dlg = $('#deptDialog'), rowsEl = $('#deptRows'), q = $('#deptQuery'), count = $('#deptCount');
    var value = null, pick = null, lst = DEPTS;
    var m = modal(dlg, { onClose: function () { openBtn.setAttribute('aria-expanded', 'false'); } });
    function render(code) {
      rowsEl.innerHTML = lst.map(function (d) {
        var on = !!(pick && pick.code === d.code);
        return '<div class="dept-row" role="row" tabindex="-1" data-code="' + d.code + '" aria-selected="' + on + '">' +
          '<span role="gridcell">' + d.code + '</span><span role="gridcell">' + esc(d.name) + (on ? '<i class="icon i-check" aria-hidden="true"></i>' : '') + '</span></div>';
      }).join('');
      count.textContent = '결과 ' + lst.length + '건';
      return focusRow(rowsEl, code);
    }
    function select(code) { pick = DEPTS.filter(function (d) { return d.code === code; })[0] || null; var f = render(code); if (f) f.focus(); }
    function open() { pick = value; q.value = ''; lst = DEPTS; render(); openBtn.setAttribute('aria-expanded', 'true'); m.open(openBtn, '#deptQuery'); }
    function set(d, silent) {
      value = d || null; input.value = value ? value.name : ''; input.title = value ? value.code + ' ' + value.name : ''; clearBtn.hidden = !value;
      if (!silent) changedCond();
    }
    function confirm() { if (pick) set(pick); m.close(); }
    openBtn.addEventListener('click', open);
    input.addEventListener('click', open);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); open(); } });
    clearBtn.addEventListener('click', function () { set(null); input.focus(); });
    $('#deptSearch').addEventListener('submit', function (e) {
      e.preventDefault(); var k = q.value.trim();
      lst = DEPTS.filter(function (d) { return !k || d.name.indexOf(k) >= 0 || d.code.indexOf(k) >= 0; }); render();
    });
    rowKeys(rowsEl, select, confirm);
    $$('[data-dept-cancel]', dlg).forEach(function (b) { b.addEventListener('click', m.close); });
    $('[data-dept-ok]', dlg).addEventListener('click', confirm);
    return { label: function () { return value ? value.name : ''; }, set: set };
  })();

  /* ── 사원명 조회 · 사원 선택 팝업 — 1안 empPicker 와 같은 동작 (Figma 1161:26489)
     직접 입력 + 돋보기로 팝업 · 필드 글자를 검색어로 가져옴 · 재직구분(자료에 재직만 있어 휴직/퇴직은 0건 — 1안과 같음) ── */
  var emp = (function () {
    var input = $('#w-name'), openBtn = $('#empOpen');
    var dlg = $('#empDialog'), rowsEl = $('#empRows'), q = $('#empQuery'), st = $('#empStatus'), count = $('#empCount');
    var pick = null, lst = WS;
    var m = modal(dlg, { onClose: function () { openBtn.setAttribute('aria-expanded', 'false'); } });
    function render(code) {
      rowsEl.innerHTML = lst.map(function (p) {
        var on = !!(pick && pick.code === p.code);
        return '<div class="dept-row" role="row" tabindex="-1" data-code="' + p.code + '" aria-selected="' + on + '">' +
          '<span role="gridcell">' + p.deptCode + '</span><span role="gridcell">' + esc(p.dept) + '</span><span role="gridcell">' + p.code + '</span><span role="gridcell">' + esc(p.name) + (on ? '<i class="icon i-check" aria-hidden="true"></i>' : '') + '</span></div>';
      }).join('');
      count.textContent = '결과 ' + lst.length + '건';
      return focusRow(rowsEl, code);
    }
    function search() {
      var k = q.value.trim(), s = st.value;
      lst = WS.filter(function (p) { return (s === '재직' || s === '전체') && (!k || p.name.indexOf(k) >= 0 || p.code.indexOf(k) >= 0); });
      render();
    }
    function select(code) { pick = WS.filter(function (p) { return p.code === code; })[0] || null; var f = render(code); if (f) f.focus(); }
    function open() {
      pick = WS.filter(function (p) { return p.code === input.getAttribute('data-code'); })[0] || null;
      q.value = input.value.trim(); st.value = '재직'; search();
      openBtn.setAttribute('aria-expanded', 'true'); m.open(openBtn, '#empQuery');
    }
    function set(p) {
      input.value = p ? p.name : ''; input.setAttribute('data-code', p ? p.code : '');
      input.title = p ? p.code + ' ' + p.name + ' (' + p.dept + ')' : '';
      changedCond();
    }
    function confirm() { if (pick) set(pick); m.close(); }
    openBtn.addEventListener('click', open);
    input.addEventListener('input', function () { input.setAttribute('data-code', ''); input.title = ''; });
    $('#empSearch').addEventListener('submit', function (e) { e.preventDefault(); search(); });
    rowKeys(rowsEl, select, confirm);
    $$('[data-emp-cancel]', dlg).forEach(function (b) { b.addEventListener('click', m.close); });
    $('[data-emp-ok]', dlg).addEventListener('click', confirm);
    return { clear: function () { input.value = ''; input.setAttribute('data-code', ''); input.title = ''; } };
  })();

  /* ── 조회 조건 · 적용 조건 칩 (1안과 같은 규칙 — '전체'처럼 걸러내지 않는 값은 칩으로 그리지 않는다) ── */
  var HIRE = ['1970-01-01', '2026-12-01'];
  var v = function (id) { return $(id).value; };
  function changedCond() { /* 1안의 '조회 필요' 표시는 2안 인사현황처럼 두지 않는다 — 값만 바뀜 */ }
  function conds() {
    var name = v('#w-name').trim(), hire = v('#w-hire-from') !== HIRE[0] || v('#w-hire-to') !== HIRE[1];
    return [].concat(v('#w-site') !== '전체' ? [['사업장', v('#w-site')]] : []).concat(dept.label() ? [['부서', dept.label()]] : [])
      .concat(v('#w-grade') !== '전체' ? [['직급', v('#w-grade')]] : []).concat(name ? [['사원명', name]] : [])
      .concat(v('#w-status') !== '전체' ? [['재직구분', v('#w-status')]] : []).concat(hire ? [['임용일', v('#w-hire-from') + ' ~ ' + v('#w-hire-to')]] : []);
  }
  var chipsBox = $('#appliedChips');
  function applied() {
    chipsBox.innerHTML = conds().map(function (c) {
      return '<li class="applied-chip" data-ds="chip">' + esc(c[0] + ' ' + c[1]) +
        '<button type="button" data-key="' + esc(c[0]) + '" aria-label="' + esc(c[0]) + ' 조건 해제"><i class="icon i-x" aria-hidden="true"></i></button></li>';
    }).join('');
    $('#clearAll').disabled = !chipsBox.children.length;
  }
  chipsBox.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-key]'); if (!b) return;
    var k = b.getAttribute('data-key'), li = b.parentNode, text = li.textContent;
    if (k === '사업장') $('#w-site').value = '전체';
    if (k === '부서') dept.set(null, true);
    if (k === '직급') $('#w-grade').value = '전체';
    if (k === '사원명') emp.clear();
    if (k === '재직구분') $('#w-status').value = '전체';
    if (k === '임용일') { $('#w-hire-from').value = HIRE[0]; $('#w-hire-to').value = HIRE[1]; }
    li.parentNode.removeChild(li);
    $('#clearAll').disabled = !chipsBox.children.length;
    var next = $('button[data-key]', chipsBox); (next || $('#w-site')).focus();
    toast('‘' + text + '’ 조건을 해제했습니다.');
  });
  $('#clearAll').addEventListener('click', function () {
    $('#w-site').value = '전체'; dept.set(null, true); $('#w-grade').value = '전체'; emp.clear(); $('#w-status').value = '전체';
    $('#w-hire-from').value = HIRE[0]; $('#w-hire-to').value = HIRE[1];
    applied(); $('#w-site').focus(); toast('적용 조건을 모두 해제했습니다.');
  });
  $('#resetBtn').addEventListener('click', function () {
    $('#w-site').value = '전체'; dept.set(null, true); $('#w-grade').value = '전체'; emp.clear(); $('#w-status').value = '재직';
    $('#w-hire-from').value = HIRE[0]; $('#w-hire-to').value = HIRE[1];
    toast('조회 조건을 처음 값으로 되돌렸습니다.');
  });
  var detailBtn = $('#detailBtn'), detailRow = $('#detailRow');
  detailBtn.addEventListener('click', function () { detailRow.hidden = !detailRow.hidden; detailBtn.setAttribute('aria-expanded', String(!detailRow.hidden)); });
  // 조회 — 버튼 처리 중 → 목록 위 로딩 → 완료 토스트 · 저장 안 한 변경이 있으면 먼저 묻는다 (1안과 같음)
  $('#searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('#queryBtn'), ov = $('#wsLoading'), sc = $('#wsScroll');
    var run = function () {
      var done = busy(btn, '조회 중'); ov.hidden = false; sc.setAttribute('aria-busy', 'true');
      setTimeout(function () { done(); ov.hidden = true; sc.removeAttribute('aria-busy'); applied(); toast('조회 완료 — 267건이 조회되었습니다.'); }, reduce ? 50 : 900);
    };
    if (dirty.value) confirmLeave(run); else run();
  });

  applied();
  syncOt();
  $$('[data-time]').forEach(validate);
  update();
})();
