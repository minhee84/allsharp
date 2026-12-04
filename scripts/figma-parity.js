// Figma 안에서 실행하는 코드 ↔ Figma 대조 스크립트 (use_figma).
// 직접 고치지 말고 npm run parity:emit 이 만든 prototype/_build/a-krds/parity/figma-run.js 를 실행한다.
// 비교 규칙: docs/figma-code-parity.md — 기준은 코드.
const EXP = __EXPECTED__;

const near = (a, b, t) => a != null && b != null && Math.abs(a - b) <= t;
const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
const colorHex = (c) => "#" + hex2(c.r) + hex2(c.g) + hex2(c.b) + hex2(c.a == null ? 1 : c.a);
const sameColor = (a, b) => {
  for (let i = 1; i < 9; i += 2) if (Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) > 1) return false;
  return true;
};

/* ---------- 토큰 ---------- */
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const colById = {}; for (const c of cols) colById[c.id] = c;
const vars = await figma.variables.getLocalVariablesAsync();
const order = ["semantic", "Dimension"];
const byName = {};
for (const v of vars) {
  const cn = colById[v.variableCollectionId] ? colById[v.variableCollectionId].name : "";
  if (cn === "primitive") continue;
  const rank = order.indexOf(cn) < 0 ? 9 : order.indexOf(cn);
  if (!byName[v.name] || rank < byName[v.name].rank) byName[v.name] = { v, rank };
}
async function resolve(v, modeName, depth) {
  if (depth > 10) return null;
  const col = colById[v.variableCollectionId];
  let m = col.modes.find((x) => x.name === modeName);
  if (!m && col.name === "theme") m = col.modes.find((x) => x.name.startsWith("A."));
  if (!m) m = col.modes[0];
  const val = v.valuesByMode[m.modeId];
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
    const t = await figma.variables.getVariableByIdAsync(val.id);
    return t ? resolve(t, modeName, depth + 1) : null;
  }
  return val;
}
const tokenDiffs = [], tokenMissing = [];
let tokenChecked = 0;
for (const [modeKey, modeName] of [["light", "Light"], ["dark", "Dark"]]) {
  for (const [name, t] of Object.entries(EXP.tokens[modeKey])) {
    const hit = byName[name];
    if (!hit) { if (modeKey === "light") tokenMissing.push(name); continue; }
    const val = await resolve(hit.v, modeName, 0);
    if (val == null) continue;
    tokenChecked++;
    if (t.type === "color") {
      if (typeof val !== "object" || !("r" in val)) { tokenDiffs.push({ mode: modeKey, name, code: t.value, figma: "색 아님" }); continue; }
      const fh = colorHex(val);
      if (!sameColor(fh, t.value)) tokenDiffs.push({ mode: modeKey, name, code: t.value, figma: fh });
    } else if (typeof val === "number") {
      if (!near(val, t.value, 0.01)) tokenDiffs.push({ mode: modeKey, name, code: t.value, figma: val });
    }
  }
}

/* ---------- 컴포넌트 ---------- */
function strokeSides(n) {
  const vis = (n.strokes || []).some((s) => s.visible !== false);
  if (!vis) return [0, 0, 0, 0];
  if ("strokeTopWeight" in n) return [n.strokeTopWeight, n.strokeRightWeight, n.strokeBottomWeight, n.strokeLeftWeight];
  return [n.strokeWeight, n.strokeWeight, n.strokeWeight, n.strokeWeight];
}
function textOf(n) {
  if (n.type === "TEXT") return n;
  return n.findOne ? n.findOne((x) => x.type === "TEXT" && x.visible) : null;
}
const components = [];
for (const c of EXP.components) {
  const diffs = [], checked = [];
  const code = c.code || {};
  let node = await figma.getNodeByIdAsync(c.figma.node);
  if (node && c.figma.child) node = node.findOne((x) => x.name === c.figma.child);
  if (!node) { components.push({ id: c.id, name: c.name, checked, diffs: ["Figma 노드 없음 " + c.figma.node + (c.figma.child ? " › " + c.figma.child : "")] }); continue; }
  if (code.error) { components.push({ id: c.id, name: c.name, checked, diffs: [code.error] }); continue; }
  const pad = [node.paddingTop || 0, node.paddingRight || 0, node.paddingBottom || 0, node.paddingLeft || 0];
  const st = strokeSides(node);
  const side = ["위", "오른쪽", "아래", "왼쪽"];
  for (const p of c.props) {
    const key = p.split(":")[0];
    if (key === "size" || key === "width") { checked.push("폭"); if (!near(node.width, code.w, 0.5)) diffs.push(`폭 코드 ${code.w} ≠ Figma ${node.width}`); }
    if (key === "size" || key === "height") { checked.push("높이"); if (!near(node.height, code.h, 0.5)) diffs.push(`높이 코드 ${code.h} ≠ Figma ${node.height}`); }
    if (key === "border") {
      checked.push("테두리");
      const seen = code.border.map((w, i) => (code.borderVisible && !code.borderVisible[i] ? 0 : w)); // 투명 테두리 = 보이는 테두리 0
      for (let i = 0; i < 4; i++) if (!near(st[i], seen[i], 0.01)) diffs.push(`테두리 ${side[i]} 코드 ${seen[i]}${seen[i] !== code.border[i] ? " (투명 " + code.border[i] + ")" : ""} ≠ Figma ${st[i]}`);
      if (st.some((x) => x > 0)) {
        if (node.strokesIncludedInLayout) diffs.push("strokesIncludedInLayout=true (규칙: false)");
        if (node.strokeAlign !== "INSIDE") diffs.push(`strokeAlign ${node.strokeAlign} (규칙: INSIDE)`);
      }
    }
    if (key === "inset") {
      checked.push("안쪽 여백");
      for (let i = 0; i < 4; i++) {
        const want = code.pad[i] + code.border[i];
        if (!near(pad[i], want, 0.5)) diffs.push(`여백 ${side[i]} 코드 ${code.pad[i]}+테두리 ${code.border[i]} = ${want} ≠ Figma ${pad[i]}`);
      }
    }
    if (key === "radius") { checked.push("둥글기"); const r = typeof node.topLeftRadius === "number" ? node.topLeftRadius : node.cornerRadius; if (!near(r, code.radius, 0.01)) diffs.push(`둥글기 코드 ${code.radius} ≠ Figma ${r}`); }
    if (key === "gap" && code.gap != null) { checked.push("간격"); if (!near(node.itemSpacing, code.gap, 0.5)) diffs.push(`자식 간격 코드 ${code.gap} ≠ Figma ${node.itemSpacing}`); }
    if (key === "weight") { // 글자 굵기: 코드 font-weight ↔ Figma 글꼴 스타일
      checked.push("글자 굵기");
      const t = textOf(node);
      const W = { Thin: 100, ExtraLight: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 };
      const fw = t && t.fontName && typeof t.fontName === "object" && "style" in t.fontName ? W[t.fontName.style.replace(/\s/g, "")] : null;
      if (fw == null) diffs.push("Figma 글자 굵기를 읽지 못함");
      else if (fw !== code.fontWeight) diffs.push(`글자 굵기 코드 ${code.fontWeight} ≠ Figma ${fw}`);
    }
    if (key === "dot") { // 일정 점: 크기와 칸 가운데에서의 거리 (코드 ::after ↔ Figma 'Event…' 원 · 삼각형 · 사각형)
      checked.push("일정 점");
      const e = node.findOne ? node.findOne((x) => ["ELLIPSE", "POLYGON", "RECTANGLE"].includes(x.type) && /^Event/.test(x.name)) : null;
      if (!code.dot) diffs.push("코드에 절대 위치 ::after 점 없음");
      else if (!e) diffs.push("Figma 'Event…' 모양(원 · 삼각형 · 사각형) 없음");
      else {
        const dx = e.x + e.width / 2 - node.width / 2, dy = e.y + e.height / 2 - node.height / 2;
        if (!near(e.width, code.dot.w, 0.01) || !near(e.height, code.dot.h, 0.01)) diffs.push(`점 크기 코드 ${code.dot.w}×${code.dot.h} ≠ Figma ${e.width}×${e.height}`);
        if (!near(dx, code.dot.dx, 0.5)) diffs.push(`점 가로 위치(가운데 기준) 코드 ${code.dot.dx} ≠ Figma ${dx}`);
        if (!near(dy, code.dot.dy, 0.5)) diffs.push(`점 세로 위치(가운데 기준) 코드 ${code.dot.dy} ≠ Figma ${dy}`);
      }
    }
    if (key === "ring") { // 선택 테두리: 코드 안쪽 box-shadow 퍼짐 ↔ Figma 안쪽 선 두께
      checked.push("선택 테두리");
      if (code.ring == null) diffs.push("코드에 안쪽 box-shadow 없음");
      else { if (!near(st[0], code.ring, 0.01)) diffs.push(`선택 테두리 코드 ${code.ring} ≠ Figma ${st[0]}`); if (st[0] > 0 && node.strokeAlign !== "INSIDE") diffs.push(`strokeAlign ${node.strokeAlign} (규칙: INSIDE)`); }
    }
    if (key === "focus") { // 포커스 표시: 코드 outline 두께 · 간격 ↔ Figma 그림자 2겹 (안쪽 퍼짐 = 간격 · 바깥 퍼짐 − 안쪽 퍼짐 = 두께)
      checked.push("포커스 표시");
      const sp = (node.effects || []).filter((e) => e.type === "DROP_SHADOW" && e.visible !== false).map((e) => e.spread || 0).sort((a, b) => a - b);
      if (!code.focus) diffs.push("코드에 포커스 outline 없음");
      else if (sp.length < 2) diffs.push("Figma 포커스 그림자 2겹 없음");
      else {
        if (!near(sp[0], code.focus.off, 0.01)) diffs.push(`포커스 간격 코드 ${code.focus.off} ≠ Figma ${sp[0]}`);
        if (!near(sp[sp.length - 1] - sp[0], code.focus.w, 0.01)) diffs.push(`포커스 두께 코드 ${code.focus.w} ≠ Figma ${sp[sp.length - 1] - sp[0]}`);
      }
    }
    if (key === "font") {
      checked.push("글자");
      const t = textOf(node);
      if (!t) { diffs.push("Figma 텍스트 없음"); continue; }
      const fsz = typeof t.fontSize === "number" ? t.fontSize : null;
      const lh = t.lineHeight && t.lineHeight.unit === "PIXELS" ? t.lineHeight.value : t.lineHeight && t.lineHeight.unit === "PERCENT" ? (fsz * t.lineHeight.value) / 100 : null;
      if (!near(fsz, code.fontSize, 0.01)) diffs.push(`글자 크기 코드 ${code.fontSize} ≠ Figma ${fsz}`);
      if (code.lineHeight != null && !near(lh, code.lineHeight, 0.5)) diffs.push(`줄 높이 코드 ${code.lineHeight} ≠ Figma ${lh}`);
    }
  }
  components.push({ id: c.id, name: c.name, checked, diffs });
}
return { hash: EXP.hash, tokenChecked, tokenDiffs, tokenMissing, components };
