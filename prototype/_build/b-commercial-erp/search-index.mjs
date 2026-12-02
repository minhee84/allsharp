// 2안 메뉴 검색 색인 — 1안(a-krds) 과 같은 메뉴 · 직원 데이터 (세 안은 같은 데이터 · CLAUDE.md)
// 입력: prototype/a-krds/assets/data.js (DATA.menus · DATA.hr)
// 출력: prototype/b-commercial-erp/assets/search-index.js (window.SEARCH_INDEX)
// 2안 화면은 홈 · 인사현황 · 근무기준설정(2026-12-02)이라 nav 는 그 셋만 남긴다 (나머지는 '시안 범위 밖' 안내)
// 실행: node prototype/_build/b-commercial-erp/search-index.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'prototype/a-krds/assets/data.js'), 'utf8'), ctx);
const D = ctx.window.DATA;
const seen = new Set();
const index = {
  menus: D.menus.map((m) => (['home', 'hr-status', 'work-standard'].includes(m.nav) ? { t: m.t, path: m.path, nav: m.nav } : { t: m.t, path: m.path })),
  people: D.hr.filter((p) => !seen.has(p.name) && seen.add(p.name)).map((p) => ({ t: p.name, path: p.dept + ' · ' + p.pos })),
};
const out = path.join(root, 'prototype/b-commercial-erp/assets/search-index.js');
fs.writeFileSync(out, '/* 메뉴 검색 색인 — 생성: prototype/_build/b-commercial-erp/search-index.mjs (원본 a-krds/assets/data.js) */\n' +
  'window.SEARCH_INDEX = ' + JSON.stringify(index) + ';\n');
console.log(`search-index.js ✓ 메뉴 ${index.menus.length} · 직원 ${index.people.length}`);
