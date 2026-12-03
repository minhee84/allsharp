// 3안 아이콘(.i-*) = Figma 3안 `02 Components › Icons` 와 같은 Phosphor Icons v2.1.1 (MIT)
//   phosphor/bold/*.svg · phosphor/fill/star.svg → assets/svg.css 의 .i-* 규칙 (CSS mask · currentColor)
//   클래스 이름은 1안과 같은 lucide 이름을 그대로 쓴다 (HTML 을 고치지 않아도 되게).
// 실행: node prototype/_build/c-global-erp/build-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';

// 클래스 이름(lucide 이름) → Phosphor 파일 이름
// figma: Figma `icon-phosphor/*` 컴포넌트와 벡터를 대조해 확인한 것
const figma = {
  'arrow-right': 'arrow-right', 'arrow-up-down': 'arrows-down-up', bell: 'bell', 'book-open': 'book-open',
  'building-2': 'buildings', calendar: 'calendar-blank', check: 'check', 'chevron-down': 'caret-down',
  'chevron-left': 'caret-left', 'chevron-right': 'caret-right', 'chevron-up': 'caret-up',
  'circle-check': 'check-circle', 'circle-dot': 'record', 'circle-help': 'question', 'circle-x': 'x-circle',
  'clock-3': 'clock-clockwise', coffee: 'coffee', copy: 'copy', 'graduation-cap': 'graduation-cap',
  headphones: 'headphones', history: 'clock-counter-clockwise', house: 'house', info: 'info',
  'loader-circle': 'circle-notch', lock: 'lock', 'log-in': 'sign-in', 'log-out': 'sign-out', moon: 'moon',
  'panel-left-close': 'sidebar-simple', pencil: 'pencil-simple', plus: 'plus', power: 'power',
  'rotate-ccw': 'arrow-counter-clockwise', search: 'magnifying-glass', send: 'paper-plane-tilt',
  'settings-2': 'gear-six', 'sliders-horizontal': 'sliders-horizontal', sparkles: 'sparkle', star: 'star',
  'triangle-alert': 'warning', 'undo-2': 'arrow-u-up-left', wallet: 'wallet', x: 'x',
};
// html: HTML 프로토타입에서 먼저 쓴 것 (같은 Phosphor Bold 세트에서 고름)
//   2026-12-03 Figma `icon-phosphor/*` 에도 같은 이름으로 추가 — panel-left-open 만 panel-left-close 와 같은 모양이라 Figma 에는 따로 없다
const html = {
  'arrow-down': 'arrow-down', 'arrow-up': 'arrow-up', award: 'medal', box: 'package', briefcase: 'briefcase',
  building: 'building', calculator: 'calculator', 'chart-pie': 'chart-pie-slice', 'circle-dashed': 'circle-dashed',
  clock: 'clock', 'columns-3': 'columns', 'corner-down-left': 'arrow-elbow-down-left', download: 'download-simple',
  'ellipsis-vertical': 'dots-three-vertical', 'external-link': 'arrow-square-out', eye: 'eye', 'eye-off': 'eye-slash',
  'file-check': 'seal-check', 'file-text': 'file-text', 'filter-x': 'funnel-x', inbox: 'tray', layers: 'stack',
  maximize: 'corners-out', minimize: 'corners-in', minus: 'minus', monitor: 'monitor', network: 'tree-structure',
  'panel-left-open': 'sidebar-simple', 'refresh-cw': 'arrows-clockwise', save: 'floppy-disk', sun: 'sun',
  'sun-moon': 'circle-half', 'trash-2': 'trash', type: 'text-aa', user: 'user', users: 'users',
};

const read = (weight, name) => readFileSync(new URL(`phosphor/${weight}/${name}.svg`, import.meta.url), 'utf8').trim();
const mask = (svg) => {
  // mask 는 알파만 쓰므로 currentColor → black, 따옴표는 작은따옴표로 (기존 svg.css 인코딩 방식과 같게)
  const data = svg.replace(/fill="currentColor"/, 'fill="black"').replace(/"/g, "'")
    .replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ');
  const url = `url("data:image/svg+xml,${data}")`;
  return `-webkit-mask-image: ${url}; mask-image: ${url};`;
};

const rules = [];
for (const [name, file] of Object.entries({ ...figma, ...html }).sort(([a], [b]) => a.localeCompare(b))) {
  rules.push(`.i-${name} { ${mask(read('bold', file))} }`);
}
// 즐겨찾기 ★(등록됨) = Phosphor Fill star · ☆(미등록) = Bold star
const starFill = mask(read('fill', 'star'));
rules.push(`.i-star-fill { ${starFill} }`);
rules.push(`.mdi-fav[aria-pressed="true"] .i-star { ${starFill} }`);

const begin = '/* 아이콘 · build-icons.mjs 시작 */';
const end = '/* 아이콘 · build-icons.mjs 끝 */';
const header = `/* SVG 를 CSS 코드(URL 인코딩 data URI)로 바꾼 것 — 아이콘 규칙은 직접 고치지 말 것.
 * 아이콘: Phosphor Icons v2.1.1 Bold · Fill(★) (MIT, 상업적 이용 가능) — Figma 3안 02 Components › Icons 와 같은 세트
 * 로고: ALL# BI (Figma Logo/ALL# Mark 30:1942 · 182:35)
 * 빌드: prototype/_build/c-global-erp/build-icons.mjs (.i-*) · build-home-assets.mjs (.c3-art) */`;

const target = new URL('../../c-global-erp/assets/svg.css', import.meta.url);
const lines = readFileSync(target, 'utf8').split('\n');
const out = [];
let inBlock = false, inHeader = lines[0].startsWith('/*'), placed = false;
for (const line of lines) {
  if (inHeader) { if (line.includes('*/')) inHeader = false; continue; }   // 머리말은 새로 쓴다
  if (line.startsWith(begin)) { inBlock = true; continue; }
  if (line.startsWith(end)) { inBlock = false; continue; }
  if (inBlock) continue;
  // 예전 lucide 규칙과 그 설명 주석
  if (/^(\.lnb-collapse |\.mdi-fav\[aria-pressed="true"\] )?\.i-[a-z0-9-]+ \{ -webkit-mask-image:/.test(line)) continue;
  if (/^\/\* .*lucide.*\*\/$/.test(line)) continue;
  out.push(line);
  // .icon 기본 규칙(두 줄) 바로 뒤에 아이콘 블록을 둔다
  if (!placed && line.includes('mask-repeat: no-repeat; }')) { out.push(begin, ...rules, end); placed = true; }
}
if (!placed) throw new Error('.icon 기본 규칙을 찾지 못했습니다');
const css = `${header}\n${out.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '')}`;
writeFileSync(target, css.endsWith('\n') ? css : `${css}\n`);
console.log(`아이콘 규칙 ${rules.length}개 (Figma 대조 ${Object.keys(figma).length} · HTML 전용 ${Object.keys(html).length} · ★ 2)`);
