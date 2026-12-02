# design-flow-harness

디자이너가 AI와 일관되게 일하기 위한 4단계 파이프라인.
실행 환경: **Claude Code 전용** (`.claude/agents` · `.claude/skills`).
대상: ALL# 2.0 ERP 데스크톱 (1920×1080, 최소 1280). ⚠️ Phase 3·4 검사 스크립트는 아직 원본의 모바일 390×844 기준이다 (NOTICE.md).

레퍼런스 수집부터 Figma 화면 생성까지, 매 단계 게이트를 통과하며 진행한다.
자연어로도, 슬래시 명령으로도 동작한다.

**응답 언어: 사용자에게 보여주는 모든 출력(보고·질문·요약·산출물 문서)은 한국어로 쓴다.** 코드·파일명·명령어는 원문 그대로 둔다.

---

## 6가지 원칙

### 1. 레퍼런스 없이 시작하지 않는다

Phase 1의 analysis.md 없이는 Phase 2로 갈 수 없다.
근거 없는 화면 구조는 만들지 않는다.

레퍼런스는 무료 경로로만 모은다: 자체 자료(AS-IS) · 사용자가 승인한 `sources.json` 의 공개 페이지 캡처 · 사람이 넣은 수동 캡처.
유료 레퍼런스 DB(uibowl 등)는 쓰지 않는다. 캡처물은 분석용이며 시안에서 따라 그리지 않는다.
레퍼런스 원본 이미지는 커밋하지 않는다 (`.gitignore`).

### 2. 규칙이 확정되지 않으면 Figma에 손대지 않는다

design/03-design-rules/design-rules.md 상단 `status: confirmed` 없이는
figma-builder가 절대 실행되지 않는다. 이 파일이 규칙 SSOT다.

규칙 안의 토큰은 primitive(값) → semantic(의도) 2계층으로 적는다.
색상·간격·radius·size 가 대상이며, 타이포는 role 기반 텍스트 스타일을 쓴다.
화면에 들어갈 이미지는 §I 표에 "어느 슬롯에 라이브러리의 어느 파일"로 적는다.
이미지는 생성하지 않는다 — `design/assets/characters/` 에 있는 파일만 쓴다.
아이콘도 그리지 않는다 — lucide 이름을 적고 CDN 에서 받는다.

### 3. 각 단계 게이트를 통과해야 다음으로

4개 Phase 사이에 게이트 4개. 각 게이트는 3중 확인:

- 스크립트 자동 검증
- 에이전트 자체 판단
- 사용자 승인

하나라도 실패하면 다음 Phase 진입 금지.

### 4. 기본값이 항상 있다

사용자가 "모르겠어요"라고 해도 진행이 멈추지 않는다.
scripts/default-tokens.md의 기본값을 적용하고 산출물에 가정 로그로 남긴다.

### 5. 산출물이 곧 상태다

각 Phase의 진행 상황은 design/ 폴더가 자체적으로 알려준다.
세션이 끊겨도 폴더만 있으면 다음부터 이어갈 수 있다.
"어디까지 했지?"를 물어볼 필요가 없다.

### 6. 자연어로도, 명령어로도 동작한다

"레퍼런스 뽑아줘" (자연어) = `/collect-references` (슬래시)
사용자 편의에 따라 선택. 결과는 동일한 에이전트가 실행.

---

## 표준 워크플로

```
Phase 1  · 레퍼런스            → 게이트 1 →
Phase 2  · 화면 구조 = 기획서    → 게이트 2 →
Phase 2b · 컨셉 시안 3안 (HTML) → 게이트 2b (사용자가 1안 선택) →
Phase 3  · 디자인 규칙 (선택안)  → 게이트 3 →
Phase 4  · Figma 생성 (선택안만) → 게이트 4 → 🎉 완료
            (tokens → components → screens)

프로토타입 (요청 시에만) · html: 2b 이후 어느 안이든 · figma: Phase 4 이후 선택안
```

- **게이트 2 · 화면 구조는 기획서로 대체한다** (2026-12-02). screens.md · flows.md 를 만들지 않고 `design/00-spec/local-sources.json` 의 `planning_docs` 를 근거로 쓴다: ActionPlan · 화면 템플릿 wireframe-site · 화면유형별 UI템플릿 제안 · 대시보드 샘플 · 인사정보등록 화면배치 제안 5안 (원본은 네트워크 `\\192.168.10.5\올샵_개발\3300.UI,UX 프로젝트`, 없으면 바탕화면 사본). Phase 2 산출물은 게이트 4가 읽는 `screen-contract.json` 하나
  - **제안 문서(UI템플릿 제안 · 화면배치 제안 5안)는 확정이 아니다** — 확정 사항처럼 옮기지 않는다
- 화면 목록 기준은 `design/00-spec/screens.json`: 지금은 로그인 · 01 홈 (P0) · 02 인사현황(재직기준일) (P1) · 03 근무기준설정 (P5) 4개, **컨셉 확정 후 늘어날 예정** — 템플릿 코드는 화면템플릿 와이어프레임(wireframe-site) 기준
  - **screens.json 에 없는 화면을 디자인하게 되면 만들기 전에 "화면 목록에 넣을까요?" 를 사용자에게 묻는다.** 넣으면 screens.json 에 추가하고, Figma 원본이 있는 안은 `ds/tokens.json` `$metadata.sourceFrames` 에 화면 id → Figma 노드 ID(없으면 `pending` 사유)를 적는다 — `check:prototype` 이 두 목록을 대조 (빠지면 실패)
- 컨셉 3안의 차이는 `design/00-spec/concept-matrix.json` 값뿐. 세 안은 같은 구조·같은 데이터·같은 색
- 고정 조건은 `design/00-spec/fixed-conditions.md`, 프로젝트 참고 자료(기획 · 마이크로인터랙션 예제 · 대시보드 샘플 · 화면 템플릿)는 `design/00-spec/local-sources.json`

각 게이트 통과 없이는 다음 Phase 진입 불가.

---

## 에이전트 라우팅

| 요청 유형     | 자연어 예시                                  | 에이전트               | 슬래시 명령         |
| ------------- | -------------------------------------------- | ---------------------- | ------------------- |
| 레퍼런스 수집 | "레퍼런스 뽑아줘", "경쟁사 분석"             | reference-collector    | /collect-references |
| 레퍼런스 분석 | "분석해줘", "패턴 뽑아줘"                    | reference-analyzer     | /analyze-references |
| 화면 구조     | "화면 구조 짜줘", "화면 목록"                | structure-builder      | /build-structure    |
| 컨셉 시안     | "컨셉 시안 만들어줘", "3안 만들어줘"         | concept-designer       | /design-concepts    |
| 디자인 규칙   | "규칙 만들어줘", "디자인 시스템"             | design-rules-generator | /generate-rules     |
| Figma 생성    | "Figma 화면 만들어줘"                        | figma-builder          | /create-figma       |
| 최종 검증     | "검증해줘", "audit"                          | design-auditor         | /audit-design       |
| 프로토타입    | "프로토타입 만들어줘" (요청 시에만)          | prototype-builder      | /build-prototype    |
| 스냅샷 추출   | (자연어 없음 · 코디네이터가 백그라운드 기동) | snapshot-runner        | (없음)              |

snapshot-runner 는 사용자가 직접 부르는 에이전트가 아니다. figma-builder 가 build-log 에
`snapshot: requested` 를 남기면 코디네이터가 띄운다.

---

## 산출물 구조

```
design/
├── 01-references/         ← Phase 1
│   ├── raw/               (스크린샷 3개+)
│   └── analysis.md        (분석 + 패턴 통합)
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

---

## 절대 원칙

- **design-rules.md `status: confirmed` 없이 figma-builder 실행 금지**
- **토큰은 primitive → semantic 2계층. semantic 에 값 직결 금지**
- **컴포넌트·화면은 semantic 토큰만 바인딩** (primitive 직접 사용 금지)
- **Phase 순서 건너뛰기 금지** (1 → 2 → 2b → 3 → 4 순차)
- **concept-selection.md (`status: selected`) 없이 Phase 3 진입 금지 · 사용자 선택 없이 이 파일 작성 금지**
- **프로토타입은 사용자가 요청할 때만 만든다**
- **HTML 프로토타입은 `prototype/{안}/` 에만 두고, 그 폴더만 압축해도 열리게 만든다** (폴더 밖 경로 · CDN 등 외부 요청 금지 · `file://` 로 동작)
- **HTML 프로토타입 글꼴은 Pretendard GOV 굵기별 정적 subset(400·500·600·700)을 먼저, 가변 폰트는 대체용으로만** — 순서는 `ds/tokens.json` 의 `base.font.family` 에서 정한다 (작은 글자 선명도)
- **HTML 프로토타입의 SVG 는 파일이 아니라 CSS 코드로 쓴다** — URL 인코딩한 `url("data:image/svg+xml,…")` 를 `assets/svg.css` 에 (단색 아이콘은 mask-image + currentColor). `.svg` 파일 · `<img src="*.svg">` · JS 주입(아이콘 스크립트 · `createIcons`) 금지. 하위 탐색 폴더도 같다 (폴더 안 `svg.css`)
- **모든 디자인 작업(HTML · Figma · 개선안 · 케이스 비교)은 KRDS · 웹표준 · 웹접근성 · UX 기준을 먼저 확인하고, 결과 보고에 "기준 점검" 표를 붙인다** — 상세는 상위 `../CLAUDE.md` "디자인 품질 기준"
  - KRDS: 컴포넌트를 정하기 전에 krds.go.kr 해당 페이지를 읽고 근거 문구 인용 · 다르게 제안하면 이유 명시
  - 접근성: 텍스트 대비 4.5:1 · 비텍스트 3:1 · 키보드/포커스 · 클릭 영역 · 색만으로 의미 전달 금지 · 스크린리더 이름
  - 확인 못 한 항목은 "확인 못 함"으로 적는다. 화면 모양만 보고 안을 내지 않는다
- **HTML 시안 · 프로토타입은 웹표준 · 웹접근성을 지킨다** — KWCAG 2.2 · WCAG 2.2 AA · WAI-ARIA 1.2 (기준과 폼 · 필드 메시지 · 알림 · 포커스 규칙은 `docs/a11y.md`). `npm run check:prototype` 의 웹표준 · 접근성 항목(정적 + axe-core) 통과 + 수동 체크리스트 결과 보고 없이 완료 보고 금지
- **HTML 프로토타입은 처음 열었을 때 오류 표시 상태가 보이면 안 된다** — 입력 기본값은 유효한 값으로 둔다. 근무기준(`work-standard.html`) 초과근무 한도의 분 입력(주 · 월 · 연 한도 분)은 모두 `value="00"` (`75` 처럼 60 이상 값 금지 → 오류 표시됨). 고칠 때는 생성 파일이 아니라 원본 `prototype/_build/a-krds/src/pages/` 를 고친다 (빌드하면 원본 값으로 되돌아감)
- **HTML 프로토타입은 디자인시스템 · 스토리북의 원재료로 만든다** — 토큰은 `--allsharp-*` (base + theme 세트, `ds/tokens.json` 원본), 반복 패턴은 `data-ds` 경계 + `ds/components.json`, tokens.css 밖 색 리터럴 · 인라인 style 금지 (근거: allsharp-v2 디자인시스템 자동화 워크플로우 슬라이드)
- **게이트 실패 시 다음 Phase 진입 금지**
- **design/03-design-rules/design-rules.md 는 유일한 규칙 SSOT**
- **Figma 파일은 사용자가 만든 것만 사용한다** (에이전트가 새 파일 생성 금지)
- **snapshot 은 scripts/figma-snapshot.js 로만 추출한다** (추출 코드 즉흥 작성 금지 · 경량화는 스크립트의 `__PROFILE__=docs` 만)
- **snapshot 추출은 snapshot-runner 가 백그라운드로 한다.** figma-builder 는 lint 0건이면 요청만 남기고 다음 STAGE 로 간다. audit 전에는 세 페이지 스냅샷 전부 PASS 필수
- **토큰 문서 프레임은 scripts/figma-token-docs.js 로만 그린다** (규격은 docs/token-docs-spec.md · 즉흥 작성 금지)
- **컴포넌트 문서 페이지(`02b Component Docs`)는 scripts/figma-component-docs.js 로만 그린다** (규격은 docs/component-docs-spec.md · 원본 세트는 `02 Components` 최상위에 두고 문서에는 인스턴스만 · 스냅샷 대상 아님)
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
- **디자인에 쓰는 모든 요소는 상업적 이용이 허용된 것만 쓴다** (저작권·라이선스 위반 금지)
  - 대상: 폰트 · 아이콘 · 이미지 · 일러스트 · 템플릿 · UI 키트 · 코드 라이브러리 · 문구
  - 라이선스를 확인할 수 없거나 비상업·개인용 한정이면 쓰지 않고 사용자에게 묻는다
  - 레퍼런스 캡처 속 로고 · 그래픽 · 일러스트 · 고유 문구는 시안에 옮기지 않는다 (패턴 분석에만 쓴다)
  - 새 외부 요소를 들여오면 이름 · 출처 · 라이선스를 NOTICE.md 에 적는다
- **각 에이전트는 자기 담당 폴더 외 편집 금지**
- **사용자 승인 없이 다음 Phase로 자동 진행 금지**

---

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

---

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

---

## 진행 상태 확인

폴더와 build-log는 작업 위치를 안내한다. 완료 여부는 계약·실제 산출물·최신 검수 증거로 판단한다.
폴더 존재나 ✅ 로그만으로 완료를 선언하지 않는다.

```bash
# 현재 어디까지 왔는지
ls design/

# 각 Phase 게이트 통과 여부
node scripts/check-phase.mjs
```

---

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

---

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
