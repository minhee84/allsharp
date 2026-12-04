# 올샵 UI·UX 리뉴얼 프로젝트 (ALL# 2.0)

**응답 언어: 사용자에게 보여주는 모든 출력(보고·질문·요약·산출물 문서)은 한국어로 쓴다.** 코드·파일명·명령어는 원문 그대로 둔다.

이 파일은 **올샵 프로젝트의 설정**만 적는다. 흐름(요청 분류 · 프로젝트 흐름 · MVP 흐름)과 고정 기준 4가지(웹표준 · 웹접근성 · 브라우저 지원 환경 · UX 최적화)는 `design-workflow` 스킬이 기본이다. 디자인 요청을 받으면 그 스킬을 먼저 따른다.

## 프로젝트 카드

| 항목 | 내용 |
| --- | --- |
| 대상 | ALL# 2.0 ERP 데스크톱 (1920×1080, 최소 1280) |
| 실행 환경 | Claude Code 전용 (`.claude/agents` · `.claude/skills`) |
| 현재 단계 | 3b 프로토타입 — 세 안의 프로토타입 시안 리뷰 대기 · 리뷰 전 개선 사항 수정 중 (2026-12-03). 메인 컨셉 선택은 리뷰 뒤 |
| 컨셉 이름 | **"{번호}안 + {컨셉} 컨셉"** 형식으로 부른다: **1안 + KRDS 컨셉** (`a-krds`) · **2안 + 상용 ERP 컨셉** (`b-commercial-erp`) · **3안 + 해외 ERP 컨셉** (`c-global-erp`). A · B · C 는 스크립트 기록(`selected: A`)과 폴더 첫 글자에만 쓴다. "A안 · B안"은 케이스 비교의 선택지를 뜻한다 |
| 안을 가리키는 요청 | 사용자가 "1안으로 진행해"처럼 안을 가리켜 진행 · 선택을 요청하면, 시작하기 전에 **"올샵 UI·UX 리뉴얼 프로젝트의 1안 + KRDS 컨셉 맞나요?"** 처럼 프로젝트 · 안 · 컨셉을 되물어 확인받고 진행한다. "1안 홈 화면 고쳐줘" 같은 수정 요청에는 묻지 않고 바로 한다 (2026-12-03) |
| 화면 목록 | `design/00-spec/screens.json` — 로그인 · 01 홈 (P0) · 02 인사현황 (P1) · 03 근무기준설정 (P5), **컨셉 확정 후 늘어날 예정** |
| 고정 조건 | `design/00-spec/fixed-conditions.md` |
| 근거 자료 | `design/00-spec/local-sources.json` (기획서 · 마이크로인터랙션 예제 · 대시보드 샘플 · 화면 템플릿) |
| 결정 기록 | `design/board.md` (선택 보드). "보드"라고만 하면 Figma 레퍼런스 보드를 뜻한다 |

## 프로젝트 설정 (기본과 다른 점)

- **가이드라인: KRDS** (디지털 정부서비스 UI/UX 가이드라인, krds.go.kr) — 고정 기준 4가지에 더해 이 프로젝트에 적용한다
  - 컴포넌트 배치 · 형식 · 동작을 정하기 전에 krds.go.kr 해당 컴포넌트 페이지를 먼저 읽고, 결과 보고에 근거 문구와 페이지를 인용한다 (예: 토스트 `component_12_05.html`, 표 `component_04_11.html`)
  - KRDS 와 다르게 제안할 때는 다른 점과 이유를 따로 적는다
  - "기준 점검" 표에 KRDS 행을 넣는다. 확인 못 한 항목은 "확인 못 함"으로 적는다. 화면 모양만 보고 안을 내지 않는다
- **컨셉 시안: 3안** — `prototype/a-krds` · `b-commercial-erp` · `c-global-erp`. 세 안의 차이는 `design/00-spec/concept-matrix.json` 값뿐이고, 같은 구조 · 같은 데이터 · 같은 색을 쓴다
- **컨셉 시안 디자인: 디자인용 HTML → Figma** (2026-12-03 · 사용자 플로우) — 디자인을 HTML 로 먼저 뽑고(비용이 적게 든다), 그것을 Figma MCP 로 Figma 에 디자인한다
  - **디자인용 HTML 은 프로토타입이 아니다.** 디자인을 뽑기 위한 시안이다. "프로토타입"이라고 부르지 않는다
  - Figma 시안 파일(안마다 하나): 1안 `wDJDQTBnDTp5gKcqx7Yo86` · 2안 `k8WVQaV1Ue7y1OpjWugkNM` · 3안 `ghq6W33n0kquNcdwkGQxtk` — 페이지 구성은 `00 컨셉` · `01 Foundations` · `02 Components` · `03 대표 화면 시안`
  - 이 단계의 Figma 디자인은 규칙 확정 전에 한다. 규칙 확정 뒤에만 하는 것은 figma-builder 의 정식 생성(게이트 4)이다
  - "컨셉 시안 만들어줘", "○안 홈 화면 시안 고쳐줘" 는 이 디자인 단계의 요청이다 (디자인용 HTML → Figma)
- **프로토타입 HTML: 따로 요청받았을 때 만든다** (2026-12-03) — 용도는 시안 리뷰용 또는 디자인 검증 테스트용이다
  - 보통은 3컨셉 디자인이 다 됐다고 사용자가 판단한 뒤 그 다음 요청으로 온다
  - **메인 컨셉 확정 전에도 만든다.** 대상은 한 안일 수도, 세 컨셉 전부일 수도 있다 — 요청받은 범위대로 만든다
  - 요청 없이 먼저 만들지 않는다
- **프로토타입 HTML 과 Figma 는 같아야 한다 — 검수하고, 고치면 양쪽에 반영한다** (2026-12-03)
  - 사용자가 프로토타입 HTML 을 보고 수정을 요청하면: ① 프로토타입을 고친다 (빌드 원본 `prototype/_build/` 가 있으면 원본을) ② 같은 변경을 그 안의 Figma 시안 파일에 반영한다 ③ 둘을 대조한다 ④ 보고에 "Figma 반영: 했음 / 못 함(이유)" 과 대조 결과를 적는다. **프로토타입만 고치고 끝내지 않는다**
  - "프로토타입이랑 Figma 다른지 검수해줘" 요청: 대조하고 다른 곳 목록(어디 · 프로토타입 값 · Figma 값)을 보고한다. 어느 쪽을 고칠지는 사용자가 정한 뒤에 한다
  - 대조 방법: 1안은 `npm run parity:emit` → Figma 에서 figma-run.js 실행 → `npm run check:parity` (`docs/figma-code-parity.md`). 2안 · 3안은 대조 목록이 아직 없어서, 바뀐 부분의 Figma 노드를 읽어 값(크기 · 여백 · 색 · 글자)을 직접 비교한다. **2안 · 3안의 대조 목록은 사용자가 요청할 때만 만든다** — 메인 컨셉 확정 뒤에는 메인 컨셉만 대상이다
- **디자인용 HTML 과 Figma 가 다르면 Figma 가 기준이다** (2026-12-03) — 디자인용 HTML 은 Figma 로 옮기기 위한 중간 시안이라, Figma 로 옮긴 뒤에는 Figma 를 기준으로 본다. 프로토타입은 반대로 코드가 기준이다
- **HTML 을 두는 폴더** (2026-12-03)
  - 디자인용 HTML (디자인을 뽑기 위한 시안): `design/02b-concepts/{문자}-{설명}/` — 예: `design/02b-concepts/a-krds/`
  - 프로토타입 HTML (화면 이동과 동작이 실제로 되는 것 · 요청 시): `prototype/{문자}-{설명}/` — 지금 있는 `a-krds` · `b-commercial-erp` · `c-global-erp` 는 프로토타입이다
  - `design/02b-concepts/` 에는 비교 문서와 `concept-selection.md` 도 둔다
- **요구사항 단계 = 기획서** (2026-12-02) — screens.md · flows.md 를 만들지 않고 `local-sources.json` 의 `planning_docs` 를 근거로 쓴다: ActionPlan · 화면 템플릿 wireframe-site · 화면유형별 UI템플릿 제안 · 대시보드 샘플 · 인사정보등록 화면배치 제안 5안 (원본은 네트워크 `\\192.168.10.5\올샵_개발\3300.UI,UX 프로젝트`, 없으면 바탕화면 사본). 이 단계 산출물은 게이트 4가 읽는 `design/02-structure/screen-contract.json` 하나
  - **제안 문서(UI템플릿 제안 · 화면배치 제안 5안)는 확정이 아니다** — 확정 사항처럼 옮기지 않는다
- **화면 목록에 없는 화면** — `screens.json` 에 없는 화면을 디자인하게 되면 만들기 전에 "화면 목록에 넣을까요?" 를 사용자에게 묻는다. 넣으면 screens.json 에 추가하고, Figma 원본이 있는 안은 `ds/tokens.json` `$metadata.sourceFrames` 에 화면 id → Figma 노드 ID(없으면 `pending` 사유)를 적는다 — `check:prototype` 이 두 목록을 대조 (빠지면 실패)
- **시안 리뷰: 리뷰용 HTML 프로토타입으로 한다** (2026-12-03) — 디자인이 끝난 뒤 요청받아 만든 프로토타입을 열어 보여주며 리뷰한다. 각 Figma 파일의 "00 컨셉" 페이지(표지 · 컨셉 정리)는 리뷰에 같이 쓰는 컨셉 설명 자료다
- **디자인 값의 기준: `prototype/{메인 컨셉}/ds/tokens.json`** — `design/03-design-rules/design-rules.md` 는 확정 상태(`status`)와 규칙을 적고, 값은 tokens.json 을 가리킨다
- **기준 화면: 데스크톱. 모바일 화면은 만들지 않고 반응형만 맞춘다** (2026-12-03) — 범위는 `design/00-spec/screens.json` 의 `viewport` (기준 1920×1080 · 최소 1280×800 · 큰 화면 2560×1440). 모바일용 시안 · 모바일 규칙을 따로 만들지 않는다. `design-rules.md` 15장의 `mobile: none` 선언으로 게이트 3·4 의 모바일 검사(모바일 특화 섹션 · safe-area)는 "해당 없음"으로 통과한다
- **지원 환경** (고정 기준 4번 · 이 프로젝트의 상세) — 근거: 브라우저 지원 환경 정의서 (2026-11-26) — 문서 https://claude.ai/artifact/BMr6yiRYo6Vd9bVCX8YFPv · 원본 파일 `3300.UI,UX 프로젝트/03. 디자인작업/ALL#_2.0_브라우저_지원_환경_정의서.docx`. 시안 · 프로토타입 · 퍼블리싱은 이 기준에서 동작해야 한다
  - 필수 지원: Chrome · Edge · Whale (**Chromium 120 이상**). 권장 지원: Firefox 121 이상 · Safari 17 이상. 미지원: Internet Explorer 전 버전 · Edge IE 모드
  - 해상도: 최소 1280 · 기준 1920. 모바일은 범위 외 (요청 시 별도 정의)
  - **Chromium 120 에서 동작하지 않는 CSS · JS 기능은 쓰지 않는다.** 새 기능을 쓰기 전에 MDN 에서 지원 버전을 확인한다. 정의서가 근거로 든 기능: `:focus-visible`(포커스 표시 · Chrome 86) · `:has()`(상태별 스타일 · Chrome 105, Firefox 121) · `color-mix()`(다크 모드 · 상태색 · Chrome 111) — 지원 버전은 참고치
  - 3D 인터랙션(Three.js): 장식 요소로만 쓴다. Three.js r128 로 고정하고 라이브러리를 로컬에 포함한다. WebGL 미지원 · VDI 등 GPU 없는 환경 · 하드웨어 가속 끔이면 정적 이미지로 대체하고, 동작 줄이기 설정이 켜져 있으면 정지 화면을 보여 준다. 로그인 등 업무 기능은 3D 와 관계없이 동작해야 한다. 폼을 먼저 표시하고, 입력 중이거나 탭이 숨겨지면 렌더링을 멈춘다
  - QA 확인 항목: Chrome · Edge · Whale 최신과 Chromium 120 에서 기능 · 화면 / 1280 · 1920 해상도 레이아웃 / IE 모드 접속 시 미지원 안내 표시 / 하드웨어 가속 끔 · VDI 에서 3D 대체 이미지 표시
  - 정의서의 미확인 사항: DHTMLX 9.4 공식 지원 브라우저 목록(대리점 XB소프트에 요청) · 주요 고객사의 실제 브라우저 버전과 VDI 사용 여부

## 공통과 안별 (적용 범위)

결정과 수정에는 범위가 있다: **공통**(세 안에 똑같이) 또는 **안별**(1안 · 2안 · 3안 중 하나). 범위는 `design/board.md` 에 기록하고 관리한다 (2026-12-03).

- **작업 전에 범위를 판단한다.** 순서: ① 사용자가 말한 범위 ② `design/board.md` 의 "공통으로 하기로 한 것"과 건별 범위 ③ `design/00-spec/concept-matrix.json` 의 `shared`(공통) · `concepts`(안별). 그래도 알 수 없으면 추측하지 않고 "공통인가요, ○안만인가요?"를 묻는다
- **공통 항목을 고치면 세 안 모두에 반영한다** — 프로토타입이 있는 안은 프로토타입에, 그리고 Figma 에. 한 안만 고치고 끝내지 않는다. 안별 항목은 그 안만 고친다
- **새로 정해진 것은 `design/board.md` 에 범위와 함께 적는다.** 공통으로 정해진 것은 "공통으로 하기로 한 것" 표에도 올린다
- **어긋남을 발견하면 보고한다** — 공통인데 안마다 다르게 되어 있거나, 안별인데 다른 안에 번져 있는 경우. 고치기 전에 알린다
- 지금 공통인 것: 로그인 화면, 주색 · 상태색 · 그리드 밀도 · 더미 데이터, 지원 브라우저 · 화면 크기 · 3D 대체, 화면에 이미지를 쓰지 않음, 드로어 헤더 '새 창', LNB(배경 · 접힘 호버 메뉴명 · 선택 항목), GNB 툴팁, 즐겨찾기 별, MDI(전체화면 · 탭 '수정됨' 점 · 탭 위치), 로딩 표시 (전체 목록과 근거는 `design/board.md`). 범위가 아직 정해지지 않은 것: ALL#_i 물어보기 버튼 위치, 개인복무 위젯 달력 6주, 화면 하단 상태바

## 흐름과 게이트

```
[탐색 · 경고만]  1 컨셉 방향 정하기 → 2 컨셉별 레퍼런스 (Figma 보드 · 7축 분석) → 3 컨셉 시안 디자인 (디자인용 HTML → Figma · 3안) → 3b 프로토타입 HTML (요청 시 · 한 안 또는 3안 전부 · 컨셉 확정 전에도 · 시안 리뷰용 / 디자인 검증 테스트용) → 4 메인 컨셉 선택 🔒
[확정 · 막음]    5 규칙 확정 🔒 → 6 확정 후 작업 (나머지 화면 · MVP 요청 · 컴포넌트 정리 · Figma 반영)
```

| 게이트 | 검사 대상 | 모드 | 명령 |
| --- | --- | --- | --- |
| 1 | Figma 레퍼런스 보드 · 컨셉별 레퍼런스 2건 이상 · 보드 7축 분석 | ⚠ 경고 | `npm run check:references` |
| 2 | 기획서 근거 · 화면 계약 | ⚠ 경고 | `npm run check:structure` |
| 2b | 컨셉 시안 (`design/02b-concepts/` 디자인용 HTML · `prototype/` 프로토타입 · Figma 시안은 스크립트가 읽지 못해 검사 대상 아님) · **메인 컨셉 선택** | ⚠ 경고 · 선택은 🔒 막음 | `node scripts/check-phase.mjs --phase concepts` |
| 3 | 디자인 규칙 확정 | 🔒 막음 | `npm run check:rules` |
| 4 | Figma 산출물 · 검수 | 🔒 막음 | `npm run check:screens` |

- 전체는 `npm run check`. 기본 출력은 미달 항목만이고, 통과 항목까지 보려면 `-- --verbose`
- **경고는 통과가 아니다.** 게이트 결과를 보고할 때 막음 건수와 경고 건수를 함께 적는다
- 탐색 단계는 순서를 바꿔도 된다 (시안 먼저, 근거 나중). 근거(게이트 1 · 2)는 메인 컨셉 선택 전까지 채운다
- **메인 컨셉 선택 직전에 레퍼런스 보드를 다시 읽어 `sources.json` 기록을 맞춘다.** 다시 읽지 않으면 게이트 1 이 옛 기록으로 통과한다
- 막는 지점은 두 곳이다: **메인 컨셉 선택** (`design/02b-concepts/concept-selection.md` 의 `status: selected` · `selected: A|B|C` — 1안 = A · 2안 = B · 3안 = C) 과 **규칙 확정** (`design-rules.md` 의 `status: confirmed`)
- **레퍼런스 정본은 Figma 레퍼런스 보드다** (2026-12-03 · 파일 `oWDrnexiwnDqEUn3Tg7gdT`). 레퍼런스는 사용자가 찾아서 주기도 하고 Claude 에게 찾아달라고도 한다. 누가 찾았든 컨셉별로 보드에 올리고, 분석은 보드의 컨셉별 "7축 분석"에 적는다. `analysis.md` 는 만들지 않는다
  - 게이트 1 통과 = 보드가 있고 컨셉(1안 · 2안 · 3안)별 레퍼런스가 2건 이상. PC 의 이미지 파일 수 · AS-IS 장수는 조건이 아니다
  - 스크립트는 Figma 를 읽지 못한다. 보드가 바뀌면 보드를 읽어 `design/01-references/sources.json` 의 `board` (fileKey · 7축 분석 노드 · 읽은 날)와 `figma` 항목(이미지별 노드 ID · 컨셉 · 출처)을 맞춘 뒤 `npm run check:references` 를 돌린다
- 레퍼런스는 무료 경로로만 모은다: 자체 자료(AS-IS) · 사용자가 승인한 `sources.json` 의 공개 페이지 캡처 · 사람이 넣은 수동 캡처. 유료 레퍼런스 DB(uibowl 등)는 쓰지 않는다. 캡처물은 분석용이며 시안에서 따라 그리지 않는다. 원본 이미지는 커밋하지 않는다 (`.gitignore`)
- 사용자가 "모르겠어요"라고 해도 멈추지 않는다. `scripts/default-tokens.md` 의 기본값을 적용하고 산출물에 가정 로그로 남긴다
- 폴더와 build-log 는 작업 위치를 안내한다. 완료 여부는 계약 · 실제 산출물 · 최신 검수 증거로 판단한다

## MVP 요청 (단위 요청)

화면 일부나 컴포넌트 하나인데 선택지가 갈리는 요청은 케이스 비교 3안을 만들어 선택받는다. 답이 하나로 분명하면 바로 수정한다.

- 케이스 비교는 그 부분만 그린다. 지금까지의 비교 자료는 `prototype/a-krds/` 아래 `lnb` · `fav` · `drawer` · `newwin` · `loading` · `login-visual` 에 있다
- **선택받기 전에는 디자인에 반영하지 않는다**
- 선택되면 그 안의 Figma 시안에 반영한다. 그 안의 프로토타입이 있으면 프로토타입과 디자인 시스템(`ds/`)에도 반영하고 둘을 대조한다. 그리고 `design/board.md` 에 한 줄(건 · 상태 · 선택안 · 날짜 · 비교 자료)을 적는다. 선택되지 않은 안은 지우지 않는다

## 작업별로 먼저 읽을 문서

| 작업 | 문서 |
| --- | --- |
| HTML 시안 · 프로토타입 | `docs/prototype-rules.md` · `docs/a11y.md` |
| Figma 노드 생성 · 수정 · 검수 | `docs/figma-rules.md` · `docs/figma-layout-safety.md` · `docs/figma-code-parity.md` |
| 산출물 위치 · 트러블슈팅 · 문서 목록 | `docs/harness-detail.md` |
| 하네스 설계 원칙 | `docs/harness-principles.md` |

## 에이전트 라우팅

에이전트 정의가 크므로(20~37KB) 직접 할 수 있는 작업은 띄우지 않고 한다.

| 요청 | 에이전트 | 슬래시 명령 |
| --- | --- | --- |
| 레퍼런스 수집 · 분석 | reference-collector · reference-analyzer | /collect-references · /analyze-references |
| 화면 계약 | structure-builder | /build-structure |
| 프로토타입 HTML (`prototype/` · 요청 시) | prototype-builder | /build-prototype |
| 디자인 규칙 | design-rules-generator | /generate-rules |
| Figma 정식 생성 | figma-builder | /create-figma |
| 최종 검증 | design-auditor | /audit-design |

- concept-designer(`/design-concepts`)는 예전 `02b-concepts/A · B · C` 계약용이라 쓰지 않는다
- snapshot-runner 는 사용자가 부르지 않는다. figma-builder 가 build-log 에 `snapshot: requested` 를 남기면 코디네이터가 띄운다

## 절대 원칙

- **메인 컨셉 선택(`concept-selection.md` `status: selected`) 없이 규칙 확정 단계 진입 금지 · 사용자 선택 없이 이 파일 작성 금지**
- **`design-rules.md` `status: confirmed` 없이 figma-builder 실행 금지** — 컨셉 시안 디자인 Figma 와 탐색용 Figma(시안 비교 · 리뷰)는 허용 (`docs/figma-rules.md`)
- **막는 게이트가 실패하면 다음 단계 진입 금지 · 사용자 승인 없이 다음 단계로 자동 진행 금지**
- **토큰은 primitive → semantic 2계층. semantic 에 값 직결 금지 · 컴포넌트와 화면은 semantic 토큰만 바인딩**
- **기획서·참고 자료에 없는 내용은 추가하지 않는다.**
  - **기획 내용은 문서에서만 판단한다.** 기획 원본 폴더는 `C:\Users\박민희\Desktop\클로드\3300.UI,UX 프로젝트` 다.
    - 예: `00. 보고자료/UIUX_개선프로젝트_착수보고.pptx`, `01. 기획 및 Action Plan/ALL#_ERP_화면유형별_UI템플릿_제안.pptx`
    - 그 밖에 같은 폴더의 ActionPlan · 기획안 · 의견접수 · 레퍼런스 보드 · 대시보드 샘플
    - 사용자가 직접 준 참고 자료(AS-IS 캡처 등)도 출처로 인정한다
  - `design/00-spec/`(screens.json · fixed-conditions.md 등)은 하네스가 만든 **요약**이라 출처가 아니다.
    - 위 문서에서 근거를 확인한 항목만 쓴다
    - `assumptions`와 문서에 근거 없는 항목은 사용자 확인 전에는 그리지 않는다
  - 그릴 수 있는 것: 위 문서·참고 자료에 근거가 있는 기능·영역·버튼·탭·문구·데이터 항목만
  - 더 나은 UX로 보여도 임의로 넣지 않고, 결과 보고에 '제안' 목록으로만 적는다
  - 문구도 같다: 새 카피·설명문을 지어내지 않고 출처의 표현을 쓴다
- **프로토타입이 있는 안은 HTML 프로토타입과 Figma 가 일치해야 한다 — 기준은 코드(`ds/tokens.json` · `prototype/{안}`)** (`docs/figma-code-parity.md`). 다르면 Figma 를 코드에 맞춘다. 프로토타입을 고치면 Figma 에도 반영한다
- **화면에 캐릭터 · 사진 이미지를 쓰지 않는다** (2026-12-03 · `design-rules.md` 14장 `image-slots: none`). **이미지는 생성하지 않는다. 아이콘도 그리지 않는다.** `design/assets/characters/` 에는 BI 로고 두 개만 있다 — `docs/figma-rules.md` 와 에이전트 지침의 이미지 슬롯 · §I 표 규칙은 이미지를 다시 쓰기로 할 때만 해당한다
- **디자인에 쓰는 모든 요소는 상업적 이용이 허용된 것만 쓴다** (저작권·라이선스 위반 금지)
  - 대상: 폰트 · 아이콘 · 이미지 · 일러스트 · 템플릿 · UI 키트 · 코드 라이브러리 · 문구
  - 라이선스를 확인할 수 없거나 비상업·개인용 한정이면 쓰지 않고 사용자에게 묻는다
  - 레퍼런스 캡처 속 로고 · 그래픽 · 일러스트 · 고유 문구는 시안에 옮기지 않는다 (패턴 분석에만 쓴다)
  - 새 외부 요소를 들여오면 이름 · 출처 · 라이선스를 NOTICE.md 에 적는다
- **Figma 파일은 사용자가 만든 것만 사용한다** (에이전트가 새 파일 생성 금지)
- **각 에이전트는 자기 담당 폴더 외 편집 금지**

## 아직 안 고친 것 (2026-12-03)

- 게이트 3 (`verify-design-rules.mjs`) 은 아직 `design-rules.md` 안의 값과 A~I 섹션을 검사한다. "값은 tokens.json 을 가리킨다"에 맞춰 고쳐야 한다
- 프로토타입 ↔ Figma 자동 대조(`check:parity`)는 1안만 된다. 2안 · 3안은 대조 목록(`scripts/figma-parity.map.json`)이 없고, 요청이 있을 때만 만든다
- 케이스 비교 폴더는 `prototype/a-krds/` 아래 그대로 있다 (프로토타입 목차 · manifest · tokens.json 이 그 경로를 가리켜서 옮기지 않음)
