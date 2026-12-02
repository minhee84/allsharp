#!/usr/bin/env node
/**
 * check-prototype.mjs · HTML 프로토타입 검사
 *
 *   npm run check:prototype -- --only A
 *
 * 정적: 4화면 + proto.js, data-nav 대상 존재, 로그인에서 모든 화면 도달,
 *       data-ix 수 ≥ screens.json interactions 수, manifest 해시 = 현재 시안 (아니면 재생성 필요)
 *       독립 실행: 폴더 밖 경로 · 외부(http) 참조 · 없는 로컬 파일 0건 (폴더째 압축 공유 전제)
 *       디자인시스템 준비: ds/tokens.json ↔ assets/tokens.css, var() 정의, 색 리터럴 · 인라인 style 0, data-ds ↔ components.json
 * 렌더: 각 화면 콘솔 오류 0 (reduced-motion), 로그인 primary 클릭 → 홈 이동
 *       폴더를 임시 위치에 복사해 file:// 로 열었을 때 외부 요청 · 로드 실패 0건
 *       접근성 자동 검사(axe-core · WCAG 2.2 AA 태그) 각 화면 + 로그인 오류 상태, critical · serious 0건
 * 웹표준 · 접근성(정적): <html lang> · <title> · 중복 id · 참조 id 존재 · img alt · 장식 아이콘 aria-hidden (기준 docs/a11y.md)
 */
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { getArg, createLog } from "./lib/cli.mjs";
import { loadScreens } from "./lib/concept-rules.mjs";

const log = createLog();
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

/**
 * 화면 이동 그래프 — data-nav 링크 + 메뉴 서랍 버튼
 *   메뉴 서랍(LNB 모듈 → 서랍 안 메뉴 링크)은 JS 가 열 때 그려서 정적 HTML 에 링크가 없다.
 *   서랍을 여는 버튼에 data-drawer 와 data-for="{화면}" 이 함께 있으면 그 화면으로 가는 경로로 본다.
 *   실제로 서랍을 열어 링크가 나오는지는 렌더 검사("메뉴 서랍 경로")가 확인한다.
 */
export function navGraph(htmlById) {
  const g = {};
  for (const [id, html] of Object.entries(htmlById)) {
    const nav = [...html.matchAll(/data-nav="([^"]+)"/g)].map((m) => m[1]);
    const drawer = drawerEdges(html).map((e) => e.to);
    g[id] = [...new Set([...nav, ...drawer])];
  }
  return g;
}

/** 메뉴 서랍 버튼: <… data-drawer="{서랍 id}" … data-for="{화면}" …> */
export function drawerEdges(html) {
  return [...html.matchAll(/<[a-z]+\b[^>]*\bdata-drawer="([^"]+)"[^>]*>/g)]
    .map((m) => ({ drawer: m[1], to: (m[0].match(/\bdata-for="([^"]+)"/) || [])[1] }))
    .filter((e) => e.to);
}

export function reachable(graph, start) {
  const seen = new Set([start]);
  const q = [start];
  while (q.length) for (const n of graph[q.shift()] ?? []) if (!seen.has(n)) (seen.add(n), q.push(n));
  return seen;
}

export function checkPrototypeStatic(dir, concept, screens, root = ".") {
  const r = [];
  const html = {};
  const missing = [];
  for (const s of screens) {
    const f = join(dir, s.file);
    if (existsSync(f)) html[s.id] = readFileSync(f, "utf8");
    else missing.push(s.file);
  }
  r.push({ name: "화면 파일", pass: !missing.length, detail: missing.length ? `없음: ${missing.join(", ")}` : `${screens.length}개` });
  const noProto = Object.entries(html).filter(([, h]) => !/src="proto\.js"/.test(h)).map(([id]) => id);
  r.push({ name: "proto.js 연결", pass: existsSync(join(dir, "proto.js")) && !noProto.length, detail: noProto.length ? `연결 없음: ${noProto.join(", ")}` : "통과" });

  const g = navGraph(html);
  const ids = new Set(screens.map((s) => s.id));
  const dangling = Object.entries(g).flatMap(([from, tos]) => tos.filter((t) => !ids.has(t)).map((t) => `${from}→${t}`));
  r.push({ name: "data-nav 대상", pass: !dangling.length, detail: dangling.length ? `없는 화면: ${dangling.join(", ")}` : "통과" });
  const start = screens[0].id;
  const seen = reachable(g, start);
  const unreached = screens.map((s) => s.id).filter((id) => !seen.has(id));
  r.push({ name: `${start} 에서 모든 화면 도달`, pass: !unreached.length, detail: unreached.length ? `도달 불가: ${unreached.join(", ")}` : "통과" });

  const short = screens
    .filter((s) => html[s.id])
    .map((s) => {
      const have = new Set([...html[s.id].matchAll(new RegExp(`data-ix="${s.id}-\\d+"`, "g"))].map((m) => m[0])).size;
      return { id: s.id, have, need: (s.interactions || []).length };
    })
    .filter((x) => x.have < x.need);
  r.push({ name: "인터랙션 연결 (data-ix)", pass: !short.length, detail: short.length ? short.map((x) => `${x.id} ${x.have}/${x.need}`).join(" · ") : "screens.json 전부" });

  const mf = join(dir, "manifest.json");
  if (!existsSync(mf)) r.push({ name: "manifest.json", pass: false, detail: "원본 시안 해시 없음" });
  else {
    const m = JSON.parse(readFileSync(mf, "utf8"));
    const stale = Object.entries(m.sources || {}).filter(([p, h]) => !existsSync(join(root, p)) || sha(join(root, p)) !== h).map(([p]) => p);
    r.push({ name: "시안과 동기화", pass: !stale.length, detail: stale.length ? `시안 변경됨 → 재생성 필요: ${stale.join(", ")}` : `${Object.keys(m.sources || {}).length}개 파일 일치` });
  }
  return r;
}

export const PROTOTYPE_ROOT = "prototype";

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

/** html · css · js 안의 참조(src · href · url() · import · fetch)를 모은다 */
export function collectRefs(text, ext) {
  const refs = [];
  const add = (re) => {
    for (const m of text.matchAll(re)) refs.push(m[1].trim());
  };
  if (ext === ".html") add(/\s(?:src|href|poster|data-src)\s*=\s*["']([^"']+)["']/gi);
  if (ext === ".html" || ext === ".css") {
    add(/url\(\s*["']?([^"')]+)["']?\s*\)/gi);
    add(/@import\s+["']([^"']+)["']/gi);
  }
  if (ext === ".js") {
    add(/\bimport\s*(?:[^"'()]*?from\s*)?["']([^"']+)["']/g);
    add(/\bfetch\(\s*["']([^"']+)["']/g);
  }
  return refs;
}

/** 폴더 하나만 압축해 보내도 열리는지 (정적) */
export function checkStandalone(dir) {
  const root = resolve(dir);
  const outside = [];
  const external = [];
  const missing = [];
  for (const f of walk(root)) {
    const ext = f.slice(f.lastIndexOf(".")).toLowerCase();
    if (![".html", ".css", ".js"].includes(ext) || f.includes(`${sep}vendor${sep}`)) continue;
    const at = relative(root, f).replaceAll(sep, "/");
    const text = readFileSync(f, "utf8");
    // <base href> 가 있는 화면(케이스 비교 화면 등)은 상대 경로를 그 기준으로 푼다
    const baseHref = ext === ".html" ? (text.match(/<base\s+href\s*=\s*["']([^"']+)["']/i) || [])[1] : null;
    const baseDir = baseHref && !/^(https?:)?\/\//i.test(baseHref) ? resolve(dirname(f), baseHref) : dirname(f);
    // 외부 사이트로 가는 하이퍼링크(<a href="https://…"> · Figma 바로가기 등)는 불러오는 자원이 아니라 이동이다 → 외부 요청에서 뺀다
    const anchors = ext === ".html" ? new Set([...text.matchAll(/<a\b[^>]*\shref\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1].trim())) : new Set();
    for (const ref of collectRefs(text, ext)) {
      if (/^(#|data:|mailto:|tel:|javascript:|blob:)/i.test(ref) || ref.includes("${")) continue;
      if (/^(https?:)?\/\//i.test(ref)) {
        if (!anchors.has(ref)) external.push(`${at} → ${ref}`);
        continue;
      }
      const target = resolve(ref === baseHref ? dirname(f) : baseDir, decodeURI(ref.split(/[?#]/)[0]));
      if (target !== root && !target.startsWith(root + sep)) outside.push(`${at} → ${ref}`);
      else if (!existsSync(target)) missing.push(`${at} → ${ref}`);
    }
  }
  const show = (a) => a.slice(0, 4).join(" · ") + (a.length > 4 ? ` 외 ${a.length - 4}건` : "");
  const readme = existsSync(join(root, "README.txt"));
  // SVG 는 CSS 코드(data URI)로: .svg 파일 · <img src="*.svg"> · url(*.svg) 금지
  const svgFiles = walk(root).filter((f) => /\.svg$/i.test(f)).map((f) => relative(root, f).replaceAll(sep, "/"));
  const svgRefs = walk(root)
    .filter((f) => /\.(html|css|js)$/i.test(f) && !f.includes(`${sep}vendor${sep}`))
    .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/(?:src|href)\s*=\s*["']([^"']+\.svg)["']|url\(\s*["']?([^"')]+\.svg)["']?\s*\)/gi)]
      .map((m) => `${relative(root, f).replaceAll(sep, "/")} → ${m[1] || m[2]}`));
  // JS 로 <svg> 를 끼워 넣는 방식 금지 (아이콘 스크립트 · createIcons 등). vendor 라이브러리는 제외
  const svgInject = walk(root)
    .filter((f) => /\.(html|js)$/i.test(f) && !f.includes(`${sep}vendor${sep}`))
    .filter((f) => {
      const t = readFileSync(f, "utf8");
      const js = /\.js$/i.test(f) ? t : [...t.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join("\n");
      return /<svg[\s>]|createIcons\s*\(|createElementNS\([^)]*svg/i.test(js);
    })
    .map((f) => `JS 주입 ${relative(root, f).replaceAll(sep, "/")}`);
  return [
    { name: "독립 실행 · 폴더 밖 경로", pass: !outside.length, detail: outside.length ? show(outside) : "0건" },
    { name: "독립 실행 · 외부 요청(CDN 등)", pass: !external.length, detail: external.length ? `assets/vendor 로 옮길 것: ${show(external)}` : "0건" },
    { name: "독립 실행 · 없는 로컬 파일", pass: !missing.length, detail: missing.length ? show(missing) : "0건" },
    { name: "README.txt", pass: readme, detail: readme ? "있음" : "공유받는 사람용 안내 없음" },
    { name: "SVG 는 CSS 코드로 (파일 · 파일 참조 · JS 주입 없음)", pass: !svgFiles.length && !svgRefs.length && !svgInject.length, detail: [...svgFiles.map((f) => `파일 ${f}`), ...svgRefs, ...svgInject].slice(0, 4).join(" · ") || "0건" },
  ];
}

/** tokens.json (Tokens Studio 세트) → { "--allsharp-…": 세트 } */
export function flattenTokens(json) {
  const out = {};
  const walkSet = (node, path, set) => {
    if (!node || typeof node !== "object" || Array.isArray(node)) return; // 그룹의 description 등 글자 값
    if ("value" in node) {
      out[`--allsharp-${path.join("-")}`] = set;
      return;
    }
    for (const [k, v] of Object.entries(node || {})) if (!k.startsWith("$")) walkSet(v, [...path, k], set);
  };
  for (const [set, node] of Object.entries(json || {})) if (!set.startsWith("$")) walkSet(node, [], set);
  return out;
}

const COLOR_LIT = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g;
const stripCssComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");

/**
 * Figma 에서 가져온 토큰이면 $metadata.sourceFrames 가 screens.json 화면 목록과 1:1 인지.
 * 값: { light: "노드ID", dark?: "노드ID" } 또는 { pending: "아직 프레임이 없는 이유" }
 * 화면이 늘었는데 프레임을 안 적으면 여기서 실패한다 (CLAUDE.md "새 화면은 screens.json 에 넣을지 묻는다").
 */
export function checkSourceFrames(tokensJson, screens) {
  const name = "Figma 원본 프레임 ↔ screens.json";
  const meta = tokensJson?.$metadata || {};
  if (!/Figma/i.test(String(meta.source || ""))) return { name, pass: true, detail: "Figma 원본 없음 — 대조 생략" };
  const frames = meta.sourceFrames;
  if (!frames || typeof frames !== "object") return { name, pass: false, detail: "$metadata.sourceFrames 없음 — 화면 id 별 Figma 노드 ID 를 적는다" };
  const ids = screens.map((s) => s.id);
  const node = /^\d+:\d+$/;
  const missing = ids.filter((id) => !(id in frames));
  const extra = Object.keys(frames).filter((k) => !ids.includes(k));
  const bad = Object.entries(frames)
    .filter(([, v]) => !(v && ((typeof v.pending === "string" && v.pending.trim()) || (node.test(v.light || "") && (v.dark == null || node.test(v.dark))))))
    .map(([k]) => k);
  const pending = ids.filter((id) => frames[id]?.pending);
  const issues = [
    missing.length && `프레임 없음: ${missing.join(", ")}`,
    extra.length && `screens.json 에 없는 화면: ${extra.join(", ")}`,
    bad.length && `형식 오류(light 노드 ID 또는 pending 사유): ${bad.join(", ")}`,
  ].filter(Boolean);
  return {
    name,
    pass: !issues.length,
    detail: issues.join(" · ") || `${ids.length}화면${pending.length ? ` (프레임 대기: ${pending.join(", ")})` : ""}`,
  };
}

/** 디자인시스템 · 스토리북으로 넘길 수 있게 나눠져 있는지 */
export function checkDsReady(dir, screens) {
  const root = resolve(dir);
  const r = [];
  const readJson = (p) => {
    try {
      return JSON.parse(readFileSync(join(root, p), "utf8"));
    } catch {
      return null;
    }
  };
  const tokensJson = readJson("ds/tokens.json");
  const compJson = readJson("ds/components.json");
  const tokensCssPath = join(root, "assets/tokens.css");
  const tokensCss = existsSync(tokensCssPath) ? stripCssComments(readFileSync(tokensCssPath, "utf8")) : "";
  r.push({ name: "ds/tokens.json · assets/tokens.css", pass: !!tokensJson && !!tokensCss, detail: !tokensJson ? "tokens.json 없음 또는 JSON 오류" : !tokensCss ? "tokens.css 없음" : "있음" });
  r.push({ name: "ds/components.json", pass: Array.isArray(compJson?.components), detail: compJson ? "있음" : "없음 또는 JSON 오류" });

  const defined = new Set([...tokensCss.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  if (tokensJson && tokensCss) {
    const fromJson = Object.keys(flattenTokens(tokensJson));
    const dsDefined = [...defined].filter((n) => n.startsWith("--allsharp-"));
    const notInCss = fromJson.filter((n) => !defined.has(n));
    const notInJson = dsDefined.filter((n) => !fromJson.includes(n));
    const badPrefix = [...defined].filter((n) => !/^--(allsharp|dhx|app)-/.test(n));
    const issues = [
      notInCss.length && `css 에 없음: ${notInCss.slice(0, 3).join(", ")}${notInCss.length > 3 ? ` 외 ${notInCss.length - 3}` : ""}`,
      notInJson.length && `json 에 없음: ${notInJson.slice(0, 3).join(", ")}${notInJson.length > 3 ? ` 외 ${notInJson.length - 3}` : ""}`,
      badPrefix.length && `--allsharp/--dhx/--app 아닌 이름: ${badPrefix.slice(0, 3).join(", ")}`,
    ].filter(Boolean);
    r.push({ name: "토큰 json ↔ css 일치", pass: !issues.length, detail: issues.join(" · ") || `${fromJson.length}개` });
  }
  if (tokensJson) r.push(checkSourceFrames(tokensJson, screens));

  // 탐색 시안 하위 폴더(manifest.json explore)는 디자인시스템 원재료가 아니다 → 토큰 · 색 리터럴 · 인라인 style · 글꼴 검사에서 뺀다 (독립 실행 검사는 그대로 받는다)
  const explore = Object.keys(readJson("manifest.json")?.explore || {});
  const inExplore = (f) => explore.some((d) => relative(root, f).replaceAll(sep, "/").startsWith(`${d}/`));
  const files = walk(root).filter((f) => /\.(html|css)$/i.test(f) && !f.includes(`${sep}vendor${sep}`) && !inExplore(f));
  // 같은 CSS 파일 안에서 선언한 변수(마우스 위치 같은 실행 중 상태값)는 정의된 것으로 본다. 색 · 간격 값은 토큰이어야 하므로 색 리터럴 검사가 따로 잡는다
  const local = new Set(files.filter((f) => f.endsWith(".css") && !f.endsWith(`${sep}tokens.css`)).flatMap((f) => [...stripCssComments(readFileSync(f, "utf8")).matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1])));
  for (const n of local) defined.add(n);
  const undefinedVars = new Set();
  const literals = [];
  const inline = [];
  for (const f of files) {
    const at = relative(root, f).replaceAll(sep, "/");
    const text = stripCssComments(readFileSync(f, "utf8"));
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) if (!defined.has(m[1])) undefinedVars.add(m[1]);
    if (at !== "assets/tokens.css") {
      const lits = text.replace(/<script[\s\S]*?<\/script>/gi, "").match(COLOR_LIT) || [];
      if (lits.length) literals.push(`${at} ${lits.length}개`);
    }
    if (at.endsWith(".html")) {
      const n = (text.match(/\sstyle\s*=\s*["']/gi) || []).length;
      if (n) inline.push(`${at} ${n}개`);
    }
  }
  r.push({ name: "var() 가 tokens.css 에 정의됨", pass: !undefinedVars.size, detail: undefinedVars.size ? [...undefinedVars].slice(0, 4).join(", ") : "통과" });
  r.push({ name: "tokens.css 밖 색 리터럴", pass: !literals.length, detail: literals.join(" · ") || "0건" });
  r.push({ name: "인라인 style 속성", pass: !inline.length, detail: inline.join(" · ") || "0건" });

  // 글꼴: Pretendard GOV 굵기별 정적 subset 먼저 · 굵기 400~700 · 12px 미만 글자 없음 (작은 글자 선명도)
  const fontsCss = existsSync(join(root, "assets/fonts.css")) ? readFileSync(join(root, "assets/fonts.css"), "utf8") : "";
  const staticFaces = [400, 500, 600, 700].filter((w) => new RegExp(`font-family:\\s*"Pretendard GOV"[^}]*font-weight:\\s*${w}\\b`).test(fontsCss));
  const famMatch = tokensCss.match(/--allsharp-font-family:\s*([^;]+);/);
  const famFirst = famMatch ? famMatch[1].trim().split(",")[0].trim() : "";
  const cssAll = files.filter((f) => f.endsWith(".css")).map((f) => [relative(root, f).replaceAll(sep, "/"), stripCssComments(readFileSync(f, "utf8"))]);
  const badWeights = cssAll.flatMap(([at, t]) => [...t.matchAll(/font-weight:\s*(\d+)\s*[;}]/g)].filter((m) => ![400, 500, 600, 700].includes(+m[1]) && at !== "assets/fonts.css").map((m) => `${at} ${m[1]}`));
  const tokenWeights = [...tokensCss.matchAll(/--allsharp-font-[\w-]*weight:\s*(\d+)/g)].filter((m) => ![400, 500, 600, 700].includes(+m[1])).map((m) => `tokens ${m[1]}`);
  const tiny = cssAll.flatMap(([at, t]) => [...t.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].filter((m) => +m[1] < 12).map((m) => `${at} ${m[1]}px`));
  const fontIssues = [
    staticFaces.length < 4 && `정적 subset @font-face ${staticFaces.length}/4`,
    famFirst !== '"Pretendard GOV"' && `--allsharp-font-family 첫 글꼴 ${famFirst || "없음"} (→ "Pretendard GOV")`,
    [...badWeights, ...tokenWeights].length && `400~700 밖 굵기: ${[...badWeights, ...tokenWeights].slice(0, 3).join(", ")}`,
    tiny.length && `12px 미만: ${tiny.slice(0, 3).join(", ")}`,
  ].filter(Boolean);
  r.push({ name: "글꼴 · 작은 글자 선명도", pass: !fontIssues.length, detail: fontIssues.join(" · ") || "정적 subset 4종 먼저 · 굵기 400~700 · 12px 이상" });

  const counts = {};
  for (const s of screens) {
    const f = join(root, s.file);
    if (!existsSync(f)) continue;
    for (const m of readFileSync(f, "utf8").matchAll(/\sdata-ds\s*=\s*["']([^"']+)["']/g)) {
      (counts[m[1]] ??= {})[s.id] = (counts[m[1]][s.id] || 0) + 1;
    }
  }
  if (Array.isArray(compJson?.components)) {
    const listed = new Map(compJson.components.map((c) => [c.name, c]));
    const unlisted = Object.keys(counts).filter((n) => !listed.has(n));
    const unused = [...listed.keys()].filter((n) => !counts[n]);
    const wrong = [...listed.values()]
      .filter((c) => counts[c.name] && JSON.stringify(Object.entries(c.usedIn || {}).sort()) !== JSON.stringify(Object.entries(counts[c.name]).sort()))
      .map((c) => c.name);
    const issues = [
      unlisted.length && `목록에 없음: ${unlisted.join(", ")}`,
      unused.length && `화면에 없음: ${unused.join(", ")}`,
      wrong.length && `usedIn 불일치: ${wrong.join(", ")}`,
    ].filter(Boolean);
    r.push({ name: "data-ds ↔ components.json", pass: !issues.length && Object.keys(counts).length > 0, detail: issues.join(" · ") || (Object.keys(counts).length ? `${Object.keys(counts).length}종` : "data-ds 표시 없음") });
  }
  return r;
}

/**
 * 웹표준 · 접근성 (정적) — 기준 docs/a11y.md
 *   <html lang> · <title> · 중복 id · aria-describedby / aria-labelledby / aria-controls / label[for] 대상 존재 · img alt · 장식 아이콘 aria-hidden
 *   JS 가 나중에 만드는 요소는 여기서 못 본다 → 렌더 검사(axe-core)가 함께 본다
 */
export function checkA11yStatic(dir, screens) {
  const r = [];
  const issues = { lang: [], title: [], dupId: [], ref: [], alt: [], icon: [] };
  for (const s of screens) {
    const f = join(dir, s.file);
    if (!existsSync(f)) continue;
    const html = readFileSync(f, "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b[\s\S]*?<\/script>/gi, "");
    if (!/<html\b[^>]*\blang="[a-z]{2}/i.test(html)) issues.lang.push(s.id);
    if (!/<title>[^<]+<\/title>/i.test(html)) issues.title.push(s.id);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    const seen = new Set();
    for (const id of ids) seen.has(id) ? issues.dupId.push(`${s.id}#${id}`) : seen.add(id);
    for (const m of html.matchAll(/\s(aria-describedby|aria-labelledby|aria-controls|for)="([^"]+)"/g))
      for (const t of m[2].split(/\s+/)) if (t && !seen.has(t)) issues.ref.push(`${s.id} ${m[1]}→${t}`);
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) if (!/\salt="/.test(m[0])) issues.alt.push(s.id);
    for (const m of html.matchAll(/<i\b[^>]*class="[^"]*\bicon\b[^"]*"[^>]*>/g)) if (!/aria-hidden="true"|role="img"/.test(m[0])) issues.icon.push(s.id);
  }
  const uniq = (a) => [...new Set(a)];
  const show = (a) => (a.length ? uniq(a).slice(0, 4).join(" · ") + (uniq(a).length > 4 ? ` 외 ${uniq(a).length - 4}` : "") : "0건");
  r.push({ name: "웹표준 · <html lang> · <title>", pass: !issues.lang.length && !issues.title.length, detail: [issues.lang.length && `lang 없음: ${issues.lang.join(", ")}`, issues.title.length && `title 없음: ${issues.title.join(", ")}`].filter(Boolean).join(" · ") || "전 화면" });
  r.push({ name: "웹표준 · 중복 id", pass: !issues.dupId.length, detail: show(issues.dupId) });
  r.push({ name: "접근성 · 참조 대상 id 존재 (describedby · labelledby · controls · for)", pass: !issues.ref.length, detail: show(issues.ref) });
  r.push({ name: "접근성 · img alt · 장식 아이콘 aria-hidden", pass: !issues.alt.length && !issues.icon.length, detail: [issues.alt.length && `alt 없음: ${show(issues.alt)}`, issues.icon.length && `aria-hidden 없음: ${show(issues.icon)}`].filter(Boolean).join(" · ") || "0건" });
  return r;
}

/**
 * 접근성 자동 검사 (렌더) — axe-core, WCAG 2.2 AA 태그 (KWCAG 2.2 중 자동 판정 가능한 항목과 겹친다)
 *   각 화면 첫 상태 + 로그인 오류 상태(빈 칸 제출). critical · serious 0건이면 통과, moderate · minor 는 목록만
 *   자동 검사는 일부만 잡는다 — 키보드 · 화면낭독기 확인은 docs/a11y.md 수동 체크리스트
 */
async function axeChecks(browser, dir, screens) {
  let axePath;
  try {
    axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
  } catch {
    return [{ name: "접근성 자동 검사 (axe-core)", pass: false, detail: "axe-core 없음 (npm install)" }];
  }
  const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
  const run = async (page) => {
    await page.addScriptTag({ path: axePath });
    return page.evaluate((tags) => window.axe.run(document, { runOnly: { type: "tag", values: tags } }).then((x) => x.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length }))), TAGS);
  };
  const report = (name, v) => {
    const bad = v.filter((x) => x.impact === "critical" || x.impact === "serious");
    const fmt = (a) => a.map((x) => `${x.id}(${x.impact} ${x.n})`).join(" · ");
    return { name, pass: !bad.length, detail: v.length ? fmt(bad.length ? bad : v) + (bad.length ? "" : " — 경미, 확인만") : "위반 0건" };
  };
  const r = [];
  for (const s of screens) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(pathToFileURL(resolve(dir, s.file)).href);
    await page.waitForTimeout(300);
    r.push(report(`접근성 자동 검사 (axe) · ${s.id}`, await run(page)));
    if (s.id === screens[0].id) {
      // 로그인 오류 상태 — 빈 칸으로 제출해 필드 메시지 · aria-invalid 가 붙은 상태를 본다
      for (const input of await page.locator("input:visible").all()) {
        const type = await input.getAttribute("type");
        if (type !== "checkbox" && type !== "radio") await input.fill("").catch(() => {});
      }
      await page.locator('[data-action="primary"]').first().click().catch(() => {});
      await page.waitForTimeout(200);
      r.push(report(`접근성 자동 검사 (axe) · ${s.id} 오류 상태`, await run(page)));
    }
    await page.close();
  }
  return r;
}

async function renderChecks(dir, screens) {
  // 화면 파일이 빠진 폴더(작업 중)는 브라우저를 열지 않는다 — goto 가 던져서 다음 폴더 검사까지 멈추기 때문
  const absent = screens.filter((s) => !existsSync(join(dir, s.file))).map((s) => s.file);
  if (absent.length) return [{ name: "렌더 검사 (콘솔 · 흐름 · axe)", pass: false, detail: `화면 파일 없음으로 건너뜀: ${absent.join(", ")}` }];
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    return [{ name: "렌더 검사", pass: false, detail: "playwright 없음" }];
  }
  const browser = await chromium.launch();
  const r = [];
  for (const s of screens) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(pathToFileURL(resolve(dir, s.file)).href);
    await page.waitForTimeout(300);
    r.push({ name: `콘솔 오류 · ${s.id}`, pass: !errors.length, detail: errors.slice(0, 2).join(" / ") || "0건" });
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(pathToFileURL(resolve(dir, screens[0].file)).href);
  let landed = null;
  try {
    for (const input of await page.locator("input:visible").all()) {
      const type = await input.getAttribute("type");
      if (type === "checkbox" || type === "radio") continue;
      await input.fill(type === "password" ? "demo-password" : "demo").catch(() => {});
    }
    await page.locator('[data-action="primary"]').first().click();
    await page.waitForFunction(() => document.body.dataset.screen === "home", null, { timeout: 4000 });
    landed = "home";
  } catch {
    landed = await page.evaluate(() => document.body.dataset.screen).catch(() => null);
  }
  r.push({ name: "로그인 → 홈", pass: landed === "home", detail: `도착: ${landed}` });
  await page.close();

  // 압축을 다른 곳에 푼 상황: 임시 폴더에 복사해서 file:// 로 연다
  const tmp = mkdtempSync(join(tmpdir(), "proto-"));
  const copy = join(tmp, "unzipped");
  cpSync(dir, copy, { recursive: true });
  const bad = [];
  try {
    for (const s of screens) {
      const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      p.on("request", (q) => {
        const u = q.url();
        if (!u.startsWith("file:") && !u.startsWith("data:") && !u.startsWith("blob:")) bad.push(`${s.id} 외부 ${u}`);
      });
      p.on("requestfailed", (q) => bad.push(`${s.id} 실패 ${q.url().split("/").slice(-2).join("/")}`));
      await p.goto(pathToFileURL(join(copy, s.file)).href);
      await p.waitForTimeout(300);
      await p.close();
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  // 메뉴 서랍 경로 — 정적 그래프가 data-drawer + data-for 로 가정한 경로를 실제로 열어 링크가 나오는지 확인
  const drawerBad = [];
  let drawerCount = 0;
  for (const s of screens) {
    const f = resolve(dir, s.file);
    if (!existsSync(f)) continue;
    const edges = drawerEdges(readFileSync(f, "utf8"));
    if (!edges.length) continue;
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(pathToFileURL(f).href);
    await p.waitForTimeout(200);
    for (const e of edges) {
      drawerCount++;
      const ok = await p.locator(`[data-drawer="${e.drawer}"]`).first().click().then(
        () => p.waitForSelector(`#${e.drawer} [data-nav="${e.to}"]`, { state: "attached", timeout: 1500 }).then(() => true, () => false),
        () => false,
      );
      if (!ok) drawerBad.push(`${s.id} ${e.drawer}→${e.to}`);
      await p.keyboard.press("Escape").catch(() => {});
    }
    await p.close();
  }
  r.push({ name: "메뉴 서랍 경로 (열어서 링크 확인)", pass: !drawerBad.length, detail: drawerBad.length ? `링크 없음: ${drawerBad.join(" · ")}` : `${drawerCount}개 경로 확인` });
  r.push(...(await axeChecks(browser, dir, screens)));
  r.push({ name: "다른 위치에서 열기 (압축 해제 가정)", pass: !bad.length, detail: bad.slice(0, 3).join(" / ") || "외부 요청 · 로드 실패 0건" });
  await browser.close();
  return r;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const screens = loadScreens();
  const only = getArg("--only")
    ? getArg("--only").split(",")
    : existsSync(PROTOTYPE_ROOT)
      ? readdirSync(PROTOTYPE_ROOT, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name)
      : [];
  if (!only.length) log(`\n- ${PROTOTYPE_ROOT}/ 에 프로토타입 없음 (요청 시 /build-prototype html {안})`, "reset");
  let all = [];
  for (const c of only) {
    const dir = join(PROTOTYPE_ROOT, c);
    if (!existsSync(dir)) {
      log(`\n- ${c}: 프로토타입 없음 (요청 시 /build-prototype html ${c})`, "reset");
      continue;
    }
    const res = [
      ...checkPrototypeStatic(dir, c, screens),
      ...checkStandalone(dir),
      ...checkDsReady(dir, screens),
      ...checkA11yStatic(dir, screens),
      ...(await renderChecks(dir, screens)),
    ];
    log(`\n🧭 프로토타입 · ${c}`, res.every((x) => x.pass) ? "green" : "red");
    for (const x of res) log(`  ${x.pass ? "✓" : "✗"} ${x.name}\n    ${x.detail}`, x.pass ? "green" : "red");
    all = all.concat(res);
  }
  const ok = all.filter((x) => x.pass).length;
  log(`\n  ${ok}/${all.length} 통과`, ok === all.length ? "green" : "yellow");
  process.exitCode = ok === all.length ? 0 : 1;
}
