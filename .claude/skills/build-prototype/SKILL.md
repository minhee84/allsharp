---
name: build-prototype
description: 컨셉 시안 · 프로토타입 생성 (2026-12-03 부터 컨셉 시안의 정본은 prototype/{문자}-{설명}/ 의 HTML 프로토타입). html = 컨셉 시안(A·B·C)에 화면 이동과 마이크로인터랙션 연결, figma = 확정안 Figma 화면에 흐름 연결.
argument-hint: [html|figma|both] [A|B|C|A-krds|C-global-erp|selected]
context: fork
agent: prototype-builder
background: false
---

# /build-prototype

**요청**: $ARGUMENTS

> `prototype-builder` 서브에이전트에서 실행된다. 규칙은 `.claude/agents/prototype-builder.md`.

## 인자

- 형태: `html` (기본) · `figma` · `both`
- 대상: `A` · `B` · `C` · `selected` (기본 — concept-selection.md 의 선택안), 또는 `design/02b-concepts/` 의 탐색 시안 폴더 이름 (`A-krds` · `C-global-erp`)

`figma` 는 확정 컨셉의 Phase 4 Figma 화면이 있어야 한다.

## 산출물

- html: `prototype/{안 소문자}/` (저장소 최상위 · 시작: login.html) — 폴더 하나로 독립 실행되므로 사용자가 폴더째 압축해 공유한다
  - `ds/tokens.json` · `ds/components.json` · `assets/tokens.css` · `assets/components.css` — 디자인시스템 · 스타일가이드(스토리북) 입력
- figma: Figma 파일의 프로토타입 연결 + `design/05-prototype/figma/prototype-map.md`
