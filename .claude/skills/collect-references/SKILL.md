---
name: collect-references
description: 레퍼런스 수집. 사용자가 준 것 또는 직접 찾은 것을 컨셉별로 Figma 레퍼런스 보드에 올리고 sources.json 에 기록한다. Phase 1의 첫 단계.
argument-hint: [설계기준 파일 경로]
context: fork
agent: reference-collector
background: false
---

# /collect-references

설계기준을 바탕으로 컨셉 3안(A KRDS · B 상업용 ERP · C 해외 ERP)별 레퍼런스를 무료 경로로 수집한다.

**정본은 Figma 레퍼런스 보드다** (2026-12-03). 레퍼런스는 사용자가 찾아서 주기도 하고 찾아달라고 요청하기도 한다. 어느 쪽이든 컨셉별로 보드에 올리고, 보드를 읽어 `sources.json` 의 `board` · `figma` 항목을 맞춘다. PC 의 `raw/` 이미지는 캡처 보관용일 뿐 게이트 조건이 아니다.

**요청**: $ARGUMENTS

> 이 스킬은 `reference-collector` 서브에이전트에서 실행된다 (프론트매터 `agent:` 로 고정).
> 역할 경계·중단 조건은 `.claude/agents/reference-collector.md` 에 있다.
> 분석은 하지 않는다 — `reference-analyzer`가 이어받는다.

## 인자

- **설계기준 파일 경로** (선택): 없으면 `design/00-spec/` 아래 MD 를 쓴다.

## 산출물

```
design/01-references/
├── sources.json            (사용자 승인한 수집 목록 · 커밋)
└── raw/
    ├── internal/           (AS-IS · 사람이 넣음 · 커밋 안 함)
    ├── web/                (capture:refs 결과 · 커밋 안 함)
    ├── manual/             (로그인 필요 화면 · 사람이 넣음 · 커밋 안 함)
    ├── sources.log.json    (출처·캡처 시각 · 커밋)
    └── README.md           (수집 리포트 · 커밋)
```

## 목표

- Figma 레퍼런스 보드 등록 + 컨셉(A·B·C)별 레퍼런스 2건 이상 + 컨셉별 7축 분석 (보드 기준 · 2026-12-03) — `npm run check:references` 가 `sources.json` 기록을 검사
- 권장: 컨셉별 5장, 화면 유형(dashboard · data-grid · form) 고르게

## 다음 단계

- Yes → 보드의 컨셉별 "7축 분석" 작성 (`/analyze-references`)
- No → 여기서 중단, 나중에 재개 가능
