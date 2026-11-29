// Figma 안에서 실행하는 코드 ↔ Figma 대조 스크립트 (use_figma).
// 직접 고치지 말고 npm run parity:emit 이 만든 prototype/_build/a-krds/parity/figma-run.js 를 실행한다.
// 비교 규칙: docs/figma-code-parity.md — 기준은 코드.
const EXP = {"tokens":{"light":{"bg/canvas":{"type":"color","value":"#f4f6f9ff"},"bg/surface":{"type":"color","value":"#ffffffff"},"bg/surface-subtle":{"type":"color","value":"#fafbfcff"},"bg/surface-sunken":{"type":"color","value":"#ebeef2ff"},"bg/hover":{"type":"color","value":"#f4f6f9ff"},"bg/inverse":{"type":"color","value":"#13181eff"},"text/primary":{"type":"color","value":"#13181eff"},"text/secondary":{"type":"color","value":"#4e5866ff"},"text/tertiary":{"type":"color","value":"#616b79ff"},"text/disabled":{"type":"color","value":"#9aa4b1ff"},"text/on-primary":{"type":"color","value":"#ffffffff"},"text/on-inverse":{"type":"color","value":"#ffffffff"},"border/default":{"type":"color","value":"#dde2e8ff"},"border/strong":{"type":"color","value":"#616b79ff"},"border/gnb-box":{"type":"color","value":"#dde2e8ff"},"border/tab":{"type":"color","value":"#9aa4b1ff"},"status/success":{"type":"color","value":"#047857ff"},"status/success-bg":{"type":"color","value":"#ecfdf5ff"},"status/warning":{"type":"color","value":"#c2410cff"},"status/warning-bg":{"type":"color","value":"#fff4ebff"},"status/danger":{"type":"color","value":"#d0103aff"},"status/danger-bg":{"type":"color","value":"#fff1f3ff"},"status/info":{"type":"color","value":"#0e7490ff"},"status/info-bg":{"type":"color","value":"#ecfeffff"},"chart/track":{"type":"color","value":"#ebeef2ff"},"chart/previous":{"type":"color","value":"#c6cdd6ff"},"icon/favorite":{"type":"color","value":"#fbbf24ff"},"logo/letter":{"type":"color","value":"#ce1b22ff"},"logo/swoosh":{"type":"color","value":"#28aae1ff"},"logo/hash":{"type":"color","value":"#005395ff"},"logo/on-dark":{"type":"color","value":"#ffffffff"},"swatch/trust-blue":{"type":"color","value":"#1d4ed8ff"},"swatch/calm-teal":{"type":"color","value":"#0f766eff"},"swatch/graphite-indigo":{"type":"color","value":"#4338caff"},"overlay/scrim":{"type":"color","value":"#1018283d"},"login/panel":{"type":"color","value":"#f1f5fbff"},"login/panel-line":{"type":"color","value":"#dce5f2ff"},"login/glow-strong":{"type":"color","value":"#60a5fa3d"},"login/glow-soft":{"type":"color","value":"#60a5fa0f"},"login/dot":{"type":"color","value":"#1d4ed88c"},"login/line":{"type":"color","value":"#60a5faff"},"login/comet-glow":{"type":"color","value":"#93c5fdff"},"space/1":{"type":"number","value":4},"space/2":{"type":"number","value":8},"space/3":{"type":"number","value":12},"space/4":{"type":"number","value":16},"space/5":{"type":"number","value":24},"space/8":{"type":"number","value":48},"radius/xs":{"type":"number","value":2},"radius/control":{"type":"number","value":4},"radius/card":{"type":"number","value":8},"radius/pill":{"type":"number","value":9999},"size/gnb":{"type":"number","value":56},"size/lnb":{"type":"number","value":240},"size/lnb-collapsed":{"type":"number","value":64},"size/mdi":{"type":"number","value":36},"size/row":{"type":"number","value":28},"size/control":{"type":"number","value":32},"size/control-lg":{"type":"number","value":36},"size/panel":{"type":"number","value":360},"size/icon":{"type":"number","value":20},"size/icon-sm":{"type":"number","value":16},"font/h1/size":{"type":"number","value":20},"font/h1/line":{"type":"number","value":28},"font/h1/weight":{"type":"number","value":700},"font/h2/size":{"type":"number","value":16},"font/h2/line":{"type":"number","value":24},"font/h2/weight":{"type":"number","value":600},"font/h3/size":{"type":"number","value":14},"font/h3/line":{"type":"number","value":20},"font/h3/weight":{"type":"number","value":700},"font/h3-l/size":{"type":"number","value":16},"font/h3-l/line":{"type":"number","value":24},"font/h3-l/weight":{"type":"number","value":700},"font/body/size":{"type":"number","value":14},"font/body/line":{"type":"number","value":20},"font/body/weight":{"type":"number","value":400},"font/body-strong/weight":{"type":"number","value":500},"font/body-s/size":{"type":"number","value":13},"font/body-s/line":{"type":"number","value":18},"font/body-s-strong/weight":{"type":"number","value":600},"font/caption/size":{"type":"number","value":12},"font/caption/line":{"type":"number","value":16},"font/caption-medium/weight":{"type":"number","value":500},"font/number-m/size":{"type":"number","value":19},"font/number-m/line":{"type":"number","value":22},"font/number-m/weight":{"type":"number","value":700},"font/login-hero/size":{"type":"number","value":44},"font/login-hero/line":{"type":"number","value":56},"font/login-lead/size":{"type":"number","value":17},"font/login-lead/line":{"type":"number","value":26},"spinner/track":{"type":"color","value":"#3b82f6ff"},"spinner/indicator":{"type":"color","value":"#172554ff"},"spinner/track-neutral":{"type":"color","value":"#838d9bff"},"spinner/indicator-neutral":{"type":"color","value":"#13181eff"},"action/primary":{"type":"color","value":"#1d4ed8ff"},"action/primary-hover":{"type":"color","value":"#1e40afff"},"action/primary-subtle":{"type":"color","value":"#eff6ffff"},"action/primary-border":{"type":"color","value":"#bfdbfeff"},"text/link":{"type":"color","value":"#1d4ed8ff"},"border/focus":{"type":"color","value":"#1d4ed8ff"},"bg/selected":{"type":"color","value":"#eff6ffff"},"state/modified-fg":{"type":"color","value":"#1d4ed8ff"},"state/modified-bg":{"type":"color","value":"#dbeafeff"},"chart/current":{"type":"color","value":"#1d4ed8ff"},"chart/progress":{"type":"color","value":"#60a5faff"},"nav/bg":{"type":"color","value":"#eff6ffff"},"nav/border":{"type":"color","value":"#dbeafeff"},"nav/text":{"type":"color","value":"#1e3a8aff"},"nav/icon":{"type":"color","value":"#1d4ed8ff"},"nav/icon-muted":{"type":"color","value":"#1d4ed8ff"},"nav/selected-bg":{"type":"color","value":"#ffffffff"},"nav/item-selected-bg":{"type":"color","value":"#dbeafeff"},"nav/selected-text":{"type":"color","value":"#1d4ed8ff"},"nav/hover-bg":{"type":"color","value":"#ffffffff"},"nav/indicator":{"type":"color","value":"#2563ebff"},"nav/ai-bg":{"type":"color","value":"#ffffffff"},"nav/ai-border":{"type":"color","value":"#616b79ff"},"nav/ai-text":{"type":"color","value":"#13181eff"},"nav/ai-mark-bg":{"type":"color","value":"#eff6ffff"},"nav/ai-icon":{"type":"color","value":"#1d4ed8ff"},"nav/ai-kbd-bg":{"type":"color","value":"#ebeef2ff"},"nav/ai-kbd-text":{"type":"color","value":"#4e5866ff"}},"dark":{"bg/canvas":{"type":"color","value":"#0d1116ff"},"bg/surface":{"type":"color","value":"#13181eff"},"bg/surface-subtle":{"type":"color","value":"#1b2129ff"},"bg/surface-sunken":{"type":"color","value":"#0a0d11ff"},"bg/hover":{"type":"color","value":"#1b2129ff"},"bg/inverse":{"type":"color","value":"#e8ecf1ff"},"text/primary":{"type":"color","value":"#e8ecf1ff"},"text/secondary":{"type":"color","value":"#a6b0bdff"},"text/tertiary":{"type":"color","value":"#8b95a2ff"},"text/disabled":{"type":"color","value":"#59626eff"},"text/on-primary":{"type":"color","value":"#ffffffff"},"text/on-inverse":{"type":"color","value":"#13181eff"},"border/default":{"type":"color","value":"#2a323dff"},"border/strong":{"type":"color","value":"#6a7480ff"},"border/gnb-box":{"type":"color","value":"#4e5866ff"},"border/tab":{"type":"color","value":"#6a7480ff"},"status/success":{"type":"color","value":"#34d399ff"},"status/success-bg":{"type":"color","value":"#0b2a20ff"},"status/warning":{"type":"color","value":"#fb923cff"},"status/warning-bg":{"type":"color","value":"#2e1b0eff"},"status/danger":{"type":"color","value":"#fb7185ff"},"status/danger-bg":{"type":"color","value":"#33141bff"},"status/info":{"type":"color","value":"#22d3eeff"},"status/info-bg":{"type":"color","value":"#0a2830ff"},"chart/track":{"type":"color","value":"#232a33ff"},"chart/previous":{"type":"color","value":"#3a4350ff"},"icon/favorite":{"type":"color","value":"#fbbf24ff"},"logo/letter":{"type":"color","value":"#ce1b22ff"},"logo/swoosh":{"type":"color","value":"#28aae1ff"},"logo/hash":{"type":"color","value":"#ffffffff"},"logo/on-dark":{"type":"color","value":"#ffffffff"},"swatch/trust-blue":{"type":"color","value":"#1d4ed8ff"},"swatch/calm-teal":{"type":"color","value":"#0f766eff"},"swatch/graphite-indigo":{"type":"color","value":"#4338caff"},"overlay/scrim":{"type":"color","value":"#1018283d"},"login/panel":{"type":"color","value":"#0e1724ff"},"login/panel-line":{"type":"color","value":"#1f2b3bff"},"login/glow-strong":{"type":"color","value":"#60a5fa3d"},"login/glow-soft":{"type":"color","value":"#60a5fa0f"},"login/dot":{"type":"color","value":"#93c5fd8c"},"login/line":{"type":"color","value":"#93c5fdff"},"login/comet-glow":{"type":"color","value":"#93c5fdff"},"space/1":{"type":"number","value":4},"space/2":{"type":"number","value":8},"space/3":{"type":"number","value":12},"space/4":{"type":"number","value":16},"space/5":{"type":"number","value":24},"space/8":{"type":"number","value":48},"radius/xs":{"type":"number","value":2},"radius/control":{"type":"number","value":4},"radius/card":{"type":"number","value":8},"radius/pill":{"type":"number","value":9999},"size/gnb":{"type":"number","value":56},"size/lnb":{"type":"number","value":240},"size/lnb-collapsed":{"type":"number","value":64},"size/mdi":{"type":"number","value":36},"size/row":{"type":"number","value":28},"size/control":{"type":"number","value":32},"size/control-lg":{"type":"number","value":36},"size/panel":{"type":"number","value":360},"size/icon":{"type":"number","value":20},"size/icon-sm":{"type":"number","value":16},"font/h1/size":{"type":"number","value":20},"font/h1/line":{"type":"number","value":28},"font/h1/weight":{"type":"number","value":700},"font/h2/size":{"type":"number","value":16},"font/h2/line":{"type":"number","value":24},"font/h2/weight":{"type":"number","value":600},"font/h3/size":{"type":"number","value":14},"font/h3/line":{"type":"number","value":20},"font/h3/weight":{"type":"number","value":700},"font/h3-l/size":{"type":"number","value":16},"font/h3-l/line":{"type":"number","value":24},"font/h3-l/weight":{"type":"number","value":700},"font/body/size":{"type":"number","value":14},"font/body/line":{"type":"number","value":20},"font/body/weight":{"type":"number","value":400},"font/body-strong/weight":{"type":"number","value":500},"font/body-s/size":{"type":"number","value":13},"font/body-s/line":{"type":"number","value":18},"font/body-s-strong/weight":{"type":"number","value":600},"font/caption/size":{"type":"number","value":12},"font/caption/line":{"type":"number","value":16},"font/caption-medium/weight":{"type":"number","value":500},"font/number-m/size":{"type":"number","value":19},"font/number-m/line":{"type":"number","value":22},"font/number-m/weight":{"type":"number","value":700},"font/login-hero/size":{"type":"number","value":44},"font/login-hero/line":{"type":"number","value":56},"font/login-lead/size":{"type":"number","value":17},"font/login-lead/line":{"type":"number","value":26},"spinner/track":{"type":"color","value":"#2563ebff"},"spinner/indicator":{"type":"color","value":"#bfdbfeff"},"spinner/track-neutral":{"type":"color","value":"#66707cff"},"spinner/indicator-neutral":{"type":"color","value":"#ffffffff"},"action/primary":{"type":"color","value":"#2563ebff"},"action/primary-hover":{"type":"color","value":"#1e40afff"},"action/primary-subtle":{"type":"color","value":"#172554ff"},"action/primary-border":{"type":"color","value":"#1e40afff"},"text/link":{"type":"color","value":"#60a5faff"},"border/focus":{"type":"color","value":"#60a5faff"},"bg/selected":{"type":"color","value":"#172554ff"},"state/modified-fg":{"type":"color","value":"#60a5faff"},"state/modified-bg":{"type":"color","value":"#1e3a8aff"},"chart/current":{"type":"color","value":"#60a5faff"},"chart/progress":{"type":"color","value":"#93c5fdff"},"nav/bg":{"type":"color","value":"#172554ff"},"nav/border":{"type":"color","value":"#1e3a8aff"},"nav/text":{"type":"color","value":"#dbeafeff"},"nav/icon":{"type":"color","value":"#93c5fdff"},"nav/icon-muted":{"type":"color","value":"#60a5faff"},"nav/selected-bg":{"type":"color","value":"#1e3a8aff"},"nav/item-selected-bg":{"type":"color","value":"#1e3a8aff"},"nav/selected-text":{"type":"color","value":"#eff6ffff"},"nav/hover-bg":{"type":"color","value":"#1e3a8aff"},"nav/indicator":{"type":"color","value":"#60a5faff"},"nav/ai-bg":{"type":"color","value":"#1e3a8aff"},"nav/ai-border":{"type":"color","value":"#1d4ed8ff"},"nav/ai-text":{"type":"color","value":"#dbeafeff"},"nav/ai-mark-bg":{"type":"color","value":"#1e40afff"},"nav/ai-icon":{"type":"color","value":"#93c5fdff"},"nav/ai-kbd-bg":{"type":"color","value":"#172554ff"},"nav/ai-kbd-text":{"type":"color","value":"#bfdbfeff"}}},"components":[{"id":"kbd","name":"Kbd (키보드 키 칩)","figma":{"node":"822:987"},"props":["height","inset","border","radius","font"],"code":{"w":37.13,"h":18,"pad":[0,8,0,8],"border":[1,1,1,1],"radius":2,"gap":null,"fontSize":12,"lineHeight":16}},{"id":"gnb-search","name":"Shell/GNB 검색창 · Default","figma":{"node":"966:1671"},"props":["size","inset","border","radius","gap","font:input"],"code":{"w":480,"h":36,"pad":[0,8,0,12],"border":[1,1,1,1],"radius":4,"gap":8,"fontSize":13,"lineHeight":18}},{"id":"gnb-shell-search","name":"Shell/GNB › Search (모든 화면의 GNB 검색창)","figma":{"node":"6:61","child":"Search"},"props":["size","inset","border","radius","gap","font:input"],"code":{"w":480,"h":36,"pad":[0,8,0,12],"border":[1,1,1,1],"radius":4,"gap":8,"fontSize":13,"lineHeight":18}},{"id":"search-pop","name":"Shell/메뉴 검색 팝업 · 결과 (바깥 틀)","figma":{"node":"965:1624"},"props":["width","inset","border","radius"],"code":{"w":560,"h":155,"pad":[0,0,0,0],"border":[1,1,1,1],"radius":8,"gap":0,"fontSize":14,"lineHeight":20}},{"id":"search-meta","name":"메뉴 검색 팝업 · 결과 수 줄","figma":{"node":"965:1624","child":"결과 수 (#paletteMeta · aria-live=polite)"},"props":["inset","font"],"code":{"w":558,"h":24,"pad":[8,16,0,16],"border":[0,0,0,0],"radius":0,"gap":null,"fontSize":12,"lineHeight":16}},{"id":"search-head","name":"메뉴 검색 팝업 · 최근 검색어 머리글","figma":{"node":"965:1648","child":"최근 검색어 머리글 (#gnbSearchHead)"},"props":["inset","font:span"],"code":{"w":557.99,"h":32,"pad":[8,16,0,16],"border":[0,0,0,0],"radius":0,"gap":407.37,"fontSize":12,"lineHeight":16}},{"id":"search-list","name":"메뉴 검색 팝업 · 목록 (listbox)","figma":{"node":"965:1624","child":"listbox (role=listbox)"},"props":["inset"],"code":{"w":558,"h":96,"pad":[8,8,8,8],"border":[0,0,0,0],"radius":0,"gap":0,"fontSize":14,"lineHeight":20}},{"id":"search-option","name":"메뉴 검색 팝업 · 항목 (option)","figma":{"node":"965:1624","child":"option (aria-selected=true)"},"props":["height","inset","radius","gap","font:span"],"code":{"w":542,"h":40,"pad":[0,12,0,12],"border":[0,0,0,0],"radius":4,"gap":12,"fontSize":14,"lineHeight":20}},{"id":"search-hint","name":"메뉴 검색 팝업 · 키보드 안내","figma":{"node":"965:1624","child":"키보드 안내"},"props":["inset","font"],"code":{"w":558,"h":33,"pad":[8,16,8,16],"border":[1,0,0,0],"radius":0,"gap":null,"fontSize":12,"lineHeight":16}},{"id":"font-opt-100","name":"Shell/화면 설정 패널 › 글자 크기 · 보통 (100%)","figma":{"node":"107:147","child":"Size/보통"},"props":["height","inset","border","radius","gap","font:b"],"code":{"w":98,"h":70,"pad":[8,0,8,0],"border":[1,1,1,1],"radius":4,"gap":0,"fontSize":14,"lineHeight":20}},{"id":"font-opt-110","name":"Shell/화면 설정 패널 › 글자 크기 · 크게 (110%)","figma":{"node":"107:147","child":"Size/크게"},"props":["height","inset","border","radius","gap","font:b"],"code":{"w":98,"h":74,"pad":[8,0,8,0],"border":[1,1,1,1],"radius":4,"gap":0,"fontSize":16,"lineHeight":24}},{"id":"font-opt-125","name":"Shell/화면 설정 패널 › 글자 크기 · 가장 크게 (125%)","figma":{"node":"107:147","child":"Size/가장 크게"},"props":["height","inset","border","radius","gap","font:b"],"code":{"w":98,"h":76,"pad":[8,0,8,0],"border":[1,1,1,1],"radius":4,"gap":0,"fontSize":18,"lineHeight":26}}],"hash":"fe2f09070d9afd20"};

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
      for (let i = 0; i < 4; i++) if (!near(st[i], code.border[i], 0.01)) diffs.push(`테두리 ${side[i]} 코드 ${code.border[i]} ≠ Figma ${st[i]}`);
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
