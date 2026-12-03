# Figma 작업 규칙

> 2026-12-03 에 `CLAUDE.md` 에서 옮겨 온 내용이다. 문구는 그대로다. `CLAUDE.md` 는 매 대화마다 읽히므로 해당 작업을 할 때만 읽도록 나눴다.

Figma 노드를 만들거나 고칠 때 먼저 읽는다.

## 탐색용과 정식 생성 (2026-12-03)

- **컨셉 시안 디자인 Figma** (안마다 한 파일의 `01 Foundations` · `02 Components` · `03 대표 화면 시안`) 는 3단계 컨셉 시안 디자인의 일부라 규칙 확정 전에 만든다. 순서는 디자인용 HTML → Figma MCP 로 Figma 디자인이고, 프로토타입 HTML(시안 리뷰용 · 디자인 검증 테스트용)은 3컨셉 디자인이 끝난 뒤 따로 요청받아 만든다 (`CLAUDE.md` 프로젝트 설정).
- **탐색용 Figma** (시안 비교 · 리뷰용, 예: 각 파일의 "00 컨셉" 페이지) 는 규칙 확정 전에도 만든다.
- **정식 생성** (figma-builder · `/create-figma` 의 tokens → components → screens) 은 `design-rules.md` 가 `status: confirmed` 일 때만 한다.

## 규칙

- **Figma 파일은 사용자가 만든 것만 사용한다** (에이전트가 새 파일 생성 금지)
- **snapshot 은 scripts/figma-snapshot.js 로만 추출한다** (추출 코드 즉흥 작성 금지 · 경량화는 스크립트의 `__PROFILE__=docs` 만)
- **snapshot 추출은 snapshot-runner 가 백그라운드로 한다.** figma-builder 는 lint 0건이면 요청만 남기고 다음 STAGE 로 간다. audit 전에는 세 페이지 스냅샷 전부 PASS 필수
- **토큰 문서 프레임은 scripts/figma-token-docs.js 로만 그린다** (규격은 docs/token-docs-spec.md · 즉흥 작성 금지)
- **컴포넌트 문서 페이지(`02b Component Docs`)는 scripts/figma-component-docs.js 로만 그린다** (규격은 docs/component-docs-spec.md · 원본 세트는 `02 Components` 최상위에 두고 문서에는 인스턴스만 · 스냅샷 대상 아님)
- **1안 HTML 프로토타입과 Figma 는 일치해야 한다 — 기준은 코드(`ds/tokens.json` · `prototype/a-krds`)** (docs/figma-code-parity.md)
  - 다르면 Figma 를 코드에 맞춘다. 한쪽만 바꾸고 끝내지 않는다 — 코드와 짝이 있는 컴포넌트 작업은 `npm run check:parity` PASS 까지가 한 작업
  - 짝이 있는 Figma 컴포넌트를 새로 만들거나 고치면 `scripts/figma-parity.map.json` 에 넣는다 (목록에 없으면 검사도 없다)
- **Figma 노드 생성·수정은 docs/figma-layout-safety.md 를 따른다** (인스턴스 rescale 금지 → Size 변형 · strokesIncludedInLayout=false · 레이아웃 래퍼 clip 금지 · 반투명은 alpha 변수 · 끝내기 전 구조 검사 4종 · 재설계 시 기존 노드 이동·복제 대신 새로 생성 · 앱에서만 깨지면 같은 노드 반복 패치 금지 → 재생성. 서버 스크린샷만으로 판단 금지)
- **컴포넌트를 만들 때는 상태 케이스를 모두 만들고, 각 케이스에 상태명을 텍스트로 적는다**
  - 그 컴포넌트에 해당하는 상태를 빠짐없이 만든다 (예: Default · Hover · Focus · Pressed · Selected · Disabled · Error · Loading)
  - 상태명은 각 케이스 옆(위)에 텍스트 라벨로 적는다. Figma 는 variant 속성(`State=Hover`)과 별개로 라벨 텍스트를 둔다
  - 라벨은 컴포넌트 세트 **바깥**에 둔다 (인스턴스에 라벨이 따라가지 않게) · 텍스트 스타일로 적용
  - HTML 시안·preview.html 의 컴포넌트 목록도 같다 (상태별 케이스 + 상태명 캡션)
- **일반 컨테이너는 내용을 감싼다 (세로 HUG).** 고정 높이는 선언된 컴포넌트와 실제 클리핑·스크롤이 설정된 viewport만 허용 (check-layout.mjs 검사)
- **화면 이미지는 design-rules.md §I 표가 가리키는 `design/assets/characters/` 파일만 쓴다** (이미지 생성·외부 URL 금지)
- **아이콘은 lucide 이름으로 적고 CDN 에서 받는다** (손으로 그리지 않는다 · 버전 고정)
- **이미지 슬롯을 빈 채로 두고 Phase 4 를 끝내지 않는다** (게이트 4에서 FAIL)

## UI 품질과 검수 증거

- 구조 담당은 `screen-contract.json`에 필수 상태와 주 행동 정책(single/collection/none)을 작성한다.
- 규칙 담당은 대표 화면 2안·선택 이유를 `design-direction.md`에 기록한다. 기존 승인 방향은 재사용한다.
- 최종 HTML 시안에는 실제 콘텐츠와 라이브러리 이미지를 넣고 필수 상태까지 비교한다.
- 텍스트 폭·자연스러운 줄바꿈·이미지의 내용 식별·탭 선택 상태·스크롤을 검수한다.
- 주 행동은 실제 탭 대상의 `harnessAction` 메타데이터로 검사한다. 이름이나 색만으로 판정하지 않는다.
- 개발 중에는 기존 비동기 runner를 유지한다. 최종 검수 때는 Figma 수정을 동결하고
  `capture:begin` → 동일 ID의 세 페이지 추출·새 PNG → `capture:seal` → audit → 시각 검수 순서로 진행한다.
- snapshot 공유 파일의 병합은 직렬화한다. 수정이 있으면 캡처를 다시 시작한다.
- `visual-review.json`에 화면별 점수와 관찰 근거를 남긴다. 각 차원 4/5 이상,
  필수 사용자 체크 통과, 미해결 Critical/Major 0건이어야 한다. 구조 PASS만으로 완료 금지.
- 기존 승인 산출물은 자동 재작성하지 않는다. 새 계약/증거가 없으면 보완 항목을 보고한다.

상세 기준은 `docs/ui-quality.md`, 소유권·실행 순서는 `docs/capture-protocol.md`를 해당 단계에서 읽는다.
기존 사용자 승인 게이트에 방향 선택과 상태 범위를 묶고 세부 값마다 승인 절차를 추가하지 않는다.

## 시간 예산 · 지연 시 기준

하네스는 "언제 멈추고 무엇을 포기할지"를 미리 정한다. 지연됐을 때 탐색을 더 하는 게 아니라
기본값을 적용하고 필수 콘텐츠에 집중한다. 누적 시점 기준.

| 시점                  | 목표                                   | 지연됐을 때                                                     |
| --------------------- | -------------------------------------- | --------------------------------------------------------------- |
| 15분                  | 분석 · 구조 확정                       | 추가 탐색을 중단하고 채택 패턴 확정                             |
| 25분                  | 규칙 · 대표 시안 확정                  | 미결정 스타일에 기본값(default-tokens) 적용                     |
| 40분                  | Figma 토큰 (STAGE=tokens 15분)         | 토큰 문서 정돈 중단, 변수·스타일·문서 6프레임 존재만 확보       |
| 60분                  | Figma 컴포넌트 (STAGE=components 20분) | 장식 중단, semantic 바인딩·HUG·텍스트 스타일만 완성             |
| 90분                  | Figma 화면 (STAGE=screens 30분)        | 장식 개선 중단, 필수 콘텐츠 + 이미지 주입 완성에 집중           |
| 100분                 | 검수 · 수정 종료                       | 남은 결함을 표시하고 결과 설명                                  |
| 어느 단계든 도구 장애 | 실행 재개                              | 준비된 체크포인트(build-log 마지막 ✅)로 전환했다고 알리고 진행 |

Phase 4 의 STAGE 별 예산과 재시도 상한은 `.claude/agents/figma-builder.md` 의
"시간 예산 · 재시도 기준" 에 있다 (tokens 15 · components 20 · screens 30분 = 65분 · 위 표의 누적치와 같다).
검증은 `scripts/figma-lint.js` 로 먼저 하고, 스냅샷은 STAGE 마지막에 `snapshot-runner` 에 위임한다
(백그라운드 · builder 는 기다리지 않는다 · runner 예산은 `.claude/agents/snapshot-runner.md`).
