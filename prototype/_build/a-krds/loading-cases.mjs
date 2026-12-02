#!/usr/bin/env node
/**
 * 로딩 표시 케이스 비교 (KRDS 스피너 3안) — node prototype/_build/a-krds/loading-cases.mjs
 *
 * prototype/a-krds/hr-status.html 을 바탕으로 '조회' 그리드 오버레이 카드 안의 스피너만 바꾼 화면 3개를 만들고,
 * 비교 페이지(loading/index.html · 응답 시간 선택 + 세 안 동시에 조회 + 카드 1:1 확대 + Figma 노드 링크 + 축소 미리보기)를 만든다.
 * 원본 화면이 바뀌면 다시 돌린다. 동작은 a-krds/loading/loading-case.js · 스피너 모양은 loading-case.css.
 *
 * 방식(그리드 본문 위 Scrim + 가운데 카드)과 문구 "조회 중입니다…" 는 확정안 345:14426 그대로.
 * 근거: KRDS 스피너 https://www.krds.go.kr/html/site/component/component_07_02.html — KRDS 로딩 시각 규정은 도넛형 스피너뿐
 *       (경로 + 식별자 · 0도에서 시계 방향 · 콘텐츠 영역은 큰 크기 · 1초 미만이면 쓰지 않음 · aria-live polite · 대비 3:1 이상)
 * 원본: Figma wDJDQTBnDTp5gKcqx7Yo86 · 02 Components 'Loading · KRDS 스피너 3안 (비교)' 849:949
 *       컴포넌트 Feedback › Spinner · KRDS 847:952 · Loading Card 841:29865 · 변수 semantic spinner/*
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../a-krds");
const FIGMA = "https://www.figma.com/design/wDJDQTBnDTp5gKcqx7Yo86/ALL?node-id=";
const fig = (id) => FIGMA + id.replace(":", "-");
const SECTION = "849:949";

const CASES = [
  {
    file: "01-thick.html", no: "1안", id: "1", style: "1", name: "굵은 링", node: "849:956", comp: "847:953",
    desc: "48 · 선 6 · 식별자 1/4 · 브랜드색(경로 primary/500 · 식별자 primary/950). 문구 아래, 카드 폭 200.",
    pro: "가장 잘 보임 · 브랜드색", con: "식별자가 경로보다 어두워 지금 스피너와 인상이 다름 (KRDS 대비 3:1 때문)",
    contrast: "라이트 3.7 · 4.0 / 다크 3.4 · 3.6",
  },
  {
    file: "02-thin.html", no: "2안", id: "2", style: "2", name: "가는 링", node: "849:1788", comp: "847:958",
    desc: "40 · 선 3 · 식별자 3/4 · 무채색(경로 gray/42 · 식별자 gray/92, 다크는 흰색). 문구 아래, 카드 폭 200.",
    pro: "차분함 · 대비 여유가 가장 큼", con: "브랜드색이 없어 다른 회색 요소와 비슷해 보일 수 있음",
    contrast: "라이트 3.4 · 5.3 / 다크 3.5 · 5.0",
  },
  {
    file: "03-row.html", no: "3안", id: "3", style: "3", name: "가로 반 호", node: "849:2620", comp: "847:963",
    desc: "40 · 선 4 · 식별자 1/2 · 브랜드색. 스피너 왼쪽 · 문구 오른쪽, 내용 폭.",
    pro: "가리는 높이가 가장 작음", con: "식별자가 길어 도는 느낌이 약함",
    contrast: "라이트 3.7 · 4.0 / 다크 3.4 · 3.6",
  },
  {
    file: "04-skeleton.html", no: "4안", id: "4", style: "4", name: "스켈레톤", badge: "KRDS 밖",
    desc: "오버레이(Scrim + 카드) 없이 그리드 본문 행을 막대로 바꿈. 헤더 · 툴바 · 페이징은 그대로, 행 막대 폭 3종(56 · 72 · 88%) · 높이 12 · 1.2초 깜빡임.",
    pro: "표 구조가 그대로 보여 무엇이 올지 예상됨 · 화면을 덮지 않음",
    con: "KRDS 에 스켈레톤 규정이 없음(스피너 페이지에도 언급 없음) · 막대가 연해 '불러오는 중'이 눈에 덜 띔 → 화면 낭독기용 상태 문구로 보완",
    contrastRow: "막대 bg/border-default ↔ 셀 bg/surface — 장식 요소(의미는 상태 문구로 전달)라 비텍스트 3:1 대상 아님",
  },
];
// 예전 케이스 파일 정리
for (const f of ["01-button.html", "02-overlay.html", "03-skeleton.html", "01-a-vertical.html", "02-b-chip.html", "03-c-dark.html"]) { const p = join(OUT, "loading", f); if (existsSync(p)) rmSync(p); }
// q = 미리보기 주소 값. hold = 끝나지 않는 조회(처음 열 때 기본) · ms = 응답 시간 후 결과
const MS = [
  { q: "hold=1", label: "계속", note: "끝나지 않음" },
  { ms: 600, label: "0.6초", note: "1초 미만 — KRDS: 스피너 안 씀" },
  { ms: 2000, label: "2초", note: "기본" },
  { ms: 5000, label: "5초", note: "오래 걸림" },
];

const qOf = (m) => m.q || "ms=" + m.ms;
const START = "hold=1&auto=1"; // 처음 열 때: 바로 조회 시작 · 끝나지 않음
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- 1. 케이스 화면 ---------- */
mkdirSync(join(OUT, "loading"), { recursive: true });
const src = readFileSync(join(OUT, "hr-status.html"), "utf8");
for (const c of CASES) {
  let html = src
    .replace(/<html([^>]*)>/, (_, a) => `<html${a} data-loading-style="${c.style}">`)
    .replace(/<head>\r?\n/, `<head>\n<base href="../">\n`)
    .replace(/<title>[^<]*<\/title>/, `<title>로딩 ${c.no} ${esc(c.name)} · ALL# 2.0 프로토타입</title>`)
    .replace(/<\/head>/, `<link rel="stylesheet" href="loading/loading-case.css">\n</head>`)
    .replace(/(<script src="assets\/data\.js"><\/script>)/, `<script src="loading/loading-case.js"></script>\n$1`);
  for (const must of ["loading/loading-case.js", "loading/loading-case.css", "<base href", "data-loading-style", 'id="gridLoading"', 'id="queryBtn"', 'id="searchForm"'])
    if (!html.includes(must)) throw new Error(`${c.file}: hr-status.html 구조가 바뀜 — '${must}' 없음`);
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- 자동 생성 — 직접 고치지 말 것. 원본: hr-status.html + _build/a-krds/loading-cases.mjs (로딩 ${c.no} ${c.name}) -->`);
  writeFileSync(join(OUT, "loading", c.file), html);
}

/* ---------- 2. 비교 페이지 ---------- */
const card = (c) => `    <section class="card" id="case-${c.id}">
      <header class="card-head">
        <div class="title">
          <h2><span class="no">${c.no}</span>${esc(c.name)}${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h2>
          <p class="desc">${esc(c.desc)}</p>
        </div>
        <a class="open" data-case href="${c.file}?${START}" target="_blank" rel="noopener">프로토타입 열기 ↗</a>
      </header>
      <div class="rows">
        <p class="row"><b>장점</b><span>${esc(c.pro)}</span></p>
        <p class="row"><b>주의</b><span>${esc(c.con)}</span></p>
        <p class="row"><b>대비</b><span>${c.contrastRow ? esc(c.contrastRow) : `배경↔경로 · 경로↔식별자 ${esc(c.contrast)} (KRDS 3:1 이상)`}</span></p>
        <p class="row"><b>프로토타입</b>${MS.map((m) => `<a href="${c.file}?${qOf(m)}&auto=1" target="_blank" rel="noopener">${m.label}</a>`).join("")}<a href="${c.file}" target="_blank" rel="noopener">직접 조회</a><a href="${c.file}?mode=dark" target="_blank" rel="noopener">다크 모드</a></p>
        <p class="row"><b>Figma</b>${c.node ? `<a class="fig-sec" href="${fig(c.node)}" target="_blank" rel="noopener">${c.no} ${esc(c.name)}</a><a href="${fig(c.comp)}" target="_blank" rel="noopener">Loading Card · ${c.no} ${esc(c.name)}</a>` : "<span>아직 없음 (HTML 케이스만)</span>"}</p>
      </div>
      <div class="zoom" aria-hidden="true"><iframe data-src="${c.file}" src="${c.file}?${START}" title="로딩 ${c.no} 카드 확대" tabindex="-1"></iframe></div>
      <div class="frame"><iframe data-src="${c.file}" src="${c.file}?${START}" title="로딩 ${c.no} ${esc(c.name)} 미리보기" tabindex="-1"></iframe></div>
    </section>`;

const index = `<!doctype html>
<!-- 자동 생성 — 직접 고치지 말 것. 원본: _build/a-krds/loading-cases.mjs -->
<html lang="ko" data-dhx-theme="trust-blue" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>로딩 표시 케이스 · ALL# 2.0 프로토타입 (1안 KRDS)</title>
<link rel="stylesheet" href="../assets/fonts.css">
<link rel="stylesheet" href="../assets/tokens.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--allsharp-bg-canvas); color: var(--allsharp-text-primary); font-family: var(--allsharp-font-family); font-size: var(--allsharp-font-body-size); line-height: var(--allsharp-font-body-line); }
  main { max-width: 1280px; margin: 0 auto; padding: 40px 24px 64px; }
  .back { color: var(--allsharp-text-link); font-size: var(--allsharp-font-body-s-size); }
  h1 { margin: var(--allsharp-space-2) 0; font-size: 24px; line-height: 32px; }
  .lead { margin: 0; color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); }
  .rules { margin: var(--allsharp-space-3) 0 0; padding-left: 20px; color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); }
  .rules a { color: var(--allsharp-text-link); }
  .control { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: var(--allsharp-space-3); margin: var(--allsharp-space-5) 0 0; padding: var(--allsharp-space-3) var(--allsharp-space-4); background: var(--allsharp-bg-surface); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-card); box-shadow: var(--allsharp-shadow-e2); }
  .control-label { color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); font-weight: var(--allsharp-font-body-s-strong-weight); }
  .seg { display: inline-flex; border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-control); overflow: hidden; }
  .seg label { position: relative; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 var(--allsharp-space-3); font-size: var(--allsharp-font-body-s-size); cursor: pointer; }
  .seg label + label { border-left: 1px solid var(--allsharp-border-default); }
  .seg input { position: absolute; opacity: 0; }
  .seg small { color: var(--allsharp-text-tertiary); font-size: var(--allsharp-font-caption-size); }
  .seg label:has(input:checked) { background: var(--allsharp-action-primary-subtle); color: var(--allsharp-text-link); font-weight: var(--allsharp-font-body-s-strong-weight); }
  .seg label:has(input:focus-visible) { outline: 2px solid var(--allsharp-border-focus); outline-offset: -2px; }
  .spacer { flex: 1; }
  .run { display: inline-flex; align-items: center; height: 36px; padding: 0 var(--allsharp-space-4); border: 0; border-radius: var(--allsharp-radius-control); background: var(--allsharp-action-primary); color: var(--allsharp-text-on-primary); font: inherit; font-weight: var(--allsharp-font-body-strong-weight); cursor: pointer; }
  .run:hover { background: var(--allsharp-action-primary-hover); }
  .run:focus-visible { outline: 2px solid var(--allsharp-border-focus); outline-offset: 2px; }
  .toc { display: flex; flex-wrap: wrap; gap: var(--allsharp-space-2); margin: var(--allsharp-space-4) 0 0; padding: 0; list-style: none; }
  .toc a { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 var(--allsharp-space-3); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-pill); background: var(--allsharp-bg-surface); color: var(--allsharp-text-primary); font-size: var(--allsharp-font-body-s-size); text-decoration: none; }
  .toc a:hover { border-color: var(--allsharp-action-primary); color: var(--allsharp-text-link); }
  .toc b { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .grid { display: grid; gap: var(--allsharp-space-5); margin-top: var(--allsharp-space-5); }
  .card { background: var(--allsharp-bg-surface); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-card); overflow: hidden; scroll-margin-top: 80px; }
  .card-head { display: flex; align-items: flex-start; gap: var(--allsharp-space-4); padding: var(--allsharp-space-4) 20px var(--allsharp-space-3); }
  .title { flex: 1; min-width: 0; }
  h2 { display: flex; flex-wrap: wrap; align-items: center; gap: var(--allsharp-space-2); margin: 0; font-size: var(--allsharp-font-h2-size); line-height: var(--allsharp-font-h2-line); }
  .no { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .badge { padding: 0 6px; border-radius: var(--allsharp-radius-xs); background: var(--allsharp-action-primary-subtle); color: var(--allsharp-text-link); font-size: var(--allsharp-font-caption-size); line-height: 20px; font-weight: 600; }
  .desc { margin: 4px 0 0; font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); color: var(--allsharp-text-secondary); }
  .open { flex: none; display: inline-flex; align-items: center; height: 36px; padding: 0 var(--allsharp-space-4); border-radius: var(--allsharp-radius-control); background: var(--allsharp-action-primary); color: var(--allsharp-text-on-primary); font-weight: var(--allsharp-font-body-strong-weight); text-decoration: none; white-space: nowrap; }
  .open:hover { background: var(--allsharp-action-primary-hover); }
  .rows { padding: 0 20px var(--allsharp-space-3); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px var(--allsharp-space-3); margin: 0; padding: 6px 0; border-top: 1px solid var(--allsharp-border-default); font-size: var(--allsharp-font-body-s-size); }
  .row b { width: 72px; flex: none; color: var(--allsharp-text-tertiary); font-weight: 600; }
  .row a { color: var(--allsharp-text-link); }
  .row .fig-sec { font-weight: 600; }
  a:focus-visible { outline: 2px solid var(--allsharp-border-focus); outline-offset: 2px; border-radius: var(--allsharp-radius-xs); }
  /* 확대: 1920 화면의 로딩 카드 둘레만 1:1 로 (카드 가운데 x 1080 · y 720 — Playwright 측정 · 화면이 바뀌면 다시 잰다) */
  .zoom { position: relative; height: 200px; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); background: var(--allsharp-bg-canvas); }
  .zoom iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; pointer-events: none; }
  .frame { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); }
  .frame iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; transform-origin: 0 0; pointer-events: none; }
  @media (max-width: 600px) {
    main { padding: 32px 16px 48px; }
    .control { position: static; }
    .card-head { flex-direction: column; padding: var(--allsharp-space-4); }
    .rows { padding: 0 var(--allsharp-space-4) var(--allsharp-space-3); }
    .row b { width: 100%; }
  }
</style>
</head>
<body>
<main>
  <a class="back" href="../index.html">← 화면 목록</a>
  <h1>로딩 표시 케이스 비교 — KRDS 스피너 3안 + 스켈레톤</h1>
  <p class="lead">인사현황(재직기준일) '조회'의 그리드 영역 오버레이는 그대로 두고, 카드 안 스피너만 KRDS 규정에 맞춰 바꾼 1~3안과, 오버레이 대신 그리드 행을 스켈레톤으로 바꾼 4안입니다. 처음 열면 네 안이 함께 조회를 시작해 로딩 상태로 계속 머뭅니다. 응답 시간을 바꾸면 그 시간으로 바로 다시 조회하고, [모두 다시 조회]로 같은 조건을 반복합니다. 카드 1:1 확대 띠와 아래 미리보기(1920×1080 축소)가 함께 움직입니다.</p>
  <ul class="rules">
    <li>공통 (<a href="https://www.krds.go.kr/html/site/component/component_07_02.html" target="_blank" rel="noopener">KRDS 스피너</a>) — 로딩 시각 규정은 도넛형 스피너뿐 · 경로 + 식별자, 0도에서 시계 방향 무한 회전 · 콘텐츠 영역은 큰 크기 · 1초 미만이면 쓰지 않음 · 한 번에 하나 · 시작과 끝을 aria-live="polite" 로 알림</li>
    <li>배경↔경로 · 경로↔식별자 대비 3:1 이상 — 현재 확정 스피너는 경로가 너무 연해 약 1.1:1 로 미달이라 세 안 모두 색을 새로 맞춤 (Figma 변수 spinner/*)</li>
    <li>문구 '조회 중입니다…'와 Scrim은 1~3안 같음</li>
    <li>4안 스켈레톤 — KRDS 에 스켈레톤 규정이 없어 스피너 규정(1초 미만이면 안 씀 · 시작과 끝을 polite 로 알림)을 그대로 적용. '조회 중입니다…'는 화면 낭독기로만 읽힘</li>
    <li>0.6초를 고르면 네 안 모두 버튼 문구만 '조회 중'으로 바뀌고 오버레이는 나오지 않습니다</li>
    <li>끝나면 네 안 모두 '조회 완료' 토스트 (현재 화면과 같음)</li>
  </ul>
  <div class="control" role="group" aria-label="비교 조작">
    <span class="control-label" id="msLabel">응답 시간</span>
    <div class="seg" role="radiogroup" aria-labelledby="msLabel">
${MS.map((m) => `      <label><input type="radio" name="ms" value="${qOf(m)}"${m.q ? " checked" : ""}>${m.label}<small>${m.note}</small></label>`).join("\n")}
    </div>
    <span class="spacer"></span>
    <button type="button" class="run" id="runAll">모두 다시 조회</button>
  </div>
  <ul class="toc">
${CASES.map((c) => `    <li><a href="#case-${c.id}"><b>${c.no}</b>${esc(c.name)}</a></li>`).join("\n")}
    <li><a href="${fig(SECTION)}" target="_blank" rel="noopener"><b>Figma</b>KRDS 스피너 3안 섹션 ↗</a></li>
    <li><a href="${fig("847:952")}" target="_blank" rel="noopener"><b>Figma</b>Spinner · KRDS 컴포넌트 ↗</a></li>
  </ul>
  <div class="grid">
${CASES.map(card).join("\n")}
  </div>
</main>
<script>
  // 미리보기 축소 (1920 → 카드 폭)
  var CX = 1080, CY = 720;
  var fit = function () {
    document.querySelectorAll(".frame").forEach(function (f) { f.querySelector("iframe").style.transform = "scale(" + f.clientWidth / 1920 + ")"; });
    document.querySelectorAll(".zoom").forEach(function (z) { z.querySelector("iframe").style.transform = "translate(" + (z.clientWidth / 2 - CX) + "px, " + (z.clientHeight / 2 - CY) + "px)"; });
  };
  addEventListener("resize", fit); fit();
  // 응답 시간 · 다시 조회 — 미리보기를 새 주소(?hold=1 | ?ms=…  &auto=1)로 다시 연다. 진행 중이던 조회도 끊고 바로 반영된다
  var q = function () { return document.querySelector('input[name="ms"]:checked').value; };
  var apply = function () {
    var v = q(), t = Date.now();
    document.querySelectorAll("iframe[data-src]").forEach(function (f) { f.src = f.dataset.src + "?" + v + "&auto=1&t=" + t; });
    document.querySelectorAll("a[data-case]").forEach(function (a) { a.href = a.getAttribute("href").split("?")[0] + "?" + v + "&auto=1"; });
  };
  document.querySelectorAll('input[name="ms"]').forEach(function (r) { r.addEventListener("change", apply); });
  document.getElementById("runAll").addEventListener("click", apply);
</script>
</body>
</html>
`;
writeFileSync(join(OUT, "loading", "index.html"), index);
console.log("loading cases:", CASES.map((c) => c.file).join(", "), "+ index.html");
