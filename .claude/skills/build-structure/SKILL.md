---
name: build-structure
description: Phase 2 담당. 게이트 2(화면 구조)는 기획서로 대체 — 기획서를 근거로 screen-contract.json 만 작성한다.
argument-hint: [없음 - local-sources.json planning_docs 자동 참조]
context: fork
agent: structure-builder
background: false
---

# /build-structure

게이트 2 · 화면 구조는 **기획서로 대체**되었다 (2026-12-02).
`screens.md` · `flows.md` 는 만들지 않는다. 기획서를 근거로 `design/02-structure/screen-contract.json` 만 작성한다.

**품질 계약:** `docs/ui-quality.md`를 읽는다.

**요청**: $ARGUMENTS

> 이 스킬은 `structure-builder` 서브에이전트에서 실행된다 (프론트매터 `agent:` 로 고정).
> 역할 경계와 기획서 목록은 `.claude/agents/structure-builder.md` 에 있다.

## 사전 조건

- 기획서 접근 가능: `design/00-spec/local-sources.json` 의 `planning_docs` (네트워크 원본 → 바탕화면 사본)
- `design/00-spec/screens.json` 존재 (화면 목록 기준 · 지금 4화면, 컨셉 확정 후 늘어날 예정)

## 산출물

```
design/02-structure/
└── screen-contract.json  (screens.json 화면 전부 · 필수 상태 · 주 행동 정책 · references 에 기획서 id)
```

## 게이트 2 통과 조건 (`npm run check:structure`)

- 기획서 5개 모두 접근 가능 (제안 문서 2개는 "제안 · 미확정"으로 표시됨)
- `screen-contract.json` 형식 통과 (`npm run check:contract`)
- 계약 화면 수 = screens.json
- 화면마다 `references` 에 기획서 id 1개 이상
- 사용자 승인

## 다음 단계

승인 시 → `/design-concepts` (Phase 2b)
