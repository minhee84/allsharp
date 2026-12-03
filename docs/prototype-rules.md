# HTML 프로토타입 규칙

> 2026-12-03 에 `CLAUDE.md` 에서 옮겨 온 내용이다. 문구는 그대로다. `CLAUDE.md` 는 매 대화마다 읽히므로 해당 작업을 할 때만 읽도록 나눴다.

컨셉 시안과 프로토타입(`prototype/{문자}-{설명}/`)을 만들거나 고칠 때 먼저 읽는다. 웹표준 · 웹접근성 상세는 `docs/a11y.md`.

- **HTML 프로토타입은 `prototype/{안}/` 에만 두고, 그 폴더만 압축해도 열리게 만든다** (폴더 밖 경로 · CDN 등 외부 요청 금지 · `file://` 로 동작)
- **HTML 프로토타입 글꼴은 Pretendard GOV 굵기별 정적 subset(400·500·600·700)을 먼저, 가변 폰트는 대체용으로만** — 순서는 `ds/tokens.json` 의 `base.font.family` 에서 정한다 (작은 글자 선명도)
- **HTML 프로토타입의 SVG 는 파일이 아니라 CSS 코드로 쓴다** — URL 인코딩한 `url("data:image/svg+xml,…")` 를 `assets/svg.css` 에 (단색 아이콘은 mask-image + currentColor). `.svg` 파일 · `<img src="*.svg">` · JS 주입(아이콘 스크립트 · `createIcons`) 금지. 하위 탐색 폴더도 같다 (폴더 안 `svg.css`)
- **HTML 시안 · 프로토타입은 웹표준 · 웹접근성을 지킨다** — KWCAG 2.2 · WCAG 2.2 AA · WAI-ARIA 1.2 (기준과 폼 · 필드 메시지 · 알림 · 포커스 규칙은 `docs/a11y.md`). `npm run check:prototype` 의 웹표준 · 접근성 항목(정적 + axe-core) 통과 + 수동 체크리스트 결과 보고 없이 완료 보고 금지
- **HTML 프로토타입은 처음 열었을 때 오류 표시 상태가 보이면 안 된다** — 입력 기본값은 유효한 값으로 둔다. 근무기준(`work-standard.html`) 초과근무 한도의 분 입력(주 · 월 · 연 한도 분)은 모두 `value="00"` (`75` 처럼 60 이상 값 금지 → 오류 표시됨). 고칠 때는 생성 파일이 아니라 원본 `prototype/_build/a-krds/src/pages/` 를 고친다 (빌드하면 원본 값으로 되돌아감)
- **HTML 프로토타입은 디자인시스템 · 스토리북의 원재료로 만든다** — 토큰은 `--allsharp-*` (base + theme 세트, `ds/tokens.json` 원본), 반복 패턴은 `data-ds` 경계 + `ds/components.json`, tokens.css 밖 색 리터럴 · 인라인 style 금지 (근거: allsharp-v2 디자인시스템 자동화 워크플로우 슬라이드)
- **컴포넌트를 만들 때는 상태 케이스를 모두 만들고, 각 케이스에 상태명을 텍스트로 적는다** — HTML 시안 · preview.html 의 컴포넌트 목록도 같다 (상태별 케이스 + 상태명 캡션). 상세는 `docs/figma-rules.md`
