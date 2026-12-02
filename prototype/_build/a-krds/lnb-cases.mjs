#!/usr/bin/env node
/**
 * LNB 케이스 비교 — node prototype/_build/a-krds/lnb-cases.mjs
 *
 * prototype/a-krds/home.html 을 바탕으로 LNB 만 바꾼 화면을 케이스마다 만들고,
 * 바로가기 목록(lnb/index.html · Figma 노드 링크 + 축소 미리보기)을 만든다.
 * home.html 이 바뀌면 다시 돌린다. 케이스 모양은 a-krds/lnb/lnb-case.css · lnb-case.js.
 *
 * 원본: Figma wDJDQTBnDTp5gKcqx7Yo86 · 03 1안 대표 화면 시안 (210:8306)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../a-krds");
const FIGMA = "https://www.figma.com/design/wDJDQTBnDTp5gKcqx7Yo86/ALL?node-id=";
const fig = (id) => FIGMA + id.replace(":", "-");

/* 케이스 — 이름 · 설명은 Figma 섹션 · 프레임 이름에서 가져온다 */
const CASES = [
  {
    file: "01-icon.html", no: "01", name: "아이콘 + 호버 메뉴명 B안", badge: "기존 · 비교",
    desc: "2026-11-30 까지 적용하던 기존 스타일. 펼침 = 아이콘 + 메뉴명, 접힘 64 = 아이콘만 표시, 아이콘에 마우스를 올리면 메뉴명이 버튼 확장(B안)으로 나타남.",
    attrs: { "data-lnb-expanded": "icon", "data-lnb-collapsed": "icon", "data-lnb-pill": "css", "data-lnb-default": "collapsed" },
    section: ["1069:24902", "케이스 비교 · 기존 LNB 아이콘 스타일"],
    links: [["펼침", "?state=expanded"], ["접힘", "?state=collapsed"], ["다크 모드", "?state=collapsed&mode=dark"], ["어두운 배경", "?state=collapsed&lnb=dark"], ["125%", "?state=collapsed&scale=125"]],
    nodes: [["1069:24903", "펼침 · 기존 01 홈"], ["1069:25477", "펼침 · 기존 02 인사현황"], ["1069:26124", "펼침 · 기존 03 근무기준설정"], ["438:14997", "접힘 · 밝은 배경"], ["478:15713", "호버 예시 (인사관리)"], ["210:18270", "접힘 · 다크 모드"],
      ["430:14245", "접힘 · 어두운 배경"], ["478:16806", "호버 예시 · 어두운 배경"], ["210:17599", "125% · 1536×864"], ["210:15527", "섹션 · LNB 접힘 (64)"]],
  },
  {
    file: "02-blit-abbr.html", no: "02", name: "블릿 · 약어", badge: "현재 적용",
    desc: "펼침 \"·\" 블릿 ↔ 접힘 약어 2글자 (e나라 · 시스템 · 모니터 3글자). 접힘 호버는 메뉴명 B안. 2026-11-30 대표 화면(home · hr-status · work-standard)에 적용.",
    attrs: { "data-lnb-expanded": "blit", "data-lnb-collapsed": "abbr", "data-lnb-pill": "float", "data-lnb-default": "expanded" },
    section: ["668:22775", "LNB 블릿·약어"],
    links: [["펼침", "?state=expanded"], ["접힘", "?state=collapsed"], ["다크 모드", "?state=expanded&mode=dark"], ["어두운 배경 · 접힘", "?state=collapsed&lnb=dark"]],
    nodes: [["640:24566", "대표 01 홈"], ["790:30890", "대표 02 인사현황"], ["790:31788", "대표 03 근무기준설정"], ["677:26003", "펼침 · 블릿"], ["668:22777", "접힘 · 약어"], ["668:25023", "호버 예시 (인사관리)"], ["677:27072", "펼침 · 다크 모드"],
      ["668:23900", "접힘 · 다크 모드"], ["668:26150", "호버 예시 · 어두운 배경"]],
  },
  {
    file: "03-abbr-a.html", no: "03", name: "약어 A · 모노그램 타일",
    desc: "접힘 메뉴를 둥근 사각 타일(40×40) 안 약어로. 선택 메뉴는 주 색 면.",
    expandedNote: "펼침 모양은 Figma에 없어 02 블릿 펼침을 씀 (확인 필요)",
    attrs: { "data-lnb-expanded": "blit", "data-lnb-collapsed": "a", "data-lnb-pill": "float", "data-lnb-default": "collapsed" },
    section: ["688:25047", "LNB 접힘 · 약어 스타일 4안"],
    links: [["접힘", "?state=collapsed"], ["다크 모드", "?state=collapsed&mode=dark"], ["펼침", "?state=expanded"]],
    nodes: [["688:25049", "밝은 배경"], ["688:25856", "다크 모드"]],
  },
  {
    file: "04-abbr-b.html", no: "04", name: "약어 B · 블릿 + 약어 세로 스택",
    desc: "블릿 위 · 약어 아래로 쌓은 항목(40×44). 선택 메뉴는 큰 블릿 + 흰 면.",
    expandedNote: "펼침 모양은 Figma에 없어 02 블릿 펼침을 씀 (확인 필요)",
    attrs: { "data-lnb-expanded": "blit", "data-lnb-collapsed": "b", "data-lnb-pill": "float", "data-lnb-default": "collapsed" },
    section: ["688:25047", "LNB 접힘 · 약어 스타일 4안"],
    links: [["접힘", "?state=collapsed"], ["다크 모드", "?state=collapsed&mode=dark"], ["펼침", "?state=expanded"]],
    nodes: [["688:26663", "밝은 배경"], ["688:27485", "다크 모드"]],
  },
  {
    file: "05-abbr-c.html", no: "05", name: "약어 C · 레일 인디케이터",
    desc: "면 없이 약어 + 아래 구분선. 선택 메뉴는 LNB 왼쪽 끝 막대(3×20)로 표시.",
    expandedNote: "펼침 모양은 Figma에 없어 02 블릿 펼침을 씀 (확인 필요)",
    attrs: { "data-lnb-expanded": "blit", "data-lnb-collapsed": "c", "data-lnb-pill": "float", "data-lnb-default": "collapsed" },
    section: ["688:25047", "LNB 접힘 · 약어 스타일 4안"],
    links: [["접힘", "?state=collapsed"], ["다크 모드", "?state=collapsed&mode=dark"], ["펼침", "?state=expanded"]],
    nodes: [["688:28307", "밝은 배경"], ["688:29144", "다크 모드"]],
  },
  {
    file: "06-abbr-d.html", no: "06", name: "약어 D · 아이콘 + 약어",
    desc: "흰 배경 · 포인트 컬러 아이콘. 아이콘 원(32) 아래 약어(40×58). 125%(1536×864)에서는 메뉴가 넘쳐 스크롤.",
    expandedNote: "펼침 모양은 Figma에 없어 01 기존 아이콘 펼침을 씀 (확인 필요)",
    attrs: { "data-lnb-expanded": "icon", "data-lnb-collapsed": "d", "data-lnb-pill": "float", "data-lnb-default": "collapsed" },
    section: ["688:25047", "LNB 접힘 · 약어 스타일 4안"],
    links: [["접힘", "?state=collapsed"], ["다크 모드", "?state=collapsed&mode=dark"], ["125% 메뉴 넘침", "?state=collapsed&scale=125"], ["125% · 다크", "?state=collapsed&scale=125&mode=dark"], ["펼침", "?state=expanded"]],
    nodes: [["709:28199", "밝은 배경"], ["709:29122", "다크 모드"], ["715:30210", "메뉴 넘침 · 125% · 밝은 배경"], ["715:31028", "메뉴 넘침 · 125% · 다크 모드"]],
  },
  {
    file: "07-dark-bg.html", no: "07", name: "LNB 어두운 배경", badge: "제안",
    desc: "선택안 · LNB 스타일 모드 \"제안 · 어두운 배경\". 모양은 01 기존 아이콘과 같고 색만 다름 (밝은 화면 모드에서만).",
    attrs: { "data-lnb-expanded": "icon", "data-lnb-collapsed": "icon", "data-lnb-pill": "css", "data-lnb-default": "expanded", "data-lnb-style": "dark" },
    section: ["425:11522", "제안 · LNB 어두운 배경"],
    links: [["펼침", "?state=expanded&lnb=dark"], ["접힘", "?state=collapsed&lnb=dark"]],
    nodes: [["425:11523", "01 홈 · 펼침"], ["425:12165", "02 인사현황"], ["425:12814", "03 근무기준설정"], ["425:13465", "01 홈 · 접힘"],
      ["430:14245", "접힘 · 호버 B안"], ["478:16806", "호버 예시 (인사관리)"]],
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- 1. 케이스 화면 ---------- */
const home = readFileSync(join(OUT, "home.html"), "utf8");
for (const c of CASES) {
  const attrs = Object.entries(c.attrs).map(([k, v]) => ` ${k}="${v}"`).join("");
  let html = home
    .replace(/<html([^>]*)>/, (_, a) => `<html${a}${attrs}>`)
    .replace(/<head>\r?\n/, `<head>\n<base href="../">\n`)
    .replace(/<title>[^<]*<\/title>/, `<title>LNB ${c.no} ${esc(c.name)} · ALL# 2.0 프로토타입</title>`)
    .replace(/(<link rel="stylesheet" href="proto\.css">)/, `$1\n<link rel="stylesheet" href="lnb/lnb-case.css">`)
    .replace(/(<script src="proto\.js"><\/script>)/, `$1\n<script src="lnb/lnb-case.js"></script>`);
  if (!html.includes("lnb/lnb-case.css") || !html.includes("lnb/lnb-case.js") || !html.includes("<base href")) throw new Error(`${c.file}: home.html 구조가 바뀜 — 치환 실패`);
  html = html.replace("<!doctype html>", `<!doctype html>\n<!-- 자동 생성 — 직접 고치지 말 것. 원본: home.html + _build/a-krds/lnb-cases.mjs (LNB ${c.no} ${c.name}) -->`);
  writeFileSync(join(OUT, "lnb", c.file), html);
}

/* ---------- 2. 바로가기 목록 ---------- */
const card = (c) => `    <section class="card" id="case-${c.no}">
      <header class="card-head">
        <div class="title">
          <h2><span class="no">${c.no}</span>${esc(c.name)}${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h2>
          <p class="desc">${esc(c.desc)}</p>
          ${c.expandedNote ? `<p class="note">${esc(c.expandedNote)}</p>` : ""}
        </div>
        <a class="open" href="${c.file}" target="_blank" rel="noopener">프로토타입 열기 ↗</a>
      </header>
      <div class="rows">
        <p class="row"><b>프로토타입</b>${c.links.map(([t, q]) => `<a href="${c.file}${q}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
        <p class="row"><b>Figma</b><a class="fig-sec" href="${fig(c.section[0])}" target="_blank" rel="noopener">섹션 · ${esc(c.section[1])}</a>${c.nodes.map(([id, t]) => `<a href="${fig(id)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</p>
      </div>
      <div class="frame"><iframe src="${c.file}" title="LNB ${c.no} ${esc(c.name)} 미리보기" loading="lazy" tabindex="-1"></iframe></div>
    </section>`;

const index = `<!doctype html>
<!-- 자동 생성 — 직접 고치지 말 것. 원본: _build/a-krds/lnb-cases.mjs -->
<html lang="ko" data-dhx-theme="trust-blue" data-mode="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LNB 케이스 · ALL# 2.0 프로토타입 (1안 KRDS)</title>
<link rel="stylesheet" href="../assets/fonts.css">
<link rel="stylesheet" href="../assets/tokens.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--allsharp-bg-canvas); color: var(--allsharp-text-primary); font-family: var(--allsharp-font-family); font-size: var(--allsharp-font-body-size); line-height: var(--allsharp-font-body-line); }
  main { max-width: 1280px; margin: 0 auto; padding: 40px 24px 64px; }
  .back { color: var(--allsharp-text-link); font-size: var(--allsharp-font-body-s-size); }
  h1 { margin: var(--allsharp-space-2) 0; font-size: 24px; line-height: 32px; }
  .lead { margin: 0; color: var(--allsharp-text-secondary); font-size: var(--allsharp-font-body-s-size); line-height: var(--allsharp-font-body-s-line); }
  .toc { display: flex; flex-wrap: wrap; gap: var(--allsharp-space-2); margin: var(--allsharp-space-5) 0 0; padding: 0; list-style: none; }
  .toc a { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 var(--allsharp-space-3); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-pill); background: var(--allsharp-bg-surface); color: var(--allsharp-text-primary); font-size: var(--allsharp-font-body-s-size); text-decoration: none; }
  .toc a:hover { border-color: var(--allsharp-action-primary); color: var(--allsharp-text-link); }
  .toc b { color: var(--allsharp-text-tertiary); font-weight: 700; }
  .grid { display: grid; gap: var(--allsharp-space-5); margin-top: var(--allsharp-space-5); }
  .card { background: var(--allsharp-bg-surface); border: 1px solid var(--allsharp-border-default); border-radius: var(--allsharp-radius-card); overflow: hidden; scroll-margin-top: 16px; }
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
  .frame { position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-top: 1px solid var(--allsharp-border-default); }
  .frame iframe { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; border: 0; transform-origin: 0 0; pointer-events: none; }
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
  <h1>LNB 케이스 비교</h1>
  <p class="lead">Figma 03 1안 대표 화면 시안의 LNB 케이스를 한곳에 모았습니다. 케이스마다 홈 화면에서 LNB만 바꿨고, 아래 미리보기는 1920×1080 축소입니다. '메뉴 접기'로 펼침 ↔ 접힘을 오가고, 접힌 메뉴에 마우스를 올려 메뉴명을 확인해 보세요.</p>
  <ul class="toc">
${CASES.map((c) => `    <li><a href="#case-${c.no}"><b>${c.no}</b>${esc(c.name)}</a></li>`).join("\n")}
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
writeFileSync(join(OUT, "lnb", "index.html"), index);
console.log(`LNB 케이스 ${CASES.length}개 + lnb/index.html 생성`);
