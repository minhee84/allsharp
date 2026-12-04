# 코드 ↔ Figma 일치 규칙

> 1안(a-krds) HTML 프로토타입과 Figma 파일(wDJDQTBnDTp5gKcqx7Yo86)이 따로 바뀌어 기준이 갈라지는 것을 막는다.
> 배경: 2026-11 `Kbd` 칩이 Figma 는 둥글기 4px · 높이 20, 코드는 2px · 18 로 따로 놀았는데 아무 검사도 잡지 못했다.

## 1. 기준은 코드다

- 토큰 원본은 `prototype/a-krds/ds/tokens.json`, 화면·컴포넌트 원본은 `prototype/a-krds` (빌드 원본 `prototype/_build/a-krds/src`).
- 둘이 다르면 **Figma 를 코드에 맞춘다.** 코드를 바꿔야 할 이유가 있으면(토큰을 빠뜨린 버그 등) 코드를 먼저 고치고 다시 대조한다.
- **예외 — 코드 토큰이 낡은 경우:** 코드 토큰 설명에 '추정 · 확인 필요'가 적혀 있거나, Figma 에 더 나중의 '확정' 기록(보관용 페이지 '확정 · …' 섹션 · 변수 설명)이 있으면 사용처를 확인한 뒤 코드 쪽을 고칠 수 있다. 원칙을 기계적으로 적용해 Figma 의 확정 결정을 덮어쓰지 않기 위해서다. 이때는 무엇을 왜 코드 쪽에서 고쳤는지 보고한다.
  - 사례 (2026-11-29): `nav/selected-bg` — Figma 는 A안 소프트 필 확정 때 `nav/item-selected-bg`(메뉴 선택 면)와 `nav/selected-bg`(흰 면)로 나눴는데 코드는 옛 이름에 연파랑을 두고 있었다 → 코드에 `nav/item-selected-bg` 추가, LNB 사용처 이동 (화면 변화 없음). `status/danger-bg` 다크 — 코드 값이 '추정'이었다 → Figma 값으로.
- 코드나 Figma 중 한쪽만 바꾸고 끝내지 않는다. 컴포넌트를 바꾸는 작업은 **대조 PASS 까지가 한 작업**이다.

## 2. 대조 절차

```bash
npm run parity:emit      # 코드 쪽 값 측정 → prototype/_build/a-krds/parity/expected.json · figma-run.js
# Figma: figma-run.js 내용을 use_figma 로 그대로 실행 → 돌려받은 JSON 을 parity/figma-result.json 에 저장
npm run check:parity     # 판정. 불일치 · 기대값이 낡음(코드가 바뀐 뒤 Figma 를 다시 안 잼) → FAIL
```

- 대조 목록: `scripts/figma-parity.map.json` — 코드 선택자(또는 샘플 HTML) ↔ Figma 노드 ID(+ 자식 레이어 이름).
- **코드와 짝이 있는 Figma 컴포넌트를 새로 만들거나 고치면 이 목록에 넣는다.** 목록에 없으면 검사도 없다.
- Figma 자식 레이어 이름은 대조 주소다. 이름을 바꾸면 목록도 같이 바꾼다.

## 3. 무엇을 어떻게 비교하나

| 항목 | 코드 (브라우저 실측) | Figma | 허용 |
| --- | --- | --- | --- |
| 토큰 색 · 수치 | `ds/tokens.json` (light = base + theme/trust-blue · dark = + mode/dark + theme/trust-blue/dark) | 변수 `semantic` Light/Dark (별칭은 끝까지 따라감 · theme 컬렉션은 A. Trust Blue) | 색 채널 ±1 · 수치 0 |
| 폭 · 높이 | border-box | 노드 크기 | ±0.5 |
| 안쪽 여백 | padding **+ border** | padding | ±0.5 |
| 테두리 | border-width (변별) — 투명 테두리(transparent)는 0 | stroke weight (변별) · `strokesIncludedInLayout=false` · `strokeAlign=INSIDE` | 0 |
| 둥글기 | border-radius | 모서리 반경 | 0 |
| 자식 간격 | 첫 두 자식 사이 거리 | itemSpacing | ±0.5 |
| 글자 | font-size · line-height | 첫 텍스트의 크기 · 줄 높이 | 0 · ±0.5 |
| 글자 굵기 (`weight`) | font-weight | 첫 텍스트의 글꼴 스타일 (Regular 400 · Medium 500 · SemiBold 600 · Bold 700) | 0 |
| 일정 점 (`dot`) | 절대 위치 `::after` 의 크기 · 요소 가운데에서의 거리 | 이름이 `Event` 로 시작하는 원 · 삼각형 · 사각형(종류별 모양 · 2026-12-04)의 크기 · 노드 가운데에서의 거리 | 크기 0 · 위치 ±0.5 |
| 선택 테두리 (`ring`) | 안쪽 `box-shadow` 의 퍼짐 값 | stroke weight · `strokeAlign=INSIDE` | 0 |
| 포커스 표시 (`focus`) | `outline` 두께 · `outline-offset` | 그림자 2겹: 안쪽 퍼짐 = 간격, 바깥 퍼짐 − 안쪽 퍼짐 = 두께 (안쪽 겹 = `bg/surface`, 바깥 겹 = `border/focus`) | 0 |

- 항목에 `viewport` 를 적으면 그 화면 폭에서 잰다 (예: 최소 1280 에서만 나오는 좁은 M 배치). `setup: "cal-focus:날짜"` 는 그 날짜를 고른 뒤 키보드 포커스를 준 상태다.

- **안쪽 여백 = 코드 padding + border.** Figma 는 `strokesIncludedInLayout=false` (figma-layout-safety.md §2)라 테두리를 여백 안쪽에 그린다. 코드는 테두리가 여백 바깥에 붙는다. 그래서 테두리 1px 인 요소의 Figma 여백은 코드보다 1 크다 (예: Kbd 좌우 9 = space/2 8 + 1). 이 값은 토큰이 없으므로 숫자로 넣고 컴포넌트 설명에 이유를 적는다.
- **투명 테두리는 그리지 않고 여백에만 넣는다.** 코드의 `border: 1px solid transparent`(예: Button Primary · Ghost)는 자리만 차지한다. Figma 는 페인트 투명도를 쓰지 않으므로(figma-layout-safety.md §5) 테두리 없이 여백을 코드 padding + 1 로 둔다 (예: Button 좌우 13 = space/3 12 + 1). 대조는 테두리 0 · 여백 13 으로 본다.
- **글자에 맞춰 늘어나는 요소(칩 등)는 폭을 비교하지 않는다.** 브라우저와 Figma 의 글자 폭이 소수점 단위로 달라서다 (예: "Esc" 코드 19.13 · Figma 20). 높이 · 여백 · 테두리 · 둥글기 · 글자로 비교한다.
- **Figma 구조는 코드 DOM 을 따른다.** 코드에서 형제인 요소를 Figma 에서 한 프레임에 묶지 않는다 (여백을 1:1 로 비교할 수 없게 된다). 예: 메뉴 검색 팝업 = 결과 수 줄 · 최근 검색어 머리글 · listbox · 키보드 안내.
- 코드에서 줄 높이를 지정하지 않아 부모 값을 물려받으면 실측값이 토큰과 달라진다. 이때는 코드에 토큰(`--allsharp-font-*-line`)을 지정해 고친다 (Figma 텍스트 스타일과 맞아진다).
- Figma 변수에 없는 코드 토큰(`font/*` · `size/*` 등)은 실패로 보지 않고 개수만 알린다. 글자 토큰은 Figma 텍스트 스타일 쪽에서 위 '글자' 비교로 확인한다.
