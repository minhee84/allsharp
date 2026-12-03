# NOTICE

이 저장소는 [figmatutor-info/designflowharness](https://github.com/figmatutor-info/designflowharness)
(MIT License, 커밋 `bd10c29`, 2026-09-20)를 바탕으로 ALL# 2.0 시안 작업에 맞게 수정했습니다.

## 원본에서 바꾼 것

- Phase 1 레퍼런스 수집: uibowl MCP → 무료 수집(자체 자료 + Playwright 공개 페이지 캡처 + 수동 캡처)
  - `.claude/agents/reference-collector.md`, `.claude/skills/collect-references/SKILL.md`
  - `scripts/capture-refs.mjs`, `scripts/lib/reference-rules.mjs`, `design/01-references/sources.example.json`
  - 게이트 1 조건: Figma 레퍼런스 보드 등록 + 컨셉(A·B·C)별 레퍼런스 2건 이상 + 컨셉별 7축 분석 (보드 기준 · 2026-12-03) — 그 전: 컨셉별 3장 + AS-IS 1장 + 출처 기록 + analysis.md
- 예시 PRD를 `docs/examples/huddling-PRD.md`로 이동, 루트 `PRD.md`는 ALL# 요약

- Phase 2b 컨셉 시안 3안(HTML) 추가: `concept-designer`, `/design-concepts`, `scripts/check-concepts.mjs`, `scripts/lib/concept-rules.mjs`
- 프로토타입(요청 시) 추가: `prototype-builder`, `/build-prototype`, `scripts/check-prototype.mjs`
- `design/00-spec/`: screens.json(4화면) · concept-matrix.json · fixed-conditions.md · local-sources.json
- 게이트 2 화면 수: 5개 이상 → screens.json 목록과 일치

## 아직 원본 그대로인 것 (다음 단계에서 변경 예정)

- 모바일 390×844 전제 (verify-design-rules, figma-audit, check-phase)
- design-rules §G 모바일 특화, 대표 화면 2안 비교, §I 캐릭터 이미지 슬롯
- `design/assets/characters/` 예시 이미지 (기존 회귀 테스트가 참조)

## 원본 라이선스

원본 `package.json`에 MIT로 표기되어 있으며, 그 조건을 따릅니다.

## 외부 디자인 요소 (시안 3안)

| 이름 | 버전 | 출처 | 라이선스 | 사용처 |
|---|---|---|---|---|
| Fluent UI System Icons (`@fluentui/svg-icons`, 20 Regular) | 1.1.340 | https://github.com/microsoft/fluentui-system-icons · jsDelivr CDN | MIT | Figma `02 Components` → `icon-fluent/*` 40종 · 3안 대시보드 3-B (2026-12-03 미사용으로 Figma에서 삭제) |
| Phosphor Icons (`@phosphor-icons/core`, Bold) | 2.1.1 | https://github.com/phosphor-icons/core · jsDelivr CDN | MIT | Figma `02 Components` → `icon-phosphor/*` 78종 (2026-12-03 사용 중인 것만 남김 · lucide 대체용 7종 · HTML 프로토타입 전용 35종 추가) · 3안 아이콘 전반 (`file-check`는 Phosphor에 없어 `seal-check`로 대응) |
| Fluent UI System Icons Color (`@fluentui/svg-icons`, 24 Color) | 1.1.340 | https://github.com/microsoft/fluentui-system-icons · jsDelivr CDN | MIT | Figma `02 Components` → `icon-fluent-color/*` 22종 · 3안 v3 W1 (용량 축소를 위해 일부 반투명 덧칠·방사형 그라데이션 레이어 단순화 · 2026-12-03 미사용으로 Figma에서 삭제) |
| Phosphor Icons Duotone (`@phosphor-icons/core`) | 2.1.1 | https://github.com/phosphor-icons/core · jsDelivr CDN | MIT | Figma `02 Components` → `icon-phosphor-duotone/*` 22종 · 3안 v3 W2 (`approvals`는 seal-check에서 바깥 윤곽선 제외 · 2026-12-03 미사용으로 Figma에서 삭제) |
| Phosphor Icons Fill (`@phosphor-icons/core`) | 2.1.1 | https://github.com/phosphor-icons/core · jsDelivr CDN | MIT | Figma `02 Components` → `icon-phosphor-fill/*` 1종 (`star` · 즐겨찾기 ★ · 2026-12-03 사용 중인 것만 남김) · 3안 v3 W2 GNB·LNB·본문 (사용자 제시 Iconly Bold 무드 참고 — Iconly 자체는 라이선스 미확인으로 미사용) |

## 외부 디자인 요소 (HTML 프로토타입 아이콘)

| 이름 | 버전 | 출처 | 라이선스 | 사용처 |
| --- | --- | --- | --- | --- |
| Lucide (`lucide-static`) | 0.460.0 | https://github.com/lucide-icons/lucide · `prototype/_build/icons/` | ISC (상업적 이용 허용) | 1안 프로토타입 아이콘 전반 (`assets/svg.css`). 2안은 메뉴 검색용 `file-text` · `history` · `user` · `circle-x` 4종만 (`prototype/_build/b-commercial-erp/svg/`, 2026-11-29) |
| Phosphor Icons (`@phosphor-icons/core`, Bold · Fill `star`) | 2.1.1 | https://github.com/phosphor-icons/core · npm 패키지 → `prototype/_build/c-global-erp/phosphor/` (LICENSE 포함) | MIT | 3안 프로토타입 아이콘 전반 (`assets/svg.css` 의 `.i-*` 80종 · `build-icons.mjs`, 2026-12-03 — Figma 3안 `02 Components › Icons` 와 같은 세트. 클래스 이름은 1안과 같은 lucide 이름 유지) |

## 외부 코드 라이브러리 (HTML 프로토타입)

| 이름 | 버전 | 출처 | 라이선스 | 사용처 |
|---|---|---|---|---|
| DHTMLX Suite (`suite.js` · `suite.css`, dhx.Chart) | 9.4.3 Professional | 사내 개발 서버 `scripts/lib-v2/dhtmlx/suite/codebase/` (대시보드 샘플 `tools/dashboard_sample.html` 이 쓰는 파일) · XB Software | DHTMLX Ultimate License (상용 · 회사 보유) | `prototype/a-krds/assets/vendor/dhtmlx/` → 홈 월별 지출현황 막대 차트 · 호버 툴팁. suite.css 는 오프라인 실행을 위해 외부 `@import`(dhx-icons) 와 Roboto `@font-face` 만 지움. 회사 밖 배포 시 라이선스 범위 확인 필요 |
| GridStack.js (`gridstack-all.js` · `gridstack.min.css`) | 14.1.1 | https://gridstackjs.com · npm `gridstack@14.1.1` dist (jsDelivr) | MIT (상업적 이용 허용) | `prototype/a-krds/assets/vendor/gridstack/` → 홈 대시보드 12열 위젯 그리드 · 화면 편집(끌어 옮기기 · 위젯 목록에서 끌어 넣기). 기준: 사내 대시보드 샘플 `tools/dashboard_sample.html` 과 같은 버전 (2026-12-01) |

## 개발 도구 (검사용 · 산출물에 포함되지 않음)

| 이름 | 버전 | 출처 | 라이선스 | 사용처 |
|---|---|---|---|---|
| axe-core | 4.14.0 | https://github.com/dequelabs/axe-core · npm | MPL-2.0 (상업적 이용 허용 · 수정 없이 사용) | `scripts/check-prototype.mjs` 접근성 자동 검사 (WCAG 2.2 AA 태그). devDependency 로만 쓰고 `prototype/` 폴더에 복사하지 않는다 |
