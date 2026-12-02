#!/usr/bin/env node
/**
 * 메뉴 드로어 새 창 열기 케이스 — node prototype/_build/a-krds/newwin-cases.mjs
 *
 * prototype/a-krds/home.html 을 바탕으로 메뉴 드로어에 새 창 컨트롤만 붙인 화면을 케이스마다 만들고,
 * 바로가기 목록(newwin/index.html · Figma 노드 링크 + 드로어 영역 미리보기)을 만든다.
 * home.html 이 바뀌면 다시 돌린다. 케이스 모양은 a-krds/newwin/newwin-case.css · newwin-case.js.
 *
 * 원본: Figma wDJDQTBnDTp5gKcqx7Yo86 · 보관용 · 제안 · 메뉴 드로어 새 창 열기 3안 (1217:15692 · 2026-12-02)
 * 레퍼런스: 사용자가 준 캡처 — 드로어 헤더 [☐ 새 창] 체크박스
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../a-krds");
const DIR = "newwin";
const FIGMA = "https://www.figma.com/design/wDJDQTBnDTp5gKcqx7Yo86/ALL?node-id=";
const fig = (id) => FIGMA + id.replace(":", "-");

const CASES = [
  {
    file: "01-checkbox.html", no: "A", name: "헤더 체크박스", preview: "?open=hr&newwin=on",
    desc: "레퍼런스 그대로 헤더 오른쪽에 [☐ 새 창]. 켜 두면 드로어의 메뉴 · 최근 사용 칩이 새 창으로 열리고, 메뉴 행 끝에 새 창 아이콘이 붙어 지금 모드를 알려 준다. 설정은 기억 (다음에 열어도 유지).",
    note: "KRDS 체크박스(component_06_02)는 '옵션을 선택하자마자 적용되는 경우' 토글 스위치를 쓰라고 함 — 즉시 반영되는 설정이라 KRDS 와 다름",
    attrs: { "data-newwin": "check" },
    links: [["꺼짐", "?open=hr&newwin=off"], ["켜짐", "?open=hr&newwin=on"], ["다크 모드", "?open=hr&newwin=on&mode=dark"], ["복무관리 드로어", "?open=work"]],
    nodes: [["1217:15951", "드로어 · 켜짐"], ["1217:46555", "상태 · 꺼짐 · 키보드 포커스"]],
  },
  {
    file: "02-switch.html", no: "B", name: "헤더 토글 스위치", badge: "확정 · 1·2·3안 적용", preview: "?open=hr&newwin=on",
    desc: "A안과 동작은 같고 컨트롤만 KRDS 토글 스위치(component_06_07 · '상태 전환의 결과가 즉각적으로 반영되는 경우'). 레이블은 상태와 관계없이 '새 창'. 켜짐 = 파랑 트랙 + 메뉴 행 새 창 아이콘.",
    attrs: { "data-newwin": "switch" },
    links: [["꺼짐", "?open=hr&newwin=off"], ["켜짐", "?open=hr&newwin=on"], ["다크 모드", "?open=hr&newwin=on&mode=dark"], ["복무관리 드로어", "?open=work"]],
    nodes: [["1217:16311", "드로어 · 켜짐"], ["1217:46585", "상태 · 꺼짐 · 키보드 포커스"]],
  },
  {
    file: "03-row-button.html", no: "C", name: "메뉴별 새 창 버튼", preview: "?open=hr&demo=hover",
    desc: "모드 없이 메뉴마다 고른다. 메뉴 행에 마우스를 올리거나 키보드 포커스가 오면 행 끝에 새 창 아이콘 버튼(24×24)이 나타나고 툴팁 '새 창으로 열기'(GNB 툴팁 D안). 헤더는 지금 그대로.",
    note: "버튼이 메뉴마다 Tab 위치를 하나씩 더 만든다 (펼친 그룹 기준)",
    attrs: { "data-newwin": "row" },
    links: [["인사관리 드로어", "?open=hr"], ["호버 예시", "?open=hr&demo=hover"], ["다크 모드", "?open=hr&demo=hover&mode=dark"], ["복무관리 드로어", "?open=work"]],
    nodes: [["1217:16671", "드로어 · 호버 + 툴팁"], ["1217:46607", "상태 · 기본 · 행 호버 · 키보드 포커스"]],
  },
];
const SECTION = ["1217:15692", "확정 · 새 창 열기 B안 (A · B · C 비교 기록)"];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- 1. 케이스 화면 ---------- */
mkdirSync(join(OUT, DIR), { recursive: true });
const home = readFileSync(join(OUT, "home.html"), "utf8");
for (const c of CASES) {
  const attrs = Object.entries(c.attrs).map(([k, v]) => ` ${k}="${v}"`).join("");
  let html = home
    .replace(/<html([^>]*)>/, (_, a) => `<html${a}${attrs}>`)
    .replace(/<head>\r?\n/, `<head>\n<base href="../">\n`)
    .replace(/<title>[^<]*<\/title>/, `<title>새 창 열기 ${c.no}안 ${esc(c.name)} · ALL# 2.0 프로토타입</title>`)
    .replace(/(<link rel="stylesheet" href="proto\.css">)/, `$1\n<link rel="stylesheet" href="newwin/newwin-case.css">`)
    .replace(/(<script src="proto\.js"><\/script>)/, `$1\n<script src="newwin/newwin-case.js"></script>`);
  if (!html.includes("newwin/newwin-case.css") || !html.includes("newwin/newwin-case.js") || !html.includes("<base href") || !html.includes('data-drawer="mdrawer-hr"'))
    throw new Error(`${c.file}: home.html 구조가 바뀜 — 치환 실패`);
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- 자동 생성 — 직접 고치지 말 것. 원본: home.html + _build/a-krds/newwin-cases.mjs (새 창 열기 ${c.no}안 ${c.name}) -->`);
  writeFileSync(join(OUT, DIR, c.file), html);
}

/* ---------- 2. 바로가기 목록 ---------- */
const card = (c) => `    <section class="card" id="case-${c.no}">
      <header class="card-head">
        <div class="title">
          <h2><span class="no">${c.no}안</span>${esc(c.name)}${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h2>
          <p class="desc">${esc(c.desc)}</p>
          ${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}
        </div>
        <a class="open" href="${c.file}${c.preview}" target="_blank" rel="noopener">프로토타입 열기 ↗</a>
      </header>
      <div class="rows">
        <p class="row"><b>프로토타입</b>${c.links.map(([t, q]) => `<a href="${c.file}${q}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
        <p class="row"><b>Figma</b><a class="fig-sec" href="${fig(SECTION[0])}" target="_blank" rel="noopener">섹션 · ${esc(SECTION[1])}</a>${c.nodes.map(([id, t]) => `<a href="${fig(id)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
      </div>
      <div class="frame"><iframe src="${c.file}${c.preview}" title="새 창 열기 ${c.no}안 ${esc(c.name)} 미리보기" loading="lazy" tabindex="-1"></iframe></div>
    </section>`;

const index = `<!doctype html>
<!-- 자동 생성 — 직접 고치지 말 것. 원본: _build/a-krds/newwin-cases.mjs -->
<html lang="ko" data-dhx-theme="trust-blue" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>새 창 열기 케이스 · ALL# 2.0 프로토타입 (1안 KRDS)</title>
<link rel="stylesheet" href="../assets/fonts.css">
<link rel="stylesheet" href="../assets/tokens.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--allsharp-bg-canvas); color: var(--allsharp-text-primary); font-family: var(--allsharp-font-family); font-size: var(--allsharp-font-body-size); line-height: var(--allsharp-font-body-line); }
  main { max-width: 1280px; margin: 0 auto; padding: 40px 24px 64px; }
  .back { color: var(--allsharp-text-link); font-size: var(--allsharp-font-body-s-size); }
  h1 { margin: var(--allsharp-space-2) 0; font-size: 24px; line-height: 32px; }
  .lead { margin: 0; color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--allsharp-space-5); margin-top: var(--allsharp-space-5); align-items: start; }
  .card { display: flex; flex-direction: column; background: var(--allsharp-bg-surface); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-card); overflow: hidden; }
  .card-head { display: flex; align-items: flex-start; gap: var(--allsharp-space-4); padding: var(--allsharp-space-4) 20px var(--allsharp-space-3); }
  .title { flex: 1; min-width: 0; }
  h2 { display: flex; align-items: center; gap: var(--allsharp-space-2); margin: 0; font-size: var(--allsharp-font-h2-size); line-height: var(--allsharp-font-h2-line); }
  .no { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .badge { padding: 0 6px; border-radius: var(--allsharp-radius-xs); background: var(--allsharp-action-primary-subtle); color: var(--allsharp-text-link); font-size: var(--allsharp-font-caption-size); line-height: 20px; font-weight: 600; }
  .desc, .note { margin: 4px 0 0; font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); color: var(--allsharp-text-secondary); }
  .note { color: var(--allsharp-status-warning); }
  .open { flex: none; display: inline-flex; align-items: center; height: 36px; padding: 0 var(--allsharp-space-4); border-radius: var(--allsharp-radius-control); background: var(--allsharp-action-primary); color: var(--allsharp-text-on-primary); font-weight: var(--allsharp-font-body-strong-weight); text-decoration: none; white-space: nowrap; }
  .open:hover { background: var(--allsharp-action-primary-hover); }
  .rows { padding: 0 20px var(--allsharp-space-3); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px var(--allsharp-space-3); margin: 0; padding: 6px 0; border-top: 1px solid var(--allsharp-border-default); font-size: var(--allsharp-font-body-s-size); }
  .row b { width: 72px; flex: none; color: var(--allsharp-text-tertiary); font-weight: 600; }
  .row a { color: var(--allsharp-text-link); }
  .row .fig-sec { font-weight: 600; }
  a:focus-visible { outline: 2px solid var(--allsharp-border-focus); outline-offset: 2px; border-radius: var(--allsharp-radius-xs); }
  /* 드로어 영역만 (화면 왼쪽 680 × 1080) */
  .frame { position: relative; aspect-ratio: 680 / 1080; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); }
  .frame iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; transform-origin: 0 0; pointer-events: none; }
  @media (max-width: 1100px) { .grid { grid-template-columns: minmax(0, 1fr); } }
  @media (max-width: 600px) {
    main { padding: 32px 16px 48px; }
    .card-head { flex-direction: column; padding: var(--allsharp-space-4); }
    .rows { padding: 0 var(--allsharp-space-4) var(--allsharp-space-3); }
    .row b { width: 100%; }
  }
</style>
</head>
<body>
<main>
  <a class="back" href="../index.html">← 화면 목록</a>
  <h1>메뉴 드로어 새 창 열기 케이스 비교</h1>
  <p class="lead">메뉴를 지금 창(MDI 탭) 대신 브라우저 새 창으로 여는 컨트롤 3안입니다. 홈 화면의 메뉴 드로어에 컨트롤만 붙였습니다. 미리보기는 인사관리 드로어를 연 1920×1080 화면의 왼쪽 부분입니다. 세 안 모두 Ctrl/⌘ + 클릭 · 가운데 클릭은 브라우저 기본 동작(새 탭)으로 둡니다. 화면이 있는 메뉴는 인사현황(재직기준일) · 근무기준설정뿐이고, 나머지는 시안 범위 밖 안내가 뜹니다.</p>
  <div class="grid">
${CASES.map(card).join("\n")}
  </div>
</main>
<script>
  // 미리보기 축소 (드로어 영역 680 → 카드 폭)
  var fit = function () { document.querySelectorAll(".frame").forEach(function (f) { f.querySelector("iframe").style.transform = "scale(" + f.clientWidth / 680 + ")"; }); };
  addEventListener("resize", fit); fit();
</script>
</body>
</html>
`;
writeFileSync(join(OUT, DIR, "index.html"), index);
console.log(`새 창 열기 케이스 ${CASES.length}개 + ${DIR}/index.html 생성`);
