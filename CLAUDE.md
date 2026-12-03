# 올샵 UI·UX 리뉴얼 프로젝트 (ALL# 2.0)

**응답 언어: 사용자에게 보여주는 모든 출력(보고·질문·요약·산출물 문서)은 한국어로 쓴다.** 코드·파일명·명령어는 원문 그대로 둔다.

이 파일은 **올샵 프로젝트의 설정**만 적는다. 흐름(요청 분류 · 프로젝트 흐름 · MVP 흐름)과 고정 기준 3가지(웹표준 · 웹접근성 · UX 최적화)는 `design-workflow` 스킬이 기본이다. 디자인 요청을 받으면 그 스킬을 먼저 따른다.

## 프로젝트 카드

| 항목 | 내용 |
| --- | --- |
| 대상 | ALL# 2.0 ERP 데스크톱 (1920×1080, 최소 1280) |
| 실행 환경 | Claude Code 전용 (`.claude/agents` · `.claude/skills`) |
| 현재 단계 | 3 컨셉 시안 ~ 4 메인 컨셉 선택 사이 (2026-12-03) |
| 화면 목록 | `design/00-spec/screens.json` — 로그인 · 01 홈 (P0) · 02 인사현황 (P1) · 03 근무기준설정 (P5), **컨셉 확정 후 늘어날 예정** |
| 고정 조건 | `design/00-spec/fixed-conditions.md` |
| 근거 자료 | `design/00-spec/local-sources.json` (기획서 · 마이크로인터랙션 예제 · 대시보드 샘플 · 화면 템플릿) |
| 결정 기록 | `design/board.md` (선택 보드). "보드"라고만 하면 Figma 레퍼런스 보드를 뜻한다 |

## 프로젝트 설정 (기본과 다른 점)

- **가이드라인: KRDS** (디지털 정부서비스 UI/UX 가이드라인, krds.go.kr) — 고정 기준 3가지에 더해 이 프로젝트에 적용한다
  - 컴포넌트 배치 · 형식 · 동작을 정하기 전에 krds.go.kr 해당 컴포넌트 페이지를 먼저 읽고, 결과 보고에 근거 문구와 페이지를 인용한다 (예: 토스트 `component_12_05.html`, 표 `component_04_11.html`)
  - KRDS 와 다르게 제안할 때는 다른 점과 이유를 따로 적는다
  - "기준 점검" 표에 KRDS 행을 넣는다. 확인 못 한 항목은 "확인 못 함"으로 적는다. 화면 모양만 보고 안을 내지 않는다
- **컨셉 시안: 3안** — `prototype/a-krds` · `b-commercial-erp` · `c-global-erp`. 세 안의 차이는 `design/00-spec/concept-matrix.json` 값뿐이고, 같은 구조 · 같은 데이터 · 같은 색을 쓴다
- **시안 정본: `prototype/{문자}-{설명}/`** — `design/02b-concepts/` 에는 비교 문서와 `concept-selection.md` 만 둔다
- **요구사항 단계 = 기획서** (2026-12-02) — screens.md · flows.md 를 만들지 않고 `local-sources.json` 의 `planning_docs` 를 근거로 쓴다: ActionPlan · 화면 템플릿 wireframe-site · 화면유형별 UI템플릿 제안 · 대시보드 샘플 · 인사정보등록 화면배치 제안 5안 (원본은 네트워크 `\\192.168.10.5\올샵_개발\3300.UI,UX 프로젝트`, 없으면 바탕화면 사본). 이 단계 산출물은 게이트 4가 읽는 `design/02-structure/screen-contract.json` 하나
  - **제안 문서(UI템플릿 제안 · 화면배치 제안 5안)는 확정이 아니다** — 확정 사항처럼 옮기지 않는다
- **화면 목록에 없는 화면** — `screens.json` 에 없는 화면을 디자인하게 되면 만들기 전에 "화면 목록에 넣을까요?" 를 사용자에게 묻는다. 넣으면 screens.json 에 추가하고, Figma 원본이 있는 안은 `ds/tokens.json` `$metadata.sourceFrames` 에 화면 id → Figma 노드 ID(없으면 `pending` 사유)를 적는다 — `check:prototype` 이 두 목록을 대조 (빠지면 실패)
- **시안 리뷰: 각 Figma 파일의 "00 컨셉" 페이지**
- **디자인 값의 기준: `prototype/{메인 컨셉}/ds/tokens.json`** — `design/03-design-rules/design-rules.md` 는 확정 상태(`status`)와 규칙을 적고, 값은 tokens.json 을 가리킨다
- **기준 화면: 데스크톱** — ⚠️ 게이트 3·4 검사 스크립트는 아직 원본의 모바일 390×844 기준이다 (NOTICE.md)

## 흐름과 게이트

```
[탐색 · 경고만]  1 컨셉 방향 정하기 → 2 컨셉별 레퍼런스 (Figma 보드 · 7축 분석) → 3 컨셉 시안 (HTML 프로토타입 3안) → 4 메인 컨셉 선택 🔒
[확정 · 막음]    5 규칙 확정 🔒 → 6 확정 후 작업 (나머지 화면 · MVP 요청 · 컴포넌트 정리 · Figma 반영)
```

| 게이트 | 검사 대상 | 모드 | 명령 |
| --- | --- | --- | --- |
| 1 | Figma 레퍼런스 보드 · 컨셉별 레퍼런스 2건 이상 · 보드 7축 분석 | ⚠ 경고 | `npm run check:references` |
| 2 | 기획서 근거 · 화면 계약 | ⚠ 경고 | `npm run check:structure` |
| 2b | 컨셉 시안 (`prototype/`) · **메인 컨셉 선택** | ⚠ 경고 · 선택은 🔒 막음 | `node scripts/check-phase.mjs --phase concepts` |
| 3 | 디자인 규칙 확정 | 🔒 막음 | `npm run check:rules` |
| 4 | Figma 산출물 · 검수 | 🔒 막음 | `npm run check:screens` |

- 전체는 `npm run check`. 기본 출력은 미달 항목만이고, 통과 항목까지 보려면 `-- --verbose`
- **경고는 통과가 아니다.** 게이트 결과를 보고할 때 막음 건수와 경고 건수를 함께 적는다
- 탐색 단계는 순서를 바꿔도 된다 (시안 먼저, 근거 나중). 근거(게이트 1 · 2)는 메인 컨셉 선택 전까지 채운다
- **메인 컨셉 선택 직전에 레퍼런스 보드를 다시 읽어 `sources.json` 기록을 맞춘다.** 다시 읽지 않으면 게이트 1 이 옛 기록으로 통과한다
- 막는 지점은 두 곳이다: **메인 컨셉 선택** (`design/02b-concepts/concept-selection.md` 의 `status: selected` · `selected: A|B|C`) 과 **규칙 확정** (`design-rules.md` 의 `status: confirmed`)
- **레퍼런스 정본은 Figma 레퍼런스 보드다** (2026-12-03 · 파일 `oWDrnexiwnDqEUn3Tg7gdT`). 레퍼런스는 사용자가 찾아서 주기도 하고 Claude 에게 찾아달라고도 한다. 누가 찾았든 컨셉별로 보드에 올리고, 분석은 보드의 컨셉별 "7축 분석"에 적는다. `analysis.md` 는 만들지 않는다
  - 게이트 1 통과 = 보드가 있고 컨셉(A·B·C)별 레퍼런스가 2건 이상. PC 의 이미지 파일 수 · AS-IS 장수는 조건이 아니다
  - 스크립트는 Figma 를 읽지 못한다. 보드가 바뀌면 보드를 읽어 `design/01-references/sources.json` 의 `board` (fileKey · 7축 분석 노드 · 읽은 날)와 `figma` 항목(이미지별 노드 ID · 컨셉 · 출처)을 맞춘 뒤 `npm run check:references` 를 돌린다
- 레퍼런스는 무료 경로로만 모은다: 자체 자료(AS-IS) · 사용자가 승인한 `sources.json` 의 공개 페이지 캡처 · 사람이 넣은 수동 캡처. 유료 레퍼런스 DB(uibowl 등)는 쓰지 않는다. 캡처물은 분석용이며 시안에서 따라 그리지 않는다. 원본 이미지는 커밋하지 않는다 (`.gitignore`)
- 사용자가 "모르겠어요"라고 해도 멈추지 않는다. `scripts/default-tokens.md` 의 기본값을 적용하고 산출물에 가정 로그로 남긴다
- 폴더와 build-log 는 작업 위치를 안내한다. 완료 여부는 계약 · 실제 산출물 · 최신 검수 증거로 판단한다

## MVP 요청 (단위 요청)

화면 일부나 컴포넌트 하나인데 선택지가 갈리는 요청은 케이스 비교 3안을 만들어 선택받는다. 답이 하나로 분명하면 바로 수정한다.

- 케이스 비교는 그 부분만 그린다. 지금까지의 비교 자료는 `prototype/a-krds/` 아래 `lnb` · `fav` · `drawer` · `newwin` · `loading` · `login-visual` 에 있다
- **선택받기 전에는 메인에 반영하지 않는다**
- 선택되면 프로토타입 → 디자인 시스템(`ds/`) → Figma 순서로 반영하고, `design/board.md` 에 한 줄(건 · 상태 · 선택안 · 날짜 · 비교 자료)을 적는다. 선택되지 않은 안은 지우지 않는다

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
| 컨셉 시안 · 프로토타입 (`prototype/`) | prototype-builder | /build-prototype |
| 디자인 규칙 | design-rules-generator | /generate-rules |
| Figma 정식 생성 | figma-builder | /create-figma |
| 최종 검증 | design-auditor | /audit-design |

- concept-designer(`/design-concepts`)는 예전 `02b-concepts/A · B · C` 계약용이라 쓰지 않는다
- snapshot-runner 는 사용자가 부르지 않는다. figma-builder 가 build-log 에 `snapshot: requested` 를 남기면 코디네이터가 띄운다

## 절대 원칙

- **메인 컨셉 선택(`concept-selection.md` `status: selected`) 없이 규칙 확정 단계 진입 금지 · 사용자 선택 없이 이 파일 작성 금지**
- **`design-rules.md` `status: confirmed` 없이 figma-builder 실행 금지** — 탐색용 Figma(시안 비교 · 리뷰)는 허용 (`docs/figma-rules.md`)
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
- **메인 컨셉의 HTML 프로토타입과 Figma 는 일치해야 한다 — 기준은 코드(`ds/tokens.json` · `prototype/a-krds`)** (`docs/figma-code-parity.md`). 다르면 Figma 를 코드에 맞춘다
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
- 게이트 3 · 4 의 모바일 390×844 기준
- 케이스 비교 폴더는 `prototype/a-krds/` 아래 그대로 있다 (프로토타입 목차 · manifest · tokens.json 이 그 경로를 가리켜서 옮기지 않음)
