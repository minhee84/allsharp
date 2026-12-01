// 3안 프로토타입 컴포넌트 목록 — 화면의 data-ds 를 세어 ds/components.json 을 맞춘다
// · 화면에 없는 컴포넌트는 목록에서 뺀다 (1안에서 복사해 온 홈 위젯 등)
// · 3안 홈 컴포넌트(kpiCard · attendanceCard · dashboardCard · coachTour)를 더한다
// · usedIn = 화면별 data-ds="{name}" 개수
// 실행: node prototype/_build/c-global-erp/build-components.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../../c-global-erp/', import.meta.url);
const file = new URL('ds/components.json', dir);
const doc = JSON.parse(readFileSync(file, 'utf8'));
const SCREENS = ['login', 'home', 'hr-status', 'work-standard'];
const html = Object.fromEntries(SCREENS.map((s) => [s, readFileSync(new URL(`${s}.html`, dir), 'utf8')]));

const ADD = [
  { name: 'kpiCard', group: 'dashboard', props: ['label', 'value', 'unit', 'meta', 'progress'], variants: [],
    states: ['hover', 'focus', 'is-active'], figma: '2125:4711 KPI/결재대기 (3안 01 홈)' },
  { name: 'attendanceCard', group: 'dashboard', props: ['state', 'time'], variants: ['출근 전', '근무중', '외출중', '퇴근'],
    states: ['is-loading'], figma: '2169:488 Card/근태 · 출퇴근 (3안 01 홈)' },
  { name: 'dashboardCard', group: 'dashboard', props: ['title', 'subtitle'], variants: [],
    states: ['is-refreshing'], figma: '2126:4655 · 2126:4724 · 2126:4806 · 2126:4879 (3안 01 홈 카드)' },
  { name: 'coachTour', group: 'overlay', props: ['step','total','title','text'], variants: ['첫 단계(이전 없음)','중간 단계','마지막 단계(완료)'],
    states: ['open','focus-visible'], figma: null, css: 'assets/tour.css#coachTour',
    note: '화면 둘러보기(단계형 투어) 말풍선 + 스포트라이트 · 문구 = screens.json home interactions · 첫 방문 1회 자동 · 동작 assets/tour.js' },
  { name: 'widgetPanel', group: 'overlay', props: ['title', 'items'], variants: [],
    states: ['open', 'focus-visible'], figma: null, css: 'assets/c-home.css#widgetPanel',
    note: '위젯 관리 — 2안 위젯 관리(b-commercial-erp sidePanel #widgetPanel)와 같은 항목·동작 · 위젯 표시/숨김 · 초기화/취소/적용 · 모달(딤 · 포커스 가둠 · Esc) · 동작 c-home.js' },
];
for (const a of ADD) {
  if (!doc.components.some((c) => c.name === a.name)) {
    doc.components.push({ ...a, tag: `ds:${a.name}`, legacyClass: '개발자 확인', usedIn: {}, css: a.css ?? `assets/c-home.css#${a.name}` });
  }
}
const count = (src, name) => (src.match(new RegExp(`data-ds="${name}"`, 'g')) || []).length;
const removed = [];
doc.components = doc.components.filter((c) => {
  const usedIn = {};
  for (const s of SCREENS) { const n = count(html[s], c.name); if (n) usedIn[s] = n; }
  c.usedIn = usedIn;
  if (!Object.keys(usedIn).length) { removed.push(c.name); return false; }
  return true;
});
doc.components.sort((a, b) => a.name.localeCompare(b.name));
doc.generatedBy = 'prototype/_build/c-global-erp/build-components.mjs';
writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
console.log(`components.json ✓ ${doc.components.length}종 · 뺌: ${removed.join(', ') || '없음'}`);
