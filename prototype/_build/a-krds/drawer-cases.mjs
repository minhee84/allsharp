#!/usr/bin/env node
/**
 * 메뉴 드로어 케이스 비교 — node prototype/_build/a-krds/drawer-cases.mjs
 *
 * prototype/a-krds/home.html 을 바탕으로 메뉴 드로어만 바꾼 화면을 케이스마다 만들고,
 * 바로가기 목록(drawer/index.html · Figma 노드 링크 + 드로어 영역 미리보기)을 만든다.
 * home.html 이 바뀌면 다시 돌린다. 케이스 모양은 a-krds/drawer/drawer-case.css · drawer-case.js.
 *
 * 원본: Figma wDJDQTBnDTp5gKcqx7Yo86
 *  - 현재 적용: 03 1안 대표 화면 시안 · 최종 · 즐겨찾기 (384:15931 · ① 774:30054 · ② 774:31266)
 *  - 즐겨찾기 없음: 보관용 · 보관 · 이전 최종 · 즐겨찾기 (809:31474) · 최종 · 메뉴 드로어 · 즐겨찾기 없음 (688:31550 · 드로어 688:32135)
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../a-krds");
const FIGMA = "https://www.figma.com/design/wDJDQTBnDTp5gKcqx7Yo86/ALL?node-id=";
const fig = (id) => FIGMA + id.replace(":", "-");

/* 케이스 — 이름 · 설명은 Figma 프레임 이름과 설명 텍스트에서 가져온다 */
const CASES = [
  {
    file: "01-fav.html", no: "01", name: "즐겨찾기 있음", badge: "현재 적용",
    desc: "최근 사용 + 즐겨찾기 카드(개수 · [전체 보기]) + 전체 메뉴 트리. 즐겨찾기한 메뉴에만 ★ 표시. [전체 보기]를 누르면 드로어 오른쪽으로 즐겨찾기 전체 목록이 슬라이드되며 영역이 늘어남. ESC로 닫기.",
    attrs: { "data-drawer-fav": "on" },
    section: ["384:15931", "최종 · 즐겨찾기"],
    nodes: [["774:30054", "① 메뉴 드로어"], ["774:31266", "② [전체 보기] 슬라이드 확장"]],
  },
  {
    file: "02-no-fav.html", no: "02", name: "즐겨찾기 없음",
    desc: "메뉴 드로어에서 즐겨찾기 구역·★ 표시·[즐겨찾기 편집] 버튼을 뺀 형태 · 최근 사용 + 전체 메뉴 트리만 표시 · ESC로 닫기.",
    note: "Figma에서는 보관용 페이지에 있는 이전 시안. 메뉴 행 · 선택 스타일은 현재 드로어 그대로 두고 즐겨찾기 요소만 뺌",
    attrs: { "data-drawer-fav": "off" },
    section: ["809:31474", "보관 · 이전 최종 · 즐겨찾기"],
    nodes: [["688:31550", "메뉴 드로어 · 즐겨찾기 없음"], ["688:32135", "드로어만 (인사관리)"]],
  },
];
const LINKS = [["인사관리 드로어", "?open=hr"], ["복무관리 드로어", "?open=work"], ["다크 모드", "?open=hr&mode=dark"], ["닫힌 상태", ""]];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- 1. 케이스 화면 ---------- */
mkdirSync(join(OUT, "drawer"), { recursive: true });
const home = readFileSync(join(OUT, "home.html"), "utf8");
for (const c of CASES) {
  const attrs = Object.entries(c.attrs).map(([k, v]) => ` ${k}="${v}"`).join("");
  let html = home
    .replace(/<html([^>]*)>/, (_, a) => `<html${a}${attrs}>`)
    .replace(/<head>\r?\n/, `<head>\n<base href="../">\n`)
    .replace(/<title>[^<]*<\/title>/, `<title>메뉴 드로어 ${c.no} ${esc(c.name)} · ALL# 2.0 프로토타입</title>`)
    .replace(/(<link rel="stylesheet" href="proto\.css">)/, `$1\n<link rel="stylesheet" href="drawer/drawer-case.css">`)
    .replace(/(<script src="proto\.js"><\/script>)/, `$1\n<script src="drawer/drawer-case.js"></script>`);
  if (!html.includes("drawer/drawer-case.css") || !html.includes("drawer/drawer-case.js") || !html.includes("<base href") || !html.includes('data-drawer="mdrawer-hr"'))
    throw new Error(`${c.file}: home.html 구조가 바뀜 — 치환 실패`);
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- 자동 생성 — 직접 고치지 말 것. 원본: home.html + _build/a-krds/drawer-cases.mjs (메뉴 드로어 ${c.no} ${c.name}) -->`);
  writeFileSync(join(OUT, "drawer", c.file), html);
}

/* ---------- 2. 바로가기 목록 ---------- */
const card = (c) => `    <section class="card" id="case-${c.no}">
      <header class="card-head">
        <div class="title">
          <h2><span class="no">${c.no}</span>${esc(c.name)}${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h2>
          <p class="desc">${esc(c.desc)}</p>
          ${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}
        </div>
        <a class="open" href="${c.file}?open=hr" target="_blank" rel="noopener">프로토타입 열기 ↗</a>
      </header>
      <div class="rows">
        <p class="row"><b>프로토타입</b>${LINKS.map(([t, q]) => `<a href="${c.file}${q}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
        <p class="row"><b>Figma</b><a class="fig-sec" href="${fig(c.section[0])}" target="_blank" rel="noopener">섹션 · ${esc(c.section[1])}</a>${c.nodes.map(([id, t]) => `<a href="${fig(id)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
      </div>
      <div class="frame"><iframe src="${c.file}?open=hr" title="메뉴 드로어 ${c.no} ${esc(c.name)} 미리보기" loading="lazy" tabindex="-1"></iframe></div>
    </section>`;

const index = `<!doctype html>
<!-- 자동 생성 — 직접 고치지 말 것. 원본: _build/a-krds/drawer-cases.mjs -->
<html lang="ko" data-dhx-theme="trust-blue" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>메뉴 드로어 케이스 · ALL# 2.0 프로토타입 (1안 KRDS)</title>
<link rel="stylesheet" href="../assets/fonts.css">
<link rel="stylesheet" href="../assets/tokens.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--allsharp-bg-canvas); color: var(--allsharp-text-primary); font-family: var(--allsharp-font-family); font-size: var(--allsharp-font-body-size); line-height: var(--allsharp-font-body-line); }
  main { max-width: 1280px; margin: 0 auto; padding: 40px 24px 64px; }
  .back { color: var(--allsharp-text-link); font-size: var(--allsharp-font-body-s-size); }
  h1 { margin: var(--allsharp-space-2) 0; font-size: 24px; line-height: 32px; }
  .lead { margin: 0; color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--allsharp-space-5); margin-top: var(--allsharp-space-5); align-items: start; }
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
  @media (max-width: 900px) { .grid { grid-template-columns: minmax(0, 1fr); } }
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
  <h1>메뉴 드로어 케이스 비교</h1>
  <p class="lead">홈 화면에서 메뉴 드로어만 바꿨습니다. 아래 미리보기는 인사관리 드로어를 연 1920×1080 화면의 왼쪽 부분입니다. 프로토타입에서 LNB 메뉴(인사관리 · 복무관리)를 눌러 드로어를 열어 보세요.</p>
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
writeFileSync(join(OUT, "drawer", "index.html"), index);
console.log(`메뉴 드로어 케이스 ${CASES.length}개 + drawer/index.html 생성`);
