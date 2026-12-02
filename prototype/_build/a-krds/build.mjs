#!/usr/bin/env node
/**
 * prototype/a-krds 빌드 — node prototype/_build/a-krds/build.mjs
 *
 *  1. ds/tokens.json (원본) → assets/tokens.css
 *  2. _build/icons/*.svg (lucide-static 0.460.0) → assets/svg.css (쓰는 아이콘만, CSS data URI)
 *  3. src/pages/*.html + src/shell.html → 화면 HTML (셸 활성 상태 반영)
 *  4. 화면의 data-ds 개수 + src/components.meta.json → ds/components.json
 *  5. manifest.json (원본 시안·Figma 출처와 sha256)
 *
 * 출력 폴더(prototype/a-krds)는 이 폴더 없이도 혼자 열린다. 이 _build 폴더는 공유하지 않는다.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "../../..");
const OUT = join(REPO, "prototype/a-krds");
const SRC = join(HERE, "src");
const read = (p) => readFileSync(p, "utf8");
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

/* ---------- 1. 토큰 ---------- */
const tokens = JSON.parse(read(join(OUT, "ds/tokens.json")));
const cssName = (path) => `--allsharp-${path.join("-")}`;
const resolveValue = (v) =>
  typeof v === "string" ? v.replace(/\{([^}]+)\}/g, (_, ref) => `var(${cssName(ref.split("."))})`) : String(v);
function flatten(node, path = [], out = []) {
  if (!node || typeof node !== "object") return out; // 그룹에 붙은 description 같은 글자 값은 토큰이 아니다
  if ("value" in node) {
    out.push([cssName(path), resolveValue(node.value), node.description]);
    return out;
  }
  for (const [k, v] of Object.entries(node || {})) if (!k.startsWith("$")) flatten(v, [...path, k], out);
  return out;
}
const SELECTOR = {
  primitive: ":root",
  base: ":root",
  "mode/dark": '[data-mode="dark"]',
  "theme/trust-blue": '[data-dhx-theme="trust-blue"]',
  "theme/trust-blue/dark": '[data-dhx-theme="trust-blue"][data-mode="dark"]',
};
let css = `/* 자동 생성 — 직접 고치지 말 것. 원본: ds/tokens.json · 빌드: prototype/_build/a-krds/build.mjs */\n`;
for (const set of tokens.$metadata.tokenSetOrder) {
  const rows = flatten(tokens[set]);
  css += `\n/* ${set} (${rows.length}) */\n${SELECTOR[set]} {\n`;
  for (const [n, v] of rows) css += `  ${n}: ${v};\n`;
  if (set === "base") css += `  color-scheme: light;\n`;
  if (set === "mode/dark") css += `  color-scheme: dark;\n`;
  css += `}\n`;
}
writeFileSync(join(OUT, "assets/tokens.css"), css);

/* ---------- 3. 화면 ---------- */
const SCREENS = {
  login: { file: "login.html", title: "로그인" },
  home: { file: "home.html", title: "대시보드" },
  "hr-status": { file: "hr-status.html", title: "인사현황(재직기준일)" },
  "work-standard": { file: "work-standard.html", title: "근무기준설정" },
};
const shell = read(join(SRC, "shell.html"));
const overlays = read(join(SRC, "overlays.html"));
for (const [id, s] of Object.entries(SCREENS)) {
  let page = read(join(SRC, "pages", s.file));
  if (page.includes("{{shell}}")) {
    // 셸의 현재 화면 표시: data-for="{id}" 가 맞는 곳에 aria-current
    let sh = shell.replace(/data-for="([^"]+)"/g, (m, f) => (f === id ? `${m} aria-current="page"` : m));
    // 대시보드(홈)는 탭이 아니라 메인 첫 화면 — 탭 영역을 두지 않는다 (2026-11-27 확정)
    sh = id === "home" ? sh.replace(/[ \t]*<!--mdi-->[\s\S]*?<!--\/mdi-->\n?/, "") : sh.replace(/[ \t]*<!--\/?mdi-->\n/g, "");
    // 셸 공통 동작의 data-ix: screens.json 에서 홈 화면 항목으로 정의된 것 (Ctrl+K · ALL#_i)
    const SHELL_IX = { home: { palette: "home-4", alli: "home-5" } };
    sh = sh.replace(/ data-ix-shell="([^"]+)"/g, (m, k) => (SHELL_IX[id]?.[k] ? ` data-ix="${SHELL_IX[id][k]}"` : ""));
    const body = page.match(/<!--page-->([\s\S]*?)<!--\/page-->/);
    if (!body) throw new Error(`${s.file}: <!--page--> … <!--/page--> 없음`);
    page = page.replace(body[0], "").replace("{{shell}}", sh.replace("{{page}}", body[1].trim()));
  }
  page = page.replace("{{overlays}}", overlays);
  writeFileSync(join(OUT, s.file), page);
}

/* ---------- 2. SVG → CSS 코드 (assets/svg.css) ----------
 * 규칙: SVG 는 파일이 아니라 URL 인코딩한 data URI 로 CSS 에 넣는다 (SVG URL encoder 방식).
 *  - 단색 아이콘(Lucide) → mask-image + background-color: currentColor (색은 토큰을 따른다)
 *  - 로고(여러 색) → background-image, 다크 모드 변형은 [data-mode="dark"]
 */
const encodeSvg = (svg) =>
  svg.replace(/<!--[\s\S]*?-->/g, "").replace(/"/g, "'").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim()
    .replace(/[\r\n%#()<>?[\\\]^`{|}]/g, encodeURIComponent);
const dataUri = (svg) => `url("data:image/svg+xml,${encodeSvg(svg)}")`;

// 화면 HTML 의 <i data-lucide="이름" class="…"></i> 자리표시 → <i class="icon i-이름 …" aria-hidden="true"></i>
// star-fill: 즐겨찾기 ★ · 나머지: assets/data.js 의 로그인 '달라진 점' 아이콘
const used = new Set(["star-fill", "search", "clock-3", "layers", "circle-help", "sun-moon", "sparkles", "circle-dashed", "file-text", "lock"]); // file-text · lock: 홈 위젯 편집(proto.js)이 이름을 변수로 넘김
// 화면 도움말 패널이 쓰는 인터랙션 목록 (design/00-spec/screens.json 그대로)
const screensSpec = JSON.parse(read(join(REPO, "design/00-spec/screens.json"))).screens;
writeFileSync(join(OUT, "assets/screens.js"), `/* 자동 생성 — design/00-spec/screens.json 의 interactions */\nwindow.SCREENS = ${JSON.stringify(Object.fromEntries(screensSpec.map((s) => [s.id, (s.interactions || []).map((i) => ({ trigger: i.trigger, feedback: i.feedback }))])), null, 1)};\n/* 화면 둘러보기 전용 문구 — screens.json 의 tour (assets/tour.js) */\nwindow.TOURS = ${JSON.stringify(Object.fromEntries(screensSpec.filter((s) => s.tour).map((s) => [s.id, s.tour])), null, 1)};\n`);
for (const s of Object.values(SCREENS)) {
  const p = join(OUT, s.file);
  const html = read(p).replace(/<i data-lucide="([a-z0-9-]+)"((?:\s+[a-z-]+="[^"]*")*)\s*><\/i>/g, (_, n, attrs) => {
    used.add(n);
    const get = (k) => (attrs.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1];
    const c = get("class"), label = get("aria-label");
    const rest = attrs.replace(/\s(class|aria-label)="[^"]*"/g, ""); // id 등 나머지 속성은 그대로
    return `<i class="icon i-${n}${c ? " " + c : ""}"${rest}${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}></i>`;
  });
  if (/data-lucide=/.test(html)) throw new Error(`${s.file}: 바꾸지 못한 data-lucide 가 남음`);
  writeFileSync(p, html);
}
for (const f of ["proto.js", "assets/data.js"]) {
  if (!existsSync(join(OUT, f))) continue;
  for (const m of read(join(OUT, f)).matchAll(/\bicon\(\s*["']([a-z0-9-]+)["']/g)) used.add(m[1]);
}
const ICONS = join(HERE, "../icons");
const missing = [];
let svgCss = `/* 자동 생성 — 직접 고치지 말 것. SVG 를 CSS 코드(URL 인코딩 data URI)로 바꾼 것.
 * 아이콘: Lucide v0.460.0 (ISC, 상업적 이용 가능) · 로고: ALL# BI (Figma Logo/ALL# Mark 30:1942 · 182:35)
 * 빌드: prototype/_build/a-krds/build.mjs */
.icon { display: inline-block; flex: none; width: var(--allsharp-size-icon); height: var(--allsharp-size-icon); background-color: currentColor; vertical-align: middle;
  -webkit-mask-position: center; mask-position: center; -webkit-mask-size: contain; mask-size: contain; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; }
`;
const iconSvg = (n) => {
  const base = n.endsWith("-fill") ? n.slice(0, -5) : n;
  const f = join(ICONS, `${base}.svg`);
  if (!existsSync(f)) return null;
  let s = read(f).replace(/\sclass="[^"]*"/, "").replace(/stroke="currentColor"/, 'stroke="black"').replace(/stroke-width="2"/, 'stroke-width="1.8"');
  if (n.endsWith("-fill")) s = s.replace(/fill="none"/, 'fill="black"');
  return s;
};
let iconCount = 0;
for (const n of [...used].sort()) {
  const s = iconSvg(n);
  if (!s) { missing.push(n); continue; }
  const uri = dataUri(s);
  svgCss += `.i-${n} { -webkit-mask-image: ${uri}; mask-image: ${uri}; }\n`;
  iconCount++;
}
// 즐겨찾기 ★ — 등록된 상태는 채운 별 (메모: favorite-star-roles)
const starFill = dataUri(iconSvg("star-fill"));
svgCss += `.mdi-fav[aria-pressed="true"] .i-star { -webkit-mask-image: ${starFill}; mask-image: ${starFill}; }\n`;
// 로고 — 밝은 모드: Color=Default · 어두운 모드: Color=White
const logo = read(join(SRC, "logo.svg"));
const logoDark = logo.replace(/fill="#CE1B22"/g, 'fill="#FFFFFF"').replace(/fill="#005395"/g, 'fill="#FFFFFF"');
svgCss += `.bi { display: block; width: 60px; height: 28px; background: ${dataUri(logo)} center / contain no-repeat; }\n`;
svgCss += `[data-mode="dark"] .bi { background-image: ${dataUri(logoDark)}; }\n`;
// 지출진행 단계 화살표 — Figma Step 모양(모서리 4 · 끝 둥글게)을 mask 로. 폭·높이에 맞춰 늘린다
const stepFirst = dataUri(read(join(SRC, "step-first.svg"))), stepMid = dataUri(read(join(SRC, "step.svg")));
svgCss += `.steps li { -webkit-mask: ${stepMid} 0 0 / 100% 100% no-repeat; mask: ${stepMid} 0 0 / 100% 100% no-repeat; }\n`;
svgCss += `.steps li:first-child { -webkit-mask-image: ${stepFirst}; mask-image: ${stepFirst}; }\n`;
// 지연 단계 테두리 — 같은 path 를 non-scaling-stroke 로 그려 늘어나도 두께 균일 · 바깥 절반은 li 마스크에 잘려 1.5px 만 보임
const toStroke = (svg) => svg.replace(/fill="black"/, `fill="none" stroke="black" stroke-width="3" vector-effect="non-scaling-stroke"`);
const stepFirstLine = dataUri(toStroke(read(join(SRC, "step-first.svg")))), stepMidLine = dataUri(toStroke(read(join(SRC, "step.svg"))));
svgCss += `/* 지연 단계 테두리: 같은 path 를 non-scaling-stroke 로 그려 늘어나도 두께 균일 · 바깥 절반은 li 마스크에 잘려 1.5px 만 보임 */\n`;
svgCss += `.steps li.is-warning::before { -webkit-mask: ${stepMidLine} 0 0 / 100% 100% no-repeat; mask: ${stepMidLine} 0 0 / 100% 100% no-repeat; }\n`;
svgCss += `.steps li.is-warning:first-child::before { -webkit-mask-image: ${stepFirstLine}; mask-image: ${stepFirstLine}; }\n`;
writeFileSync(join(OUT, "assets/svg.css"), svgCss);

/* ---------- 4. 컴포넌트 목록 ---------- */
const meta = JSON.parse(read(join(SRC, "components.meta.json")));
const counts = {};
for (const [id, s] of Object.entries(SCREENS)) {
  for (const m of read(join(OUT, s.file)).matchAll(/\sdata-ds\s*=\s*["']([^"']+)["']/g)) {
    (counts[m[1]] ??= {})[id] = (counts[m[1]][id] || 0) + 1;
  }
}
const unknown = Object.keys(counts).filter((n) => !meta.components[n]);
const components = Object.keys(counts).sort().map((name) => ({
  name,
  tag: `ds:${name}`,
  ...meta.components[name],
  usedIn: counts[name],
  css: meta.components[name]?.css ?? `assets/components.css#${name}`,
  figma: meta.components[name]?.figma ?? null,
}));
writeFileSync(join(OUT, "ds/components.json"), JSON.stringify({ theme: "trust-blue", generatedBy: "prototype/_build/a-krds/build.mjs", components }, null, 2) + "\n");

/* ---------- 5. manifest ---------- */
const SOURCES = [
  "prototype/a-krds/login-visual/v3-recommended.html",
  "prototype/a-krds/login-visual/login-common.css",
  "prototype/a-krds/login-visual/login-form.js",
  "design/00-spec/screens.json",
];
const manifest = {
  concept: "A-krds",
  theme: "trust-blue",
  figma: {
    file: "wDJDQTBnDTp5gKcqx7Yo86",
    nodes: {
      home: "640:24566", "hr-status": "640:25151", "work-standard": "640:25799",
      "settings-panel": "210:12982", loading: "345:14426", toast: "345:17275", "home-dark": "210:10273",
    },
    note: "Figma 는 해시를 낼 수 없어 노드만 적는다. Figma 가 바뀌면 다시 받아 빌드한다.",
  },
  sources: Object.fromEntries(SOURCES.map((p) => [p, sha(join(REPO, p))])),
  // 탐색 시안 하위 폴더 — 화면 목록(index.html)에서 비교용으로 여는 화면. 폴더째 공유에 포함되므로 독립 실행 검사는 받고,
  // 디자인시스템 원재료가 아니라서 토큰 · 색 리터럴 · 인라인 style · 글꼴 검사(check-prototype checkDsReady)는 받지 않는다
  explore: {
    "login-visual": "로그인 비주얼 3안 비교 (login.html 의 원본 시안)",
    lnb: "LNB 케이스 비교 (_build/a-krds/lnb-cases.mjs)",
    fav: "화면 즐겨찾기 케이스 비교 (_build/a-krds/fav-cases.mjs)",
    drawer: "메뉴 드로어 케이스 비교 (_build/a-krds/drawer-cases.mjs)",
    newwin: "메뉴 드로어 새 창 열기 케이스 비교 (_build/a-krds/newwin-cases.mjs)",
    loading: "로딩 표시 케이스 비교 (_build/a-krds/loading-cases.mjs)",
  },
};
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log(`tokens.css ✓  svg.css 아이콘 ${iconCount}종 + 로고${missing.length ? ` (없음: ${missing.join(", ")})` : ""}  화면 ${Object.keys(SCREENS).length}  컴포넌트 ${components.length}종${unknown.length ? ` (meta 없음: ${unknown.join(", ")})` : ""}`);
if (missing.length || unknown.length) process.exitCode = 1;
