// 3안 프로토타입 토큰 빌드 — ds/tokens.json(원본) → assets/tokens.css
// 홈(Figma 2125:4484)에서 쓰는 보조색(accent/*)·차트 격자(chart/grid)를 원본에 보충한 뒤 CSS 를 다시 만든다.
// 생성 규칙은 prototype/_build/a-krds/build.mjs 의 토큰 단계와 같다.
// 실행: node prototype/_build/c-global-erp/build-tokens.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const jsonUrl = new URL('../../c-global-erp/ds/tokens.json', import.meta.url);
const cssUrl = new URL('../../c-global-erp/assets/tokens.css', import.meta.url);
const tokens = JSON.parse(readFileSync(jsonUrl, 'utf8'));

const c = (value, description) => (description ? { value, type: 'color', description } : { value, type: 'color' });
// Figma 변수 이름 그대로: accent/lavender · accent/mint · accent/honey-chart · accent/honey-subtle · accent/coral-chart
const ADD = {
  base: {
    accent: {
      lavender: c('#8c8feb', 'Figma accent/lavender · 지출진행 대기 · 운영비 · 지출품의'),
      mint: c('#05b353', 'Figma accent/mint · 잔여 연차 · 사업비 · 원인행위'),
      'honey-chart': c('#f4be5e', 'Figma accent/honey-chart · 교육 달성률 · 여비 · 지급명령'),
      'honey-subtle': c('#fef7ec', 'Figma accent/honey-subtle · 목표 칩 바탕'),
      'coral-chart': c('#fb6572', 'Figma accent/coral-chart · 현금 지출 선'),
    },
    chart: { grid: c('#eef1f5', 'Figma 차트 눈금선 (#eef1f5)') },
    border: {
      medium: c('#838d9b', 'Figma border/medium (gray/450) · 3안 MDI 탭 Default 윤곽 (탭 면 대비 3.24:1)'),
      hover: c('#8b95a2', 'Figma border/hover · 아이콘 버튼 호버 테두리 (MDI 탭 즐겨찾기 · 닫기 · 2026-12-03 · 1안과 같은 값) · 흰 면 대비 3.04:1 = 3:1 을 충족하는 가장 연한 회색'),
    },
  },
  'mode/dark': {
    accent: {
      lavender: c('#a5a8f0'), mint: c('#34d399'), 'honey-chart': c('#f4be5e'),
      'honey-subtle': c('#3a2e17'), 'coral-chart': c('#fb7185'),
    },
    chart: { grid: c('#262d36') },
    border: {
      medium: c('#6a7480', 'Figma border/medium Dark (gray/d-border-strong)'),
      hover: c('#616b79', 'Figma border/hover Dark · bg-surface(#13181e) 대비 3.30:1'),
    },
  },
};
for (const [set, groups] of Object.entries(ADD)) {
  for (const [group, items] of Object.entries(groups)) {
    tokens[set][group] = { ...(tokens[set][group] || {}), ...items };
  }
}
writeFileSync(jsonUrl, JSON.stringify(tokens, null, 2) + '\n');

const cssName = (path) => `--allsharp-${path.join('-')}`;
const resolveValue = (v) =>
  typeof v === 'string' ? v.replace(/\{([^}]+)\}/g, (_, ref) => `var(${cssName(ref.split('.'))})`) : String(v);
function flatten(node, path = [], out = []) {
  if (!node || typeof node !== 'object') return out;
  if ('value' in node) { out.push([cssName(path), resolveValue(node.value)]); return out; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) flatten(v, [...path, k], out);
  return out;
}
const SELECTOR = {
  base: ':root',
  'mode/dark': '[data-mode="dark"]',
  'theme/trust-blue': '[data-dhx-theme="trust-blue"]',
  'theme/trust-blue/dark': '[data-dhx-theme="trust-blue"][data-mode="dark"]',
};
let css = '/* 자동 생성 — 직접 고치지 말 것. 원본: ds/tokens.json · 빌드: prototype/_build/c-global-erp/build-tokens.mjs */\n';
for (const set of tokens.$metadata.tokenSetOrder) {
  const rows = flatten(tokens[set]);
  css += `\n/* ${set} (${rows.length}) */\n${SELECTOR[set]} {\n`;
  for (const [n, v] of rows) css += `  ${n}: ${v};\n`;
  if (set === 'base') css += '  color-scheme: light;\n';
  if (set === 'mode/dark') css += '  color-scheme: dark;\n';
  css += '}\n';
}
writeFileSync(cssUrl, css);
console.log('tokens.css ✓', tokens.$metadata.tokenSetOrder.map((s) => `${s} ${flatten(tokens[s]).length}`).join(' · '));
