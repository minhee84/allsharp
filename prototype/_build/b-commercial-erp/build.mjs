// 2안 (상용 ERP) 프로토타입 에셋 빌드
// 입력: ./svg/*.svg (Figma 2안 `2안 · 01 홈 · A. Trust Blue` 4312:3828 에서 내려받은 원본), ./tokens.mjs
// 출력: prototype/b-commercial-erp/assets/{svg.css,tokens.css,fonts.css,vendor/} · ds/tokens.json
// 실행: node prototype/_build/b-commercial-erp/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokens } from './tokens.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const out = path.join(root, 'prototype/b-commercial-erp');
const assets = path.join(out, 'assets');
fs.mkdirSync(path.join(assets, 'vendor'), { recursive: true });
fs.mkdirSync(path.join(out, 'ds'), { recursive: true });

// ---------- 1. SVG → CSS 코드 (data URI) ----------
// 단색 아이콘 = mask-image + currentColor, 여러 색(프로스트 아이콘 · 도넛 · 차트) = background-image
const MONO = new Set([
  'sparkles', 'search', 'bell', 'circle-help', 'chevron-down', 'star', 'book-open', 'headphones', 'power', 'clock',
  'logout-sm', 'att-in', 'att-out', 'att-moon', 'att-away', 'att-back', 'att-reset',
  'alert', 'settings', 'bc-house', 'bc-chevron', 'collapse',
  // MDI 전체화면 버튼 (1안과 같음 · 2026-12-02) — lucide-static 0.460.0 (ISC) · _build/icons 에서 복사
  'maximize', 'minimize',
  // 메뉴 검색 (1안과 통일) — lucide-static 0.460.0 (ISC) · _build/icons 에서 복사
  'file-text', 'history', 'user', 'circle-x',
  // 화면 설정 (1안 방식 · Figma 2안 C2 / 화면 설정 패널 4416:1039) — lucide-static 0.460.0 (ISC)
  'sliders-horizontal', 'x',
  // 사업장 선택 목록 (Figma 2안 C2 / 사업장 선택 · 항목 4465:1264 Selected) — lucide-static 0.460.0 (ISC)
  'check',
  // 02 인사현황 (Figma 2안 4006:329) — lucide-static 0.460.0 (ISC) · _build/icons 에서 복사 · star-fill = star 채움
  'calendar', 'rotate-ccw', 'info', 'lock', 'download', 'chevron-right', 'chevron-left', 'users', 'briefcase', 'network', 'copy', 'arrow-up-down', 'minus', 'star-fill',
  // 메뉴 드로어 새 창 토글 (1안 B안 확정 2026-12-02) — lucide-static 0.460.0 (ISC) · _build/icons 에서 복사
  'external-link',
  // 03 근무기준설정 (1안 구성 · 2026-12-02) — lucide-static 0.460.0 (ISC) · _build/icons 에서 복사
  'trash-2', 'ellipsis-vertical', 'plus', 'save', 'circle-check', 'circle-dashed', 'panel-left-close', 'panel-left-open', 'filter-x',
]);

function clean(svg) {
  return svg
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/var\(--[^,()]+,\s*([^()]+?)\)/g, '$1') // var(--x, #fff) → #fff (이미지 안에서는 CSS 변수가 풀리지 않는다)
    .replace(/\sstyle="display:\s*block;?"/g, '')
    .replace(/\sid="[^"]*"/g, (m) => (/url\(#/.test(svg) ? m : '')) // 참조가 없으면 id 제거
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
function encode(svg) {
  return svg
    .replace(/"/g, "'")
    .replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')
    .replace(/\{/g, '%7B').replace(/\}/g, '%7D')
    // 괄호도 인코딩 — SVG 안의 url(#filter) 가 CSS url() 안에서 다시 url( 로 읽히지 않게 (로컬 파일 참조로 오인됨)
    .replace(/\(/g, '%28').replace(/\)/g, '%29');
}

// 프로스트 유리 분리: Figma SVG 의 유리 흐림은 <foreignObject> 안 div 의 backdrop-filter 라서
// CSS 배경 이미지로 쓰면 동작하지 않는다 (유리 뒤 도형이 날카롭게 비침).
// → foreignObject 위치에서 SVG 를 뒷층 · 앞층 두 장으로 자르고, 그 사이에 CSS 유리층
//   (backdrop-filter + clip-path: path() — 모양은 SVG 의 bgblur clipPath 그대로)을 둔다.
//   마크업: <span class="art a-{n}-back"> <span class="glass g-{n}"> <span class="art a-{n}-front"> (같은 박스)
function shapeToPath(tag) {
  const num = (k) => parseFloat((tag.match(new RegExp(`\\s${k}="([-\\d.]+)"`)) || [])[1] || 0);
  if (tag.startsWith('<path')) return tag.match(/\sd="([^"]+)"/)[1];
  if (tag.startsWith('<circle') || tag.startsWith('<ellipse')) {
    const cx = num('cx'), cy = num('cy'), rx = num('r') || num('rx'), ry = num('r') || num('ry');
    return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
  }
  if (tag.startsWith('<rect')) {
    const x = num('x'), y = num('y'), w = num('width'), h = num('height'), r = Math.min(num('rx'), w / 2, h / 2);
    return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
      `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  }
  throw new Error('알 수 없는 유리 모양: ' + tag.slice(0, 40));
}
function splitGlass(svg) {
  const fo = svg.match(/<foreignObject[\s\S]*?<\/foreignObject>/);
  if (!fo) return null;
  const blur = parseFloat(fo[0].match(/blur\(([\d.]+)px\)/)[1]);
  const clipId = fo[0].match(/clip-path:url\(#([^)]+)\)/)[1];
  const shape = svg.match(new RegExp(`<clipPath id="${clipId}"[^>]*>\\s*(<(?:rect|circle|ellipse|path)[^>]*>)`))[1];
  const pre = svg.slice(0, fo.index), post = svg.slice(fo.index + fo[0].length);
  const stack = []; // foreignObject 앞에서 아직 열려 있는 태그
  for (const m of pre.matchAll(/<(\/?)([a-zA-Z]+)\b[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) stack.pop(); else stack.push({ name: m[2], open: m[0] });
  }
  const defs = (svg.match(/<defs>[\s\S]*<\/defs>/) || [''])[0];
  const inner = stack.slice(1); // 0 = <svg>
  const back = pre + inner.slice().reverse().map((t) => `</${t.name}>`).join('') + defs + '</svg>';
  const front = stack[0].open + inner.map((t) => t.open).join('') + post;
  const W = +svg.match(/<svg[^>]*\swidth="([\d.]+)"/)[1], H = +svg.match(/<svg[^>]*\sheight="([\d.]+)"/)[1];
  // 원 · 사각 유리판(채움 + 그라데이션 테두리 + 그림자 필터)은 CSS 로 옮긴다 — SVG 필터는 배경 이미지에서
  // 저해상도로 래스터화돼 흰 테두리가 깨진다. 옮긴 그룹은 앞층 SVG 에서 뺀다.
  const plate = glassPlate(post, defs, shape, W, H);
  const pad = shadowPad(svg);
  return {
    back: padSvg(back, W, H, pad), front: padSvg(plate ? front.replace(plate.group, '') : front, W, H, pad), pad,
    blur, shapeCss: shapeCss(shape, W, H), plateCss: plate && plate.css,
  };
}

// Figma 내보내기 SVG 는 그림자 흐림이 캔버스 경계에서 잘려 옅은 사각 모서리가 생긴다 (작은 메뉴 아이콘에서 "네모 판"처럼 보임).
// → 캔버스(viewBox)를 그림자 크기만큼 넓히고, CSS 에서 같은 px 만큼 음수 margin 으로 박스를 펼친다 (박스 = SVG 원래 크기 1:1).
function shadowPad(svg) {
  let p = 0;
  for (const f of svg.matchAll(/<filter[\s\S]*?<\/filter>/g)) {
    const std = Math.max(0, ...[...f[0].matchAll(/stdDeviation="([\d.]+)"/g)].map((m) => +m[1]));
    const off = Math.max(0, ...[...f[0].matchAll(/d[xy]="(-?[\d.]+)"/g)].map((m) => Math.abs(+m[1])));
    p = Math.max(p, std * 3 + off);
  }
  return Math.ceil(p);
}
function padSvg(s, W, H, p) {
  if (!p) return s;
  return s.replace(/^(\s*<svg\b[^>]*?)\swidth="[\d.]+"(\s+)height="[\d.]+"(\s+)viewBox="[^"]*"/,
    (m, a, s1, s2) => `${a} width="${W + 2 * p}"${s1}height="${H + 2 * p}"${s2}viewBox="${-p} ${-p} ${W + 2 * p} ${H + 2 * p}"`);
}

// ── 유리판 → CSS ──
const attr = (tag, k) => (tag.match(new RegExp(`\\s${k}="([^"]*)"`)) || [])[1];
const r4 = (v) => +v.toFixed(4);
function cssGradient(defs, id, bx, by, bw, bh) {
  const g = defs.match(new RegExp(`<linearGradient id="${id}"[^>]*>[\\s\\S]*?</linearGradient>`));
  if (!g) return null;
  const head = g[0].match(/<linearGradient[^>]*>/)[0];
  const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => +attr(head, k));
  const th = Math.atan2(x2 - x1, -(y2 - y1)), ux = Math.sin(th), uy = -Math.cos(th);
  const L = Math.abs(bw * ux) + Math.abs(bh * uy), cx = bx + bw / 2, cy = by + bh / 2;
  const at = (px, py) => r4((((px - cx) * ux + (py - cy) * uy) + L / 2) / L * 100);
  const stops = [...g[0].matchAll(/<stop[^>]*>/g)].map((m) => {
    const o = +(attr(m[0], 'offset') || 0), col = attr(m[0], 'stop-color') || '#000', op = attr(m[0], 'stop-opacity');
    const hex = col.replace('#', ''), rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const c = col === 'white' ? [255, 255, 255] : rgb;
    return `rgba(${c.join(',')},${op === undefined ? 1 : +op}) ${at(x1 + o * (x2 - x1), y1 + o * (y2 - y1))}%`;
  });
  return `linear-gradient(${r4(th * 180 / Math.PI)}deg, ${stops.join(', ')})`;
}
function cssShadows(defs, id) {
  const f = defs.match(new RegExp(`<filter id="${id}"[\\s\\S]*?</filter>`));
  if (!f) return [];
  const out = []; let cur = {};
  for (const m of f[0].matchAll(/<fe(\w+)[^>]*>/g)) {
    const t = m[1], tag = m[0];
    if (t === 'Offset') { cur.dx = +(attr(tag, 'dx') || 0); cur.dy = +(attr(tag, 'dy') || 0); }
    else if (t === 'GaussianBlur' && 'dx' in cur) cur.blur = +attr(tag, 'stdDeviation') * 2;
    else if (t === 'Composite' && attr(tag, 'k2') === '-1') cur.inset = true;
    else if (t === 'ColorMatrix' && 'dx' in cur && attr(tag, 'type') === 'matrix' && !/127 0$/.test(attr(tag, 'values'))) {
      const v = attr(tag, 'values').trim().split(/\s+/).map(Number);
      cur.color = `rgba(${[v[4], v[9], v[14]].map((x) => Math.round(x * 255)).join(',')},${r4(v[18])})`;
    } else if (t === 'Blend' && cur.color) {
      out.push(`${cur.inset ? 'inset ' : ''}${cur.dx}px ${cur.dy}px ${cur.blur || 0}px ${cur.color}`); cur = {};
    }
  }
  return out;
}
function glassPlate(post, defs, shape, W, H) {
  if (!/^<(circle|rect)/.test(shape)) return null;
  const grp = post.match(/^\s*<g\b[^>]*data-figma-bg-blur-radius[^>]*>\s*(<(?:circle|rect)[^>]*\/>)\s*(<(?:circle|rect)[^>]*\/>)\s*<\/g>/);
  if (!grp) return null;
  const n = (t, k) => +(attr(t, k) || 0);
  const isC = shape.startsWith('<circle');
  const bx = isC ? n(shape, 'cx') - n(shape, 'r') : n(shape, 'x'), by = isC ? n(shape, 'cy') - n(shape, 'r') : n(shape, 'y');
  const bw = isC ? n(shape, 'r') * 2 : n(shape, 'width'), bh = isC ? n(shape, 'r') * 2 : n(shape, 'height');
  const fillId = (attr(grp[1], 'fill') || '').match(/#([^)]+)/), strokeId = (attr(grp[2], 'stroke') || '').match(/#([^)]+)/);
  const fill = fillId && cssGradient(defs, fillId[1], bx, by, bw, bh);
  const stroke = strokeId && cssGradient(defs, strokeId[1], bx, by, bw, bh);
  if (!fill || !stroke) return null;
  const sw = n(grp[2], 'stroke-width') || 1;
  const shadows = cssShadows(defs, (attr(grp[0], 'filter') || '').match(/#([^)]+)/)?.[1]);
  const pct = (v, t) => r4(v / t * 100) + '%';
  return {
    group: grp[0].trim(),
    // ::before = 흐림 + 채움 + 그림자, ::after = 그라데이션 테두리 링 (테두리 폭은 SVG 박스 대비 % 가 아니라 px — 박스는 원래 크기로 쓴다)
    css: { before: `background: ${fill}; box-shadow: ${shadows.join(', ') || 'none'};`,
      after: `${['left', 'top', 'width', 'height'].map((k, i) => `${k}: ${pct([bx, by, bw, bh][i], i % 2 ? H : W)}`).join('; ')}; ` +
        `border-radius: ${isC ? '50%' : `${pct(n(shape, 'rx'), bw)} / ${pct(n(shape, 'rx'), bh)}`}; border: ${sw}px solid transparent; ` +
        `background: ${stroke} border-box; -webkit-mask: linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0); ` +
        `-webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) padding-box exclude, linear-gradient(#000 0 0);` },
  };
}

// 유리 모양 → CSS. 원 · 사각형은 박스 + border-radius (경계 안티앨리어싱이 매끈하다),
// 자유 도형(path)만 SVG 마스크. 좌표는 SVG 크기 대비 % 라서 박스 크기가 바뀌어도 맞는다.
function shapeCss(tag, W, H) {
  const num = (k) => parseFloat((tag.match(new RegExp(`\\s${k}="([-\\d.]+)"`)) || [])[1] || 0);
  const pct = (v, t) => +(v / t * 100).toFixed(4) + '%';
  const box = (x, y, w, h) => `left: ${pct(x, W)}; top: ${pct(y, H)}; width: ${pct(w, W)}; height: ${pct(h, H)};`;
  if (tag.startsWith('<circle') || tag.startsWith('<ellipse')) {
    const cx = num('cx'), cy = num('cy'), rx = num('r') || num('rx'), ry = num('r') || num('ry');
    return box(cx - rx, cy - ry, rx * 2, ry * 2) + ' border-radius: 50%;';
  }
  if (tag.startsWith('<rect')) {
    const w = num('width'), h = num('height'), r = Math.min(num('rx'), w / 2, h / 2);
    return box(num('x'), num('y'), w, h) + ` border-radius: ${pct(r, w)} / ${pct(r, h)};`;
  }
  const u = uriOf(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${shapeToPath(tag)}"/></svg>`);
  return `inset: 0; -webkit-mask: ${u} 0 0 / 100% 100% no-repeat; mask: ${u} 0 0 / 100% 100% no-repeat;`;
}
// SVG 고유 크기(width/height)를 키워서 넣는다 (viewBox 는 그대로 → 화면 크기는 CSS 박스가 정한다).
// 크롬은 배경 이미지 SVG 의 필터(그림자 · 하이라이트)를 고유 크기 해상도로 그리므로,
// 28px 메뉴 아이콘처럼 작은 SVG 는 그대로 두면 뿌옇게 번진다.
const SVG_SCALE = +(process.env.SVG_SCALE || 4);
function upscale(s) {
  return s.replace(/^(\s*<svg\b[^>]*?\s)width="([\d.]+)"(\s+)height="([\d.]+)"/, (m, a, w, sp, h) => `${a}width="${+w * SVG_SCALE}"${sp}height="${+h * SVG_SCALE}"`);
}
function uriOf(s) { return `url("data:image/svg+xml,${encode(clean(upscale(s)))}")`; }

const svgDir = path.join(here, 'svg');
const files = fs.readdirSync(svgDir).filter((f) => f.endsWith('.svg')).sort();
let css = '/* 자동 생성 — prototype/_build/b-commercial-erp/build.mjs · 손으로 고치지 않는다\n' +
  ' * 원본: Figma 2안 홈 (4312:3828) 에셋. 단색 = mask + currentColor, 여러 색 = background-image\n' +
  ' * 프로스트 아이콘 = 뒷층(a-*-back) + CSS 유리층(g-*) + 앞층(a-*-front) — build.mjs splitGlass 참고 */\n' +
  '.icon { display: inline-block; flex: none; width: 1em; height: 1em; background-color: currentColor;\n' +
  '  -webkit-mask: var(--i) center / contain no-repeat; mask: var(--i) center / contain no-repeat; }\n' +
  '.art { display: block; background: var(--a) center / 100% 100% no-repeat; }\n' +
  '.glass { display: block; position: absolute; }\n' +
  '.glass::before { content: ""; position: absolute; -webkit-backdrop-filter: blur(var(--blur)); backdrop-filter: blur(var(--blur)); }\n';
const glassNames = [], plates = [];
// 유리판 색(그라데이션 · 그림자 · 마스크)은 tokens.css 의 --app-glass-* 로 뺀다 (tokens.css 밖 색 리터럴 금지).
// 선언 값에 색 리터럴이 있으면 변수로 바꾸고, 같은 값은 변수 하나를 같이 쓴다.
const COLOR_LIT = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const glassVars = new Map(); // 값 → 변수 이름
function tokenizeColors(decls, hint) {
  return decls.replace(/([\w-]+):\s*([^;]+);/g, (m, prop, val) => {
    if (!COLOR_LIT.test(val)) return m;
    if (!glassVars.has(val)) glassVars.set(val, `--app-glass-${hint}-${prop.replace(/^-webkit-/, 'webkit-')}`);
    return `${prop}: var(${glassVars.get(val)});`;
  });
}
for (const f of files) {
  const name = f.replace(/\.svg$/, '');
  const src = fs.readFileSync(path.join(svgDir, f), 'utf8');
  const g = MONO.has(name) ? null : splitGlass(src);
  if (g) {
    glassNames.push(name);
    const m = g.pad ? ` margin: calc(-${g.pad}px * var(--art-scale, 1));` : '';
    css += `.a-${name}-back { --a: ${uriOf(g.back)};${m} }\n.a-${name}-front { --a: ${uriOf(g.front)};${m} }\n` +
      `.g-${name} { --blur: ${g.blur}px; }\n.g-${name}::before { ${g.shapeCss}${g.plateCss ? ' ' + tokenizeColors(g.plateCss.before, name) : ''} }\n` +
      (g.plateCss ? `.g-${name}::after { content: ""; position: absolute; box-sizing: border-box; ${tokenizeColors(g.plateCss.after, name + '-ring')} }\n` : '');
    if (g.plateCss) plates.push(name);
  } else {
    css += MONO.has(name) ? `.i-${name} { --i: ${uriOf(src)}; }\n` : `.a-${name} { --a: ${uriOf(src)}; }\n`;
    // 다크 모드 로고 — 1안 다크(prototype/a-krds svg.css [data-mode="dark"] .bi)와 같게 글자 · # 은 흰색, 스우시 색은 그대로
    if (name === 'logo') css += `[data-mode="dark"] .a-logo { --a: ${uriOf(src.replace(/#CE1B22|#005395/gi, '#FFFFFF'))}; }\n`;
    // 다크 모드 도넛 — 바탕 판 · 가운데 메달 · 하이라이트 링의 밝은 면을 다크 카드 단계로 바꾼다 (값 = tokens.mjs mode/dark 의 surface · border 와 같음)
    const DARK_ART = {
      'dn-base': [[/stop-color="white"/g, 'stop-color="#1B2129"'], [/#E9F0FD/gi, '#13181E'], [/stroke="white"/g, 'stroke="#2A323D"']],
      'dn-medal': [[/stop-color="white"/g, 'stop-color="#1B2129"'], [/#EEF3FD/gi, '#172038'], [/stroke="white"/g, 'stroke="#2A323D"']],
      'dn-rim': [[/stop-opacity="0.55"/g, 'stop-opacity="0.1"']],
    };
    if (DARK_ART[name]) css += `[data-mode="dark"] .a-${name} { --a: ${uriOf(DARK_ART[name].reduce((s, [re, to]) => s.replace(re, to), src))}; }\n`;
  }
}
console.log('glass split:', glassNames.join(' '));
console.log('glass plate → CSS:', plates.join(' '));
fs.writeFileSync(path.join(assets, 'svg.css'), css);

// ---------- 2. 토큰 → ds/tokens.json + assets/tokens.css ----------
const sets = {};
const toCss = (obj, prefix, lines) => {
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object' && 'value' in v) lines.push(`  --allsharp-${[...prefix, k].join('-')}: ${v.value};`);
    else toCss(v, [...prefix, k], lines);
  }
};
let tcss = '/* 자동 생성 — ds/tokens.json 과 같은 값. 원본: prototype/_build/b-commercial-erp/tokens.mjs */\n';
for (const [set, body] of Object.entries(tokens)) {
  sets[set] = body;
  const lines = [];
  toCss(body, [], lines);
  // base → :root · theme/x → [data-dhx-theme] · mode/dark → [data-mode="dark"] · theme/x/dark → 둘 다
  const parts = set.split('/');
  const sel = set === 'base' ? ':root'
    : parts[0] === 'theme' ? `[data-dhx-theme="${parts[1]}"]${parts[2] === 'dark' ? '[data-mode="dark"]' : ''}`
      : '[data-mode="dark"]';  tcss += `${sel} {\n${lines.join('\n')}\n}\n`;
}
fs.writeFileSync(path.join(out, 'ds/tokens.json'), JSON.stringify(sets, null, 2));
if (glassVars.size) {
  tcss += '/* 유리판 색 — build.mjs 가 Figma 2안 아이콘 SVG(유리판 그라데이션 · 그림자)에서 뽑는다. 디자인시스템 토큰(--allsharp-*)이 아니라 아이콘 전용 값 */\n:root {\n' +
    [...glassVars].map(([v, n]) => `  ${n}: ${v};`).join('\n') + '\n}\n';
}
fs.writeFileSync(path.join(assets, 'tokens.css'), tcss);

// ---------- 3. 글꼴 (1안 프로토타입의 Pretendard GOV subset 복사) ----------
const fontSrc = path.join(root, 'prototype/a-krds/assets/vendor');
for (const f of ['PretendardGOV-Regular.subset.woff2', 'PretendardGOV-Medium.subset.woff2', 'PretendardGOV-SemiBold.subset.woff2',
  'PretendardGOV-Bold.subset.woff2', 'PretendardGOVVariable.woff2', 'Pretendard-LICENSE.txt']) {
  fs.copyFileSync(path.join(fontSrc, f), path.join(assets, 'vendor', f));
}
fs.copyFileSync(path.join(root, 'prototype/a-krds/assets/fonts.css'), path.join(assets, 'fonts.css'));

console.log(`svg ${files.length} (mono ${[...MONO].length}) · token sets ${Object.keys(sets).join(', ')} · fonts copied`);
