import { readFileSync, writeFileSync } from 'node:fs';

const icons = {
  logo: 'Size28ColorDefault',
  org: 'IconPhosphorBuilding2', down: 'IconPhosphorChevronDown', search: 'IconPhosphorSearch',
  ai: 'IconPhosphorSparkles', working: 'Icon5', gnbOut: 'Icon6', clock: 'IconPhosphorClock3',
  star: 'IconPhosphorStar', bell: 'IconButton', manual: 'IconPhosphorBookOpen',
  support: 'IconPhosphorHeadphones', settings: 'IconPhosphorSlidersHorizontal', power: 'IconPhosphorPower',
  dashboard: 'Icon7', hr: 'Icon8', pay: 'Icon9', duty: 'Icon10', review: 'Icon11', budget: 'Icon12',
  finance: 'Icon13', closing: 'Icon14', assets: 'Icon15', supplies: 'Icon16', tax: 'Icon17',
  admin: 'Icon18', grants: 'Icon19', system: 'Icon20', monitor: 'Icon21', collapse: 'IconPhosphorPanelLeftClose',
  home: 'IconPhosphorHouse', breadcrumb: 'IconPhosphorChevronRight', titleDot: 'Ellipse',
  help: 'IconPhosphorCircleHelp', widget: 'IconPhosphorSettings2', tabWallet: 'IconPhosphorWallet', smallDown: 'IconPhosphorChevronDown1',
  approval: 'IconPhosphorPencil', expense: 'IconPhosphorWallet1', leave: 'IconPhosphorCalendar',
  education: 'IconPhosphorGraduationCap', in: 'Icon', out: 'Icon1', next: 'Icon2',
  away: 'Icon3', back: 'Icon4', reset: 'IconPhosphorRotateCcw', successDot: 'Dot',
  more: 'IconPhosphorChevronRight1', stageArrow: 'IconPhosphorChevronRight2', delay: 'IconPhosphorTriangleAlert',
  stage1: 'Ellipse1', stage2: 'Ellipse2', stage3: 'Ellipse3', stage4: 'Ellipse4',
  budget1: 'Ellipse5', budget2: 'Ellipse6', budget3: 'Ellipse7', budget4: 'Ellipse8',
  monthDot: 'Ellipse9', monthLine: 'Line', cashCurve: 'SplineCurves', cashLine: 'Line1',
  incomeEnd: 'Ellipse10', expenseEnd: 'Ellipse11', expenseDot: 'Ellipse12',
};
const useMask = new Set([
  'org', 'down', 'search', 'ai', 'working', 'gnbOut', 'clock', 'star', 'manual', 'support', 'settings', 'power',
  'dashboard', 'hr', 'pay', 'duty', 'review', 'budget', 'finance', 'closing', 'assets', 'supplies', 'tax',
  'admin', 'grants', 'system', 'monitor', 'collapse', 'home', 'breadcrumb', 'help', 'widget', 'tabWallet', 'smallDown',
  'approval', 'expense', 'leave', 'education', 'in', 'out', 'next', 'away', 'back', 'reset', 'more', 'stageArrow', 'delay',
]);
const rule = ([name, asset]) => {
  let source = readFileSync(new URL(`figma-svg/img${asset}.svg`, import.meta.url), 'utf8').trim();
  // 누계 곡선은 카드 높이에 맞춰 늘어난다 (preserveAspectRatio="none") — 선 두께는 늘어나지 않게 고정
  if (name === 'cashCurve') source = source.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ');
  const [, width, height] = source.match(/^<svg[^>]+width="([\d.]+)" height="([\d.]+)"/) || [];
  if (!width || !height) throw new Error(`Missing SVG dimensions: ${asset}`);
  const url = `url("data:image/svg+xml,${encodeURIComponent(source).replace(/\(/g, '%28').replace(/\)/g, '%29')}")`;
  const image = useMask.has(name)
    ? `background-color: currentColor; mask: ${url} center / contain no-repeat;`
    : `background: ${url} center / contain no-repeat;`;
  return `.c3-art.c3-${name} { width: ${width}px; height: ${height}px; ${image} }`;
};
const marker = '/* 3안 홈 Figma 에셋 · build-home-assets.mjs */';
const target = new URL('../../c-global-erp/assets/svg.css', import.meta.url);
const shared = readFileSync(target, 'utf8').split(marker)[0].trimEnd();
writeFileSync(target, `${shared}\n\n${marker}\n${Object.entries(icons).map(rule).join('\n')}\n`);
