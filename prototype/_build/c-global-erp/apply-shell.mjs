// 3안 셸(GNB · LNB, Figma 2125:4484)을 업무 화면에도 똑같이 적용한다
// · 원본 = home.html 의 <header class="gnb"> · <nav class="lnb"> (3안 Figma 셸)
// · 대상 = hr-status.html · work-standard.html — 셸 두 블록만 바꾸고, 현재 모듈 메뉴에 aria-current 를 옮긴다
// · 셸 CSS 는 assets/c-shell.css (모든 화면 공통) — c-home.css 에는 홈 본문만 남긴다
// 실행: node prototype/_build/c-global-erp/apply-shell.mjs  (여러 번 실행해도 결과 같음)
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../../c-global-erp/', import.meta.url);
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const write = (f, s) => writeFileSync(new URL(f, dir), s);

/* ---------- 1. CSS 분리: c-home.css 의 셸 규칙 → c-shell.css ---------- */
const SHELL_HEAD = '/* 3안 셸 (GNB · LNB · 메뉴 서랍) — Figma 2125:4484 · 모든 화면 공통. 생성: apply-shell.mjs */\n';
let home = read('assets/c-home.css');
if (home.includes('body[data-screen="home"] .gnb')) {
  const cut = home.indexOf('body[data-screen="home"] .page.c3-home');
  const media = home.match(/@media \(max-width: 1380px\) \{\n  body\[data-screen="home"\] \.gnb[^\n]*\n\}\n?/);
  const shell = home.slice(0, cut).replace(/^\/\*.*\*\/\n/, '') + (media ? '\n' + media[0] : '');
  write('assets/c-shell.css', SHELL_HEAD + shell.replaceAll('body[data-screen="home"] ', 'body ').trim() + '\n');
  home = '/* Figma 2125:4484 · 3안 홈 대시보드 본문 (셸은 c-shell.css) */\n' + home.slice(cut);
  if (media) home = home.replace(media[0], '');
  write('assets/c-home.css', home);
}

/* ---------- 2. 셸 마크업 ---------- */
const src = read('home.html');
const gnb = src.match(/  <header class="gnb"[\s\S]*?\n  <\/header>/)[0];
const lnb = src.match(/    <nav class="lnb"[\s\S]*?\n    <\/nav>/)[0].replace(' aria-current="page"', '');
const LINK = '<link rel="stylesheet" href="assets/c-shell.css">';

for (const screen of ['home', 'hr-status', 'work-standard']) {
  let html = read(`${screen}.html`);
  if (!html.includes(LINK)) html = html.replace('<link rel="stylesheet" href="proto.css">', `<link rel="stylesheet" href="proto.css">\n${LINK}`);
  if (screen !== 'home') {
    const mine = lnb.replace(`data-for="${screen}"`, `data-for="${screen}" aria-current="page"`);
    html = html.replace(/  <header class="gnb"[\s\S]*?\n  <\/header>/, gnb).replace(/    <nav class="lnb"[\s\S]*?\n    <\/nav>/, mine);
  }
  write(`${screen}.html`, html);
  console.log(`${screen}.html ✓`);
}
