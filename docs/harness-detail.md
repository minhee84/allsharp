# 하네스 상세 (산출물 구조 · 진행 상태 · 트러블슈팅 · 문서 목록)

> 2026-12-03 에 `CLAUDE.md` 에서 옮겨 온 내용이다. 문구는 그대로다. `CLAUDE.md` 는 매 대화마다 읽히므로 해당 작업을 할 때만 읽도록 나눴다.

## 산출물 구조

시안 정본은 `prototype/{문자}-{설명}/` 이다 (2026-12-03). `design/02b-concepts/` 에는 비교 문서와 `concept-selection.md` 만 둔다. 아래 그림의 `02b-concepts/A/ B/ C/` 는 예전 계약이며 게이트가 더 이상 보지 않는다.

```
design/
├── 01-references/         ← Phase 1
│   ├── sources.json       (Figma 레퍼런스 보드 기록 · 게이트 1 이 읽는다 · 정본은 보드)
│   └── raw/               (캡처 보관 · 게이트 조건 아님)
│
├── 02-structure/          ← Phase 2 (화면 구조 = 기획서)
│   └── screen-contract.json  (화면 · 필수 상태 · 주 행동 · references 에 기획서 id)
│
├── 02b-concepts/          ← Phase 2b
│   ├── shared/            (tokens.base.css · data.js — 세 안 공통)
│   ├── A/ B/ C/           (concept.css + 4화면 HTML + index.html)
│   ├── A-krds/ C-global-erp/   (게이트 밖 탐색 시안 · A-krds/figma-captures 는 1안 Figma 캡처 · 사용자가 만든 시안은 레퍼런스 폴더가 아니라 여기)
│   ├── compare.html · concept-review.md
│   └── concept-selection.md  (사용자 선택 후 · 게이트 2b)
│
├── 03-design-rules/       ← Phase 3 (SSOT)
│   ├── design-rules.md    ⭐ 유일한 규칙 SSOT
│   ├── tokens.md
│   ├── components.md
│   ├── design-direction.md / direction-options.html (방향 비교)
│   └── preview.html
│
├── 04-screens/            ← Phase 4
│   ├── figma-file-key.txt      (사용자가 만든 Figma 파일 키)
│   ├── figma-snapshot.json     (audit 입력 · figma-snapshot.js 로만 추출)
│   ├── build-log.md
│   ├── build-manifest.json    (캡처 상태·입력/산출물 해시)
│   ├── visual-review.json     (상태별 시각 검수 근거)
│   ├── audit-report.md
│   ├── audit-structural.json   (figma-audit.mjs 출력)
│   ├── fix-list.md             (audit FAIL 시만 생성)
│   └── screenshots/            (이미지까지 채워진 완성본)
│
├── 05-prototype/          ← 요청 시 (figma/prototype-map.md)
│
└── assets/                ← 이미지 라이브러리 (사람이 채운다 · 에이전트 생성 금지)
    └── characters/        (§I 표의 `파일` 열이 가리키는 곳 · check-assets.mjs 가 대조)

prototype/                 ← HTML 프로토타입 (요청 시 · 저장소 최상위)
└── {안 소문자}/           (4화면 + proto.js · proto.css · assets/ · ds/ · README.txt · manifest.json)
                           폴더 하나로 독립 실행 → 사용자가 폴더째 압축해 공유
                           ds/ (tokens.json · components.json) = 디자인시스템 · 스토리북 입력
```

## 진행 상태 확인

폴더와 build-log는 작업 위치를 안내한다. 완료 여부는 계약·실제 산출물·최신 검수 증거로 판단한다.
폴더 존재나 ✅ 로그만으로 완료를 선언하지 않는다.

```bash
# 현재 어디까지 왔는지
ls design/

# 각 Phase 게이트 통과 여부
node scripts/check-phase.mjs
```

## 트러블슈팅

**"게이트 통과 안 됨"**

- 실패한 조건이 뭔지 스크립트 출력 확인
- 해당 Phase 에이전트 재실행

**"화면에 이미지가 회색 박스로 남음"**

- `npm run check:assets` 로 design-rules §I 표와 `design/assets/characters/` 가 맞는지부터 확인
- 표의 `파일` 열에 적힌 파일이 폴더에 실제로 있는지 확인 (없으면 사람이 넣는다 — 생성하지 않는다)
- 슬롯 레이어 이름이 `Img/{key}` 인지 확인 (이름이 곧 주입 주소)
- `/create-figma STAGE=screens` 로 해당 화면을 다시 만든다

**"컨테이너가 내부 콘텐츠를 감싸지 못함 / 텍스트가 카드 밖으로 넘침"**

- `npm run check:layout` 으로 어느 노드인지 먼저 확인
- 원인 대부분은 오토레이아웃 프레임에 `resize(w, h)` 를 불러 sizing 이 FIXED 로 풀린 것
- 의도적 고정이면 design-rules.md 컴포넌트 항목에 `- Height: fixed(토큰)` 을 선언한다
- `schema_version 2` 경고가 뜨면 고정 높이 검사가 건너뛰어진 것 — 스냅샷을 v4 로 재추출
- `profile=docs` 로 검사가 건너뛰어졌다는 경고가 뜨면 컴포넌트·화면 페이지를 docs 로 뽑은 것 — `profile=full` 로 재요청

**"figma-builder가 시작 안 됨"**

- design-rules.md 상단 status 확인 (confirmed 여야 함)
- Phase 3 다시 확인

**"STAGE 가 예산보다 오래 걸림 / 스냅샷을 계속 다시 뽑음"**

- 원인 대부분은 스냅샷으로 검증하고 → 고치고 → 다시 뽑는 루프 (한 번 뽑는 데 1분+)
- 생성 직후 `scripts/figma-lint.js` 를 use_figma 로 돌려 위반만 받아 고친다 (수 초)
- 스냅샷은 lint 0건 이후 STAGE 당 1회 **요청**만 하고 다음 STAGE 로 간다. 추출은 snapshot-runner 가 한다
- runner 에서 응답이 잘리면 `__FRAME_FROM__/__FRAME_TO__` → `__NODE_FROM__/__NODE_TO__` 로 범위만 나눈다
  ("경량 추출" 코드를 직접 짜지 않는다 — check-\* 가 조용히 오판한다).
  01 Tokens 는 `__PROFILE__=docs`(스크립트 내장) 로 프레임당 1배치면 끝난다 — 이 페이지를 full 로 뽑고 있으면 그게 원인이다

**"MCP 인증 오류"**

- /mcp 명령으로 상태 확인
- Figma 인증 (레퍼런스 수집은 MCP 없이 Playwright · `npm run capture:refs`)

## 상세 문서

- 하네스 설계 원칙: docs/harness-principles.md (별도)
- 토큰 문서 규격: docs/token-docs-spec.md
- 컴포넌트 문서 규격 (카테고리별 카드 · `02b Component Docs`): docs/component-docs-spec.md
- 각 에이전트 상세: .claude/agents/*.md
- figma-builder STAGE 별 절차: docs/figma-builder/stage-{tokens,components,screens,fix}.md (에이전트 파일은 공통 규칙만 · STAGE 확정 후 해당 문서 1개만 Read)
- 검증 스크립트: scripts/*.mjs (로컬 · 스냅샷 기반)
- Figma 안에서 돌리는 스크립트: scripts/figma-snapshot.js (추출 · v4 프로필 docs/full) · scripts/figma-lint.js (즉시 검증) · scripts/figma-token-docs.js (토큰 문서) · scripts/figma-component-docs.js (컴포넌트 문서 카드)
- 스냅샷 전담 에이전트: .claude/agents/snapshot-runner.md (figma-builder 가 STAGE 를 끝낼 때마다 코디네이터가 백그라운드로 띄운다)
- 기본 토큰: scripts/default-tokens.md
- 웹표준 · 웹접근성 기준 (HTML 시안 · 프로토타입 · 폼 · 필드 메시지 · 점검 체크리스트): docs/a11y.md
- 코드 ↔ Figma 일치 (기준 · 대조 절차 · 비교 방법): docs/figma-code-parity.md · scripts/figma-parity.map.json
