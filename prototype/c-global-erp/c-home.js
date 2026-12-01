/* ALL# 2.0 · 3안 (해외 ERP) · 01 홈 — 화면 동작
 * 마크업: home.html (Figma 2125:4484 그대로) · 이 파일은 동작만 붙인다 (마크업을 다시 쓰지 않는다)
 * 인터랙션 정의: design/00-spec/screens.json home
 *   home-1 근태 버튼 (11-B) · home-2 KPI 카드 (신규) · home-3 위젯 갱신 (09-A 응용)
 *   home-4 Ctrl+K · home-5 ALL#_i 는 공통 proto.js 가 처리
 * 서버 호출 없음 — 처리는 setTimeout 으로 흉내 */
(function () {
  'use strict';
  var page = document.querySelector('.page.c3-home');
  if (!page) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var UI = window.ProtoUI || {};
  var reduce = !!UI.reduce;
  var toast = UI.toast || function () {};
  var wait = function (ms, fn) { return setTimeout(fn, reduce ? 0 : ms); };

  /* ---------- 주제 탭 (재무회계만 Figma 위젯이 있다) ---------- */
  var tabs = $$('.c3-tab', page);
  var finance = $('#c3PanelFinance'), empty = $('#c3PanelEmpty');
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    var isFinance = tab.id === 'c3TabFinance';
    finance.hidden = !isFinance;
    empty.hidden = isFinance;
    if (!isFinance) {
      $('#c3EmptyTopic').textContent = tab.firstChild.textContent.trim();
      empty.setAttribute('aria-labelledby', tab.id);
    }
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      selectTab(tabs[(n + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- home-2 KPI 카드 — 누르면 카드 강조 (이동 화면 없음) ---------- */
  $$('.c3-kpi', page).forEach(function (card) {
    card.setAttribute('aria-pressed', 'false');
    card.addEventListener('click', function () {
      $$('.c3-kpi', page).forEach(function (o) { o.classList.toggle('is-active', o === card); o.setAttribute('aria-pressed', String(o === card)); });
    });
  });

  /* ---------- home-1 근태 — 처리 중 → 기록 시각 → 토스트 ----------
   * 상태: 출근 전 → 근무중 → (외출중 ↔ 근무중) → 퇴근 · 기록 시각은 1안과 같은 시연 값
   * 버튼: Figma 3안 Card/근태 · 출퇴근(2169:732) — 출근·퇴근·익일퇴근 / 외출·복귀 (초기화 버튼 없음)
   * 익일퇴근: 근무중에만 누를 수 있음(주 버튼 아님) · 누르면 퇴근 상태 · 시각은 자정을 넘긴 값 */
  var att = $('.c3-att', page);
  var DEMO = { 출근: '08:52:00', 외출: '13:10:00', 복귀: '14:02:00', 퇴근: '18:05:00', 익일퇴근: '01:20:00' };
  var STATE = {
    before: { label: '출근 전', chip: 'is-neutral' },
    working: { label: '근무중', chip: 'is-success' },
    away: { label: '외출중', chip: 'is-warning' },
    done: { label: '퇴근', chip: 'is-info' },
  };
  var rec = { 출근: DEMO.출근 };
  function stateOf() {
    if (!rec.출근) return 'before';
    if (rec.퇴근 || rec.익일퇴근) return 'done';
    if (rec.외출 && !rec.복귀) return 'away';
    return 'working';
  }
  // 버튼 모양: primary(다음 할 일) · recorded(기록됨) · enabled · disabled
  function buttonStates(s) {
    if (s === 'before') return { 출근: 'primary', 퇴근: 'disabled', 익일퇴근: 'disabled', 외출: 'disabled', 복귀: 'disabled' };
    if (s === 'working') return { 출근: 'recorded', 퇴근: 'primary', 익일퇴근: 'enabled', 외출: rec.복귀 ? 'recorded' : 'enabled', 복귀: rec.복귀 ? 'recorded' : 'disabled' };
    if (s === 'away') return { 출근: 'recorded', 퇴근: 'disabled', 익일퇴근: 'disabled', 외출: 'recorded', 복귀: 'primary' };
    return { 출근: 'recorded', 퇴근: rec.퇴근 ? 'recorded' : 'disabled', 익일퇴근: rec.익일퇴근 ? 'recorded' : 'disabled', 외출: rec.외출 ? 'recorded' : 'disabled', 복귀: rec.복귀 ? 'recorded' : 'disabled' };
  }
  $$('[data-att]', att).forEach(function (b) {
    // 글자를 span 으로 감싸 처리 중 문구로 바꿀 수 있게 한다
    var text = b.lastChild;
    if (text && text.nodeType === 3) { var s = document.createElement('span'); s.className = 'c3-att-label'; s.textContent = text.textContent; b.replaceChild(s, text); }
  });
  function sec(t) { var p = t.split(':'); return +p[0] * 3600 + +p[1] * 60 + +p[2]; }
  function hm(v) { var m = Math.floor(v / 60); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  function renderAtt() {
    var s = stateOf(), st = STATE[s], map = buttonStates(s);
    var chip = $('#c3AttBadge');
    chip.className = 'c3-chip ' + st.chip;
    $('.c3-successDot', chip).hidden = s !== 'working';
    $('#attBadge').textContent = st.label;
    // 큰 시각·캡션 = Figma 2169:732 변형: 출근 전·근무중·외출중=출근 시각, 퇴근=퇴근 시각 · 근무 시간(외출 시간 제외)
    //  익일퇴근 = 익일퇴근 시각 · 캡션 '익일퇴근 · 근무 h:mm'(Figma 상태=익일퇴근 · 자정 넘김 +24시간)
    var endK = rec.익일퇴근 ? '익일퇴근' : '퇴근', endS = s === 'done' ? sec(rec[endK]) + (endK === '익일퇴근' ? 86400 : 0) : 0;
    $('#c3AttTime').textContent = s === 'done' ? rec[endK] : (rec.출근 || '--:--:--');
    $('#c3AttCaption').textContent = s === 'before' ? '출근 시각' : s === 'working' ? '출근 시각 · 정상 근무'
      : s === 'away' ? '출근 시각 · 근무 ' + hm(sec(rec.외출) - sec(rec.출근))
      : (endK === '익일퇴근' ? '익일퇴근' : '퇴근 시각') + ' · 근무 ' + hm(endS - sec(rec.출근) - (rec.외출 && rec.복귀 ? sec(rec.복귀) - sec(rec.외출) : 0));
    Object.keys(map).forEach(function (k) {
      var b = $('[data-att="' + k + '"]', att), m = map[k];
      b.classList.remove('is-primary', 'is-subtle');
      b.disabled = m === 'disabled' || m === 'recorded';
      if (m === 'primary') b.classList.add('is-primary');
      if (m === 'recorded') b.classList.add('is-subtle'); // 기록됨 = Figma 출근 버튼과 같은 연한 파랑
      if (m === 'recorded') b.setAttribute('aria-label', k + ' (기록됨 ' + rec[k] + ')'); else b.removeAttribute('aria-label');
    });
  }
  /* 마이크로 인터랙션 (1안·2안과 같은 흐름)
   * 호버 = 아이콘 의미 동작 1회(끝까지 재생) · 누름 = 누른 자리 물결 · 기록 후 = 아이콘 튀어오름 + 다음 차례 버튼 빛 2회 */
  var ixOff = function (b) { return !b || b.disabled || b.classList.contains('is-loading') || reduce; };
  att.addEventListener('pointerover', function (e) {
    var b = e.target.closest('[data-att]'); if (ixOff(b) || b.contains(e.relatedTarget) || b.classList.contains('is-hover')) return;
    b.classList.add('is-hover');
    setTimeout(function () { b.classList.remove('is-hover'); }, 720);
  });
  att.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-att]'); if (ixOff(b)) return;
    var r = b.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1, rp = document.createElement('span');
    rp.className = 'ix-ripple'; rp.setAttribute('aria-hidden', 'true');
    rp.style.setProperty('--rx', (e.clientX - r.left) / z + 'px'); rp.style.setProperty('--ry', (e.clientY - r.top) / z + 'px');
    b.appendChild(rp); setTimeout(function () { rp.remove(); }, 700);
  });
  function flash(el, cls, ms) {
    if (!el || reduce) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
  }
  att.addEventListener('click', function (e) {
    var b = e.target.closest('[data-att]');
    if (!b || b.disabled || b.classList.contains('is-loading')) return;
    var k = b.getAttribute('data-att'), lab = $('.c3-att-label', b), prev = lab.textContent;
    b.classList.add('is-loading'); b.setAttribute('aria-busy', 'true');
    var spin = document.createElement('i'); spin.className = 'icon i-loader-circle c3-att-spin'; spin.setAttribute('aria-hidden', 'true'); b.insertBefore(spin, lab);
    lab.textContent = k + ' 중';
    wait(600, function () {
      b.classList.remove('is-loading'); b.removeAttribute('aria-busy'); lab.textContent = prev; spin.remove();
      rec[k] = DEMO[k];
      renderAtt();
      flash(b, 'is-done', 650);
      $$('.c3-att-btn.is-primary', att).forEach(function (n) { flash(n, 'is-cue', 2250); });
      toast(k + ' 처리되었습니다', k + ' 시각 ' + rec[k]);
      var next = $('.c3-att-btn.is-primary', att);
      if (next && (document.activeElement === b || b.disabled)) next.focus();
    });
  });
  renderAtt();

  /* ---------- home-3 위젯 갱신 — 스켈레톤 → 값 갱신, 바뀐 숫자만 1회 강조 ----------
   * 두 번 누르기 또는 포커스 후 R. 시연용으로 두 묶음 값을 번갈아 보여 준다 (합계 59건 유지) */
  var pipe = $('#c3Pipeline');
  var SETS = [[12, 17, 20, 10], [11, 18, 20, 10]], setIdx = 0;
  var FILL = 2.27; // Figma 단계 막대 길이 = 비율 × 2.27 (20% → 56/124)
  function refreshPipe() {
    if (pipe.classList.contains('is-refreshing')) return;
    pipe.classList.add('is-refreshing'); pipe.setAttribute('aria-busy', 'true');
    wait(700, function () {
      setIdx = (setIdx + 1) % SETS.length;
      var vals = SETS[setIdx], total = vals.reduce(function (a, b) { return a + b; }, 0), changed = 0;
      vals.forEach(function (v, i) {
        var b = $('[data-stage="' + i + '"]', pipe), em = $('[data-stage-rate="' + i + '"]', pipe);
        var rate = Math.round(v / total * 100);
        if (b.textContent !== String(v)) { b.textContent = v; flash(b); changed++; }
        if (em.textContent !== rate + '%') { em.textContent = rate + '%'; flash(em); }
        $$('.c3-stage', pipe)[i].querySelector('.c3-progress i').style.setProperty('--c3-fill', Math.min(100, rate * FILL) + '%');
      });
      $('[data-stage-total]', pipe).textContent = total;
      pipe.classList.remove('is-refreshing'); pipe.removeAttribute('aria-busy');
      toast('지출진행 대기현황을 갱신했습니다', changed ? '바뀐 단계 ' + changed + '곳' : '바뀐 값 없음', 'info');
    });
  }
  function flash(el) { el.classList.remove('c3-changed'); void el.offsetWidth; el.classList.add('c3-changed'); }
  pipe.addEventListener('dblclick', function (e) { if (!e.target.closest('button')) refreshPipe(); });
  pipe.addEventListener('keydown', function (e) { if (e.target === pipe && (e.key === 'r' || e.key === 'R')) { e.preventDefault(); refreshPipe(); } });
  $('[data-c3-expense]', pipe).addEventListener('click', function () { toast('지출진행 화면은 아직 없습니다', '프로토타입 범위: 홈', 'info'); });

  /* ---------- 월별 지출현황 — 월별 · 분기 전환 (막대 높이는 Figma 값, 분기 = 월 막대 평균) ---------- */
  var chart = $('.c3-bar-chart', page), bars = $('#c3Bars'), monthHtml = bars.innerHTML;
  var QUARTER = '<span class="c3-month c3-q1"><i></i><b></b><span>1분기</span></span>' +
    '<span class="c3-month c3-q2"><i></i><b></b><span>2분기</span></span>' +
    '<span class="c3-month c3-q3"><i></i><b></b><span>3분기</span></span>' +
    '<span class="c3-month c3-q4 is-current"><i></i><b></b><span>4분기</span></span>';
  $$('.c3-segment button', page).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var q = btn.textContent.trim() === '분기';
      $$('.c3-segment button', page).forEach(function (o) { o.setAttribute('aria-pressed', String(o === btn)); });
      bars.classList.toggle('is-quarter', q);
      chart.classList.toggle('is-quarter', q);
      bars.innerHTML = q ? QUARTER : monthHtml;
      chart.setAttribute('aria-label', '2025년과 2026년 ' + (q ? '분기별' : '월별') + ' 지출 비교 막대 차트');
    });
  });
  /* ---------- 첫 진입 — 숫자 0 → 값 (09-A 롤링 숫자 응용) · 막대 · 곡선은 c-home.css 의 첫 진입 모션 ----------
   * 쉼표 · 소수 자리 · 앞의 + · 뒤의 % 는 원래 글자 모양 그대로 유지. 움직임 줄이기 설정이면 건너뜀 */
  function countUp(el, delay) {
    var node = Array.prototype.find.call(el.childNodes, function (n) { return n.nodeType === 3 && /\d/.test(n.textContent); });
    if (!node) return;
    var m = node.textContent.match(/^(\s*[+]?)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m) return;
    var target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1;
    var fmt = function (v) { var t = v.toFixed(dec); return comma ? Number(t).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : t; };
    var dur = 900, start = null;
    node.textContent = m[1] + fmt(0) + m[3];
    function step(now) {
      if (start === null) start = now + delay;
      var t = Math.min(1, Math.max(0, (now - start) / dur)), e = 1 - Math.pow(1 - t, 3);
      node.textContent = m[1] + fmt(target * e) + m[3];
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduce) {
    [['.c3-kpi-value b', 0, 80], ['.c3-stage-value b', 150, 80], ['.c3-stage-value em', 150, 80], ['[data-stage-total]', 150, 0],
     ['.c3-budget-rate > b', 250, 0], ['.c3-budget-summary b', 250, 0], ['.c3-budget-value b', 300, 80], ['.c3-cash-metric b', 400, 80]]
      .forEach(function (g) { $$(g[0], page).forEach(function (el, i) { countUp(el, g[1] + i * g[2]); }); });
  }

  /* ---------- 위젯 관리 (2안 b-commercial-erp 위젯 관리와 같은 기능 · 위젯 표시/숨김) ----------
   * KRDS 모달(component_04_05): 열면 첫 체크박스로 초점 · 패널 안에서만 Tab 이동 · Esc/취소/닫기/딤 = 적용 안 함
   * 닫으면 위젯 관리 버튼으로 초점 · 저장은 이 브라우저(localStorage) — 2안과 같다 */
  (function () {
    var btn = $('#c3WidgetBtn'), panel = $('#c3WidgetPanel'), scrim = $('#c3WidgetScrim');
    if (!btn || !panel || !scrim) return;
    var KEY = 'allsharp.c.hiddenWidgets';
    var hidden = [];
    try { hidden = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { hidden = []; }
    var checks = $$('#c3WpList input', panel);
    function apply() {
      $$('[data-widget]', page).forEach(function (w) { w.hidden = hidden.indexOf(w.getAttribute('data-widget')) >= 0; });
      $$('.c3-column', page).forEach(function (c) { c.hidden = !$$('.c3-card', c).some(function (w) { return !w.hidden; }); });
    }
    function open() {
      checks.forEach(function (c) { c.checked = hidden.indexOf(c.value) < 0; });
      panel.hidden = false; scrim.hidden = false; btn.setAttribute('aria-expanded', 'true');
      checks[0].focus();
    }
    function close(save) {
      if (save) {
        hidden = checks.filter(function (c) { return !c.checked; }).map(function (c) { return c.value; });
        try { localStorage.setItem(KEY, JSON.stringify(hidden)); } catch (e) { /* 저장 못 해도 화면은 동작 */ }
        apply();
        toast('위젯 구성을 적용했습니다.', '', 'success');
      }
      panel.hidden = true; scrim.hidden = true; btn.setAttribute('aria-expanded', 'false');
      btn.focus();
    }
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', open);
    $('#c3WpClose').addEventListener('click', function () { close(false); });
    $('#c3WpCancel').addEventListener('click', function () { close(false); });
    $('#c3WpApply').addEventListener('click', function () { close(true); });
    $('#c3WpReset').addEventListener('click', function () { checks.forEach(function (c) { c.checked = true; }); });
    scrim.addEventListener('click', function () { close(false); });
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); return; }
      if (e.key !== 'Tab') return;
      var f = $$('button, input', panel), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    apply();
  })();
})();

