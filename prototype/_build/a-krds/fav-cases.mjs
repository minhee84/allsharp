#!/usr/bin/env node
/**
 * 화면 즐겨찾기 케이스 비교 — node prototype/_build/a-krds/fav-cases.mjs
 *
 * prototype/a-krds/hr-status.html · work-standard.html 을 바탕으로 이 화면의 즐겨찾기 상태(★ 등록됨 / ☆ 미등록)만 바꾼 화면을 만들고,
 * 바로가기 목록(fav/index.html · Figma 노드 링크 + 축소 미리보기 + MDI 탭·제목 확대)을 만든다.
 * 원본 화면이 바뀌면 다시 돌린다. 상태 고정은 a-krds/fav/fav-case.js.
 *
 * 별 규칙(메모 favorite-star-roles): ★ 채움 = 즐겨찾기됨 · ☆ 빈 별 = 미등록. MDI 탭 별 = 토글 · 제목 별 = 상태 표시(누를 수 없음).
 * 대시보드(홈)는 탭이 아니고 제목에 별이 없어 케이스에서 뺀다.
 * 원본: Figma wDJDQTBnDTp5gKcqx7Yo86 · 03 1안 대표 화면 시안 (640:25151 인사현황 ☆ · 640:25799 근무기준설정 ★ · 384:15931 즐겨찾기 전체 보기)
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../a-krds");
const FIGMA = "https://www.figma.com/design/wDJDQTBnDTp5gKcqx7Yo86/ALL?node-id=";
const fig = (id) => FIGMA + id.replace(":", "-");

const SCREENS = {
  "hr-status": { name: "인사현황(재직기준일)", key: "인사관리›인사현황/통계관리›인사현황(재직기준일)", node: "640:25151" },
  "work-standard": { name: "근무기준설정", key: "복무관리›복무관리›근무기준설정", node: "640:25799" },
};

/* 케이스 — Figma 대표 화면에 그려진 상태가 "Figma 기준", 반대 상태는 프로토타입에서만 확인 */
const CASES = [
  { file: "01-hr-status-off.html", no: "01", screen: "hr-status", fav: "off", badge: "Figma 기준" },
  { file: "02-hr-status-on.html", no: "02", screen: "hr-status", fav: "on" },
  { file: "03-work-standard-on.html", no: "03", screen: "work-standard", fav: "on", badge: "Figma 기준" },
  { file: "04-work-standard-off.html", no: "04", screen: "work-standard", fav: "off" },
];
const STATE = { on: "★ 즐겨찾기 등록됨", off: "☆ 즐겨찾기 미등록" };
const DESC = {
  on: "MDI 탭 별 ★(노랑) · 제목 옆 별 ★ — 탭 별을 누르면 해제되고 제목 별도 ☆로 바뀜. 즐겨찾기 전체 보기 목록에 들어감.",
  off: "MDI 탭 별 ☆ · 제목 옆 별 ☆ — 탭 별을 누르면 등록되고 제목 별도 ★로 바뀜. 제목 별은 누를 수 없음(상태 표시).",
};
const caseName = (c) => `${SCREENS[c.screen].name} · ${STATE[c.fav]}`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- 1. 케이스 화면 ---------- */
mkdirSync(join(OUT, "fav"), { recursive: true });
for (const c of CASES) {
  const s = SCREENS[c.screen];
  const src = readFileSync(join(OUT, `${c.screen}.html`), "utf8");
  let html = src
    .replace(/<html([^>]*)>/, (_, a) => `<html${a} data-fav-key="${esc(s.key)}" data-fav-default="${c.fav}">`)
    .replace(/<head>\r?\n/, `<head>\n<base href="../">\n`)
    .replace(/<title>[^<]*<\/title>/, `<title>즐겨찾기 ${c.no} ${esc(caseName(c))} · ALL# 2.0 프로토타입</title>`)
    .replace(/(<script src="assets\/data\.js"><\/script>)/, `<script src="fav/fav-case.js"></script>\n$1`);
  if (!html.includes("fav/fav-case.js") || !html.includes("<base href") || !html.includes("data-fav-key")) throw new Error(`${c.file}: ${c.screen}.html 구조가 바뀜 — 치환 실패`);
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- 자동 생성 — 직접 고치지 말 것. 원본: ${c.screen}.html + _build/a-krds/fav-cases.mjs (즐겨찾기 ${c.no} ${caseName(c)}) -->`);
  writeFileSync(join(OUT, "fav", c.file), html);
}

/* ---------- 2. 바로가기 목록 ---------- */
const card = (c) => {
  const s = SCREENS[c.screen];
  const other = c.fav === "on" ? "off" : "on";
  return `    <section class="card" id="case-${c.no}">
      <header class="card-head">
        <div class="title">
          <h2><span class="no">${c.no}</span>${esc(s.name)}<span class="state state-${c.fav}">${STATE[c.fav]}</span>${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h2>
          <p class="desc">${esc(DESC[c.fav])}</p>
        </div>
        <a class="open" href="${c.file}" target="_blank" rel="noopener">프로토타입 열기 ↗</a>
      </header>
      <div class="rows">
        <p class="row"><b>프로토타입</b><a href="${c.file}" target="_blank" rel="noopener">${STATE[c.fav]}</a><a href="${c.file}?mode=dark" target="_blank" rel="noopener">다크 모드</a><a href="${c.file}?fav=${other}" target="_blank" rel="noopener">반대 상태(${STATE[other]})</a></p>
        <p class="row"><b>Figma</b><a class="fig-sec" href="${fig(s.node)}" target="_blank" rel="noopener">${esc(s.name)} · 대표 화면${c.badge ? "" : " (반대 상태)"}</a><a href="${fig("384:15931")}" target="_blank" rel="noopener">즐겨찾기 전체 보기</a></p>
      </div>
      <div class="zoom" aria-hidden="true"><iframe src="${c.file}" title="즐겨찾기 ${c.no} 탭·제목 확대" loading="lazy" tabindex="-1"></iframe></div>
      <div class="frame"><iframe src="${c.file}" title="즐겨찾기 ${c.no} ${esc(caseName(c))} 미리보기" loading="lazy" tabindex="-1"></iframe></div>
    </section>`;
};

const index = `<!doctype html>
<!-- 자동 생성 — 직접 고치지 말 것. 원본: _build/a-krds/fav-cases.mjs -->
<html lang="ko" data-dhx-theme="trust-blue" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>화면 즐겨찾기 케이스 · ALL# 2.0 프로토타입 (1안 KRDS)</title>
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
  .toc { display: flex; flex-wrap: wrap; gap: var(--allsharp-space-2); margin: var(--allsharp-space-5) 0 0; padding: 0; list-style: none; }
  .toc a { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 var(--allsharp-space-3); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-pill); background: var(--allsharp-bg-surface); color: var(--allsharp-text-primary); font-size: var(--allsharp-font-body-s-size); text-decoration: none; }
  .toc a:hover { border-color: var(--allsharp-action-primary); color: var(--allsharp-text-link); }
  .toc b { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--allsharp-space-5); margin-top: var(--allsharp-space-5); }
  .card { min-width: 0; background: var(--allsharp-bg-surface); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-card); overflow: hidden; scroll-margin-top: 16px; }
  .card-head { display: flex; align-items: flex-start; gap: var(--allsharp-space-4); padding: var(--allsharp-space-4) 20px var(--allsharp-space-3); }
  .title { flex: 1; min-width: 0; }
  h2 { display: flex; flex-wrap: wrap; align-items: center; gap: var(--allsharp-space-2); margin: 0; font-size: var(--allsharp-font-h2-size); line-height: var(--allsharp-font-h2-line); }
  .no { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .state { padding: 0 8px; border-radius: var(--allsharp-radius-xs); border: 1px solid var(--allsharp-border-default); font-size: var(--allsharp-font-caption-size); line-height: 22px; font-weight: 600; color: var(--allsharp-text-secondary); }
  .state-on { border-color: var(--allsharp-icon-favorite); color: var(--allsharp-text-primary); }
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
  /* 확대: 1920 화면의 MDI 탭 · 제목 줄만 잘라 1:1 로 보여 준다 (탭 줄 x 240 · y 56, 제목 줄 아래 끝 y 164 — Playwright 측정 · 셸이 바뀌면 다시 잰다) */
  .zoom { position: relative; height: 124px; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); }
  .zoom iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; pointer-events: none; transform: translate(-232px, -48px); }
  .frame { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); }
  .frame iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; transform-origin: 0 0; pointer-events: none; }
  @media (max-width: 960px) { .grid { grid-template-columns: 1fr; } }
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
  <h1>화면 즐겨찾기 케이스 비교</h1>
  <p class="lead">인사현황 · 근무기준설정 화면을 즐겨찾기 등록됨(★) / 미등록(☆) 두 상태로 열어 봅니다. 위 띠는 MDI 탭 · 제목 줄 1:1 확대, 아래는 1920×1080 축소입니다. 프로토타입에서 탭 별을 눌러 상태를 바꿔 보세요 (이 페이지의 값은 다른 화면에 남지 않습니다).</p>
  <ul class="rules">
    <li>★ 채움(노랑) = 즐겨찾기됨 · ☆ 빈 별 = 미등록</li>
    <li>MDI 탭 별 = 등록 · 해제 토글 / 제목 옆 별 = 같은 상태 표시(누를 수 없음)</li>
    <li>대시보드는 탭이 아니고 제목에 별이 없어 케이스에서 뺐습니다</li>
  </ul>
  <ul class="toc">
${CASES.map((c) => `    <li><a href="#case-${c.no}"><b>${c.no}</b>${esc(caseName(c))}</a></li>`).join("\n")}
  </ul>
  <div class="grid">
${CASES.map(card).join("\n")}
  </div>
</main>
<script>
  // 미리보기 축소 (1920 → 카드 폭)
  var fit = function () { document.querySelectorAll(".frame").forEach(function (f) { f.querySelector("iframe").style.transform = "scale(" + f.clientWidth / 1920 + ")"; }); };
  addEventListener("resize", fit); fit();
</script>
</body>
</html>
`;
writeFileSync(join(OUT, "fav", "index.html"), index);
console.log(`즐겨찾기 케이스 ${CASES.length}개 + fav/index.html 생성`);
