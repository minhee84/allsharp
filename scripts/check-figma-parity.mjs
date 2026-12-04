#!/usr/bin/env node
/**
 * 코드(HTML 프로토타입) ↔ Figma 대조 — 기준은 코드다.
 *
 *   npm run parity:emit   코드 쪽 값을 잰다 (토큰 = ds/tokens.json · 컴포넌트 = 브라우저 실측)
 *                         → prototype/_build/a-krds/parity/expected.json
 *                         → prototype/_build/a-krds/parity/figma-run.js  (scripts/figma-parity.js 에 기대값을 넣은 것)
 *   (Figma)               figma-run.js 내용을 use_figma 로 그대로 실행 → 돌려받은 JSON 을
 *                         prototype/_build/a-krds/parity/figma-result.json 에 저장
 *   npm run check:parity  figma-result.json 판정 (기대값 해시가 다르면 = 코드가 바뀐 뒤 Figma 를 다시 안 잰 것 → FAIL)
 *
 * 규칙 · 비교 방법: docs/figma-code-parity.md
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MAP = JSON.parse(readFileSync(join(ROOT, "scripts/figma-parity.map.json"), "utf8"));
const OUT = join(ROOT, "prototype/_build/a-krds/parity");
const mode = process.argv.includes("--emit") ? "emit" : "check";

/* ---------- 토큰: ds/tokens.json → { light: {name: value}, dark: {...} } ---------- */
function flatten(node, path, out) {
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "value" in v && "type" in v) out[[...path, k].join("/")] = v;
    else if (v && typeof v === "object") flatten(v, [...path, k], out);
  }
  return out;
}
const toHex = (s) => {
  s = String(s).trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(s)) s = "#" + [...s.slice(1)].map((c) => c + c).join("");
  if (/^#[0-9a-f]{6}$/.test(s)) return s + "ff";
  if (/^#[0-9a-f]{8}$/.test(s)) return s;
  const m = s.match(/^rgba?\(([^)]+)\)$/);
  if (m) {
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    const a = p.length > 3 ? p[3] : 1;
    return "#" + [p[0], p[1], p[2], Math.round(a * 255)].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
  }
  return null;
};
function tokenExpect() {
  const tj = JSON.parse(readFileSync(join(ROOT, MAP.prototype, "ds/tokens.json"), "utf8"));
  const res = {};
  // primitive 세트는 참조 해석에만 쓴다 (Figma 대조 대상은 semantic 이름)
  const prim = flatten(tj.primitive || {}, [], {});
  for (const modeName of ["light", "dark"]) {
    const merged = {};
    for (const set of MAP.tokens[modeName]) Object.assign(merged, flatten(tj[set] || {}, [], {}));
    const vals = {};
    for (const [name, t] of Object.entries(merged)) {
      let v = String(t.value);
      // 다른 토큰 참조 {a.b} → 해석 (semantic → semantic → primitive 처럼 여러 단계일 수 있다)
      let hops = 0;
      while (/\{[^}]+\}/.test(v) && hops++ < 8) {
        const ref = v.match(/^\{([^}]+)\}$/);
        if (!ref) break;
        const key = ref[1].split(".").join("/");
        const r = merged[key] || prim[key];
        if (!r) break;
        v = String(r.value);
      }
      if (/\{[^}]+\}/.test(v)) continue;
      if (t.type === "color") { const h = toHex(v); if (h) vals[name] = { type: "color", value: h }; }
      else if (/^-?\d+(\.\d+)?(px)?$/.test(v)) vals[name] = { type: "number", value: parseFloat(v) };
    }
    res[modeName] = vals;
  }
  return res;
}

/* ---------- 컴포넌트: 브라우저 실측 ---------- */
async function measureComponents() {
  const { createRequire } = await import("node:module");
  const require = createRequire(join(ROOT, "package.json"));
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const out = {};
  try {
    for (const item of MAP.components) {
      const page = await browser.newPage({ viewport: item.viewport || MAP.viewport }) /* 항목에 viewport 가 있으면 그 폭에서 잰다 (예: 최소 1280) */;
      await page.goto(pathToFileURL(join(ROOT, MAP.prototype, item.page)).href);
      if (item.setup === "recent") { // 최근 검색어 2건이 있는 상태로 빈 입력창을 연다
        await page.evaluate(() => sessionStorage.setItem("allsharp.recent", JSON.stringify([
          { t: "인사현황(재직기준일)", path: "인사관리 › 인사현황/통계관리", nav: "hr-status" },
          { t: "근무기준설정", path: "복무관리 › 복무관리", nav: "work-standard" }])));
        await page.reload();
        await page.click("#gnbSearchInput");
        await page.waitForTimeout(200);
      }
      if (item.setup === "tour") { // 화면 둘러보기 첫 단계 (첫 방문 상태로 다시 연다)
        await page.goto(pathToFileURL(join(ROOT, MAP.prototype, item.page)).href + "?tour=reset");
        await page.waitForSelector(".tour-pop", { timeout: 5000 });
        await page.waitForTimeout(500);
      }
      if (item.setup === "settings") { // 화면 설정 패널을 연 상태 (위치는 재지 않으므로 hidden 만 푼다)
        await page.evaluate(() => { document.getElementById("settings").hidden = false; });
      }
      if (item.setup === "collapsed") { // LNB 접힘 (64 · 약어) — 홈 둘러보기 덮개를 피해 버튼을 스크립트로 누른다
        await page.evaluate(() => document.getElementById("lnbCollapse").click());
        await page.waitForTimeout(400);
      }
      if (item.setup === "drawer") { // 인사관리 메뉴 드로어를 연 상태 — 홈 둘러보기 덮개를 피해 버튼을 스크립트로 누른다
        await page.evaluate(() => document.querySelector('.lnb-item[data-drawer="mdrawer-hr"]').click());
        await page.waitForTimeout(400);
      }
      if (item.setup === "att-away") { // 오늘 근태 위젯 외출중 (근무중에서 외출 기록) — 홈 둘러보기 덮개를 피해 버튼을 스크립트로 누른다
        await page.evaluate(() => document.querySelector('#attWidget [data-att="away"]').click());
        await page.waitForSelector('#attWidget[data-state="away"]', { timeout: 5000 }); // 처리 중 550ms 뒤 기록
        await page.waitForTimeout(200);
      }
      if (item.setup && item.setup.startsWith("cal-select:")) { // 개인복무 달력에서 날짜를 누른 상태 — 홈 둘러보기 덮개를 피해 스크립트로 누른다
        await page.evaluate((d) => document.querySelector('#calGrid button.day[data-date="' + d + '"]').click(), item.setup.slice(11));
        await page.waitForTimeout(200);
      }
      if (item.setup && item.setup.startsWith("cal-focus:")) { // 날짜를 고른 뒤 그 날짜에 키보드 포커스 (선택 + 포커스 겹침) — 마우스 입력 없이 focus() 하면 :focus-visible 이 된다
        await page.evaluate((d) => { const b = document.querySelector('#calGrid button.day[data-date="' + d + '"]'); b.click(); document.querySelector('#calGrid button.day[data-date="' + d + '"]').focus(); }, item.setup.slice(10));
        await page.waitForTimeout(200);
      }
      if (item.setup && item.setup.startsWith("search:")) {
        await page.click("#gnbSearchInput");
        await page.keyboard.type(item.setup.slice(7));
        await page.waitForTimeout(400);
      }
      const fontSel = (item.props.find((p) => p.startsWith("font:")) || "").slice(5) || null;
      out[item.id] = await page.evaluate(({ sample, code, fontSel }) => {
        let el;
        if (sample) { const box = document.createElement("div"); box.innerHTML = sample; document.body.appendChild(box); el = box.firstElementChild; }
        else el = document.querySelector(code);
        if (!el) return { error: "코드 요소 없음: " + (code || sample) };
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        const px = (v) => parseFloat(v) || 0;
        const kids = [...el.children].filter((c) => { const s = getComputedStyle(c); return s.display !== "none" && s.position !== "absolute" && c.getBoundingClientRect().width > 0; });
        let gap = null;
        if (kids.length > 1) {
          const a = kids[0].getBoundingClientRect(), b = kids[1].getBoundingClientRect();
          const row = cs.display.includes("flex") && !cs.flexDirection.startsWith("column");
          gap = Math.round((row ? b.left - a.right : b.top - a.bottom) * 100) / 100;
        }
        const fEl = fontSel ? el.querySelector(fontSel) : el;
        const fs = fEl ? getComputedStyle(fEl) : cs;
        // 일정 점(::after · 절대 위치): 크기와 요소 가운데에서의 거리 (오른쪽 · 아래가 +)
        const af = getComputedStyle(el, "::after");
        const dot = af.content !== "none" && af.position === "absolute" ? { w: px(af.width), h: px(af.height), dx: Math.round((px(af.left) + px(af.width) / 2 - r.width / 2) * 100) / 100, dy: Math.round((px(af.top) + px(af.height) / 2 - r.height / 2) * 100) / 100 } : null;
        // 선택 테두리: 안쪽 box-shadow 의 퍼짐 값 (예: "rgb(…) 0px 0px 0px 1.5px inset")
        const sh = /inset/.test(cs.boxShadow) ? cs.boxShadow.replace(/rgba?\([^)]*\)/g, "").match(/-?[\d.]+px/g) : null;
        // 포커스 표시: outline 두께 · 간격 (없으면 null)
        const focus = cs.outlineStyle !== "none" && px(cs.outlineWidth) > 0 ? { w: px(cs.outlineWidth), off: px(cs.outlineOffset) } : null;
        return {
          focus, fontWeight: px(fs.fontWeight), dot, ring: sh && sh.length >= 4 ? px(sh[3]) : null,
          w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100,
          pad: [px(cs.paddingTop), px(cs.paddingRight), px(cs.paddingBottom), px(cs.paddingLeft)],
          border: [px(cs.borderTopWidth), px(cs.borderRightWidth), px(cs.borderBottomWidth), px(cs.borderLeftWidth)],
          // 투명 테두리(transparent · 알파 0)는 자리만 차지하고 보이지 않는다 → 테두리 비교는 0, 여백 비교에는 폭을 더한다
          borderVisible: ["Top", "Right", "Bottom", "Left"].map((s) => { const c = cs[`border${s}Color`]; return !(c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c)); }),
          radius: px(cs.borderTopLeftRadius), gap,
          fontSize: px(fs.fontSize), lineHeight: fs.lineHeight === "normal" ? null : px(fs.lineHeight),
        };
      }, { sample: item.sample || null, code: item.code || null, fontSel });
      await page.close();
    }
  } finally { await browser.close(); }
  return out;
}

const hash = (o) => createHash("sha256").update(JSON.stringify(o)).digest("hex").slice(0, 16);

if (mode === "emit") {
  mkdirSync(OUT, { recursive: true });
  const expected = {
    tokens: tokenExpect(),
    components: MAP.components.map((c) => ({ id: c.id, name: c.name, figma: c.figma, props: c.props })),
  };
  const measured = await measureComponents();
  for (const c of expected.components) c.code = measured[c.id];
  expected.hash = hash({ tokens: expected.tokens, components: expected.components });
  writeFileSync(join(OUT, "expected.json"), JSON.stringify(expected, null, 2));
  const tpl = readFileSync(join(ROOT, "scripts/figma-parity.js"), "utf8");
  writeFileSync(join(OUT, "figma-run.js"), tpl.replace("__EXPECTED__", JSON.stringify(expected)));
  const errs = Object.entries(measured).filter(([, v]) => v.error);
  console.log(`기대값 생성 · 토큰 light ${Object.keys(expected.tokens.light).length} · dark ${Object.keys(expected.tokens.dark).length} · 컴포넌트 ${expected.components.length} · hash ${expected.hash}`);
  for (const [id, v] of errs) console.log(`  ✗ ${id}: ${v.error}`);
  console.log(`다음: ${join("prototype/_build/a-krds/parity", "figma-run.js")} 를 use_figma(fileKey ${MAP.figmaFileKey}) 로 실행 → 결과 JSON 을 figma-result.json 으로 저장 → npm run check:parity`);
  process.exit(errs.length ? 1 : 0);
}

/* ---------- 판정 ---------- */
const expPath = join(OUT, "expected.json"), resPath = join(OUT, "figma-result.json");
if (!existsSync(expPath) || !existsSync(resPath)) {
  console.log("✗ 대조 결과 없음 — npm run parity:emit → Figma 에서 figma-run.js 실행 → figma-result.json 저장 순서로 진행");
  process.exit(1);
}
const expected = JSON.parse(readFileSync(expPath, "utf8"));
const result = JSON.parse(readFileSync(resPath, "utf8"));
const fresh = { tokens: tokenExpect(), components: MAP.components.map((c) => c.id) };
let fail = 0;
const line = (ok, msg) => { console.log((ok ? "  ✓ " : "  ✗ ") + msg); if (!ok) fail++; };
console.log("🔗 코드 ↔ Figma 대조 (기준: 코드)");
line(result.hash === expected.hash, `기대값 해시 일치 (Figma 결과 ${result.hash} · 기대값 ${expected.hash})`);
line(JSON.stringify(fresh.tokens) === JSON.stringify(expected.tokens), "토큰 기대값이 현재 ds/tokens.json 과 같음 (다르면 parity:emit 다시)");
line(JSON.stringify(fresh.components) === JSON.stringify(expected.components.map((c) => c.id)), "컴포넌트 목록이 현재 대조 목록과 같음");
for (const d of result.tokenDiffs || []) line(false, `토큰 ${d.mode} · ${d.name}: 코드 ${d.code} ≠ Figma ${d.figma}`);
if (!(result.tokenDiffs || []).length) line(true, `토큰 값 ${result.tokenChecked} 개 일치`);
if ((result.tokenMissing || []).length) {
  const groups = {};
  for (const w of result.tokenMissing) { const g = w.split("/")[0]; (groups[g] = groups[g] || []).push(w); }
  console.log(`  · 참고: Figma 변수에 없는 코드 토큰 ${result.tokenMissing.length}개 (실패 아님 · font/* 는 Figma 텍스트 스타일로 대조) — ` +
    Object.entries(groups).map(([g, l]) => `${g} ${l.length}`).join(" · "));
}
for (const c of result.components || []) {
  if (!c.diffs.length) line(true, `${c.name} — ${c.checked.join(" · ")} 일치`);
  for (const d of c.diffs) line(false, `${c.name} · ${d}`);
}
console.log(fail ? `\n✗ 불일치 ${fail}건 — 코드가 기준이다. Figma 를 고치고 다시 대조한다 (docs/figma-code-parity.md)` : "\n✓ 코드와 Figma 일치");
process.exit(fail ? 1 : 0);
