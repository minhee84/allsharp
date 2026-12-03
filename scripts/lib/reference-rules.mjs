/**
 * 게이트 1 · 레퍼런스 규칙 (2026-12-03 · Figma 레퍼런스 보드 기준)
 *
 * 레퍼런스의 정본은 Figma 레퍼런스 보드다. 누가 찾았든(사용자 · Claude) 보드에 올린 것만 센다.
 * 스크립트는 Figma 를 읽지 못하므로 보드를 읽어 적은 기록(sources.json)을 판정한다.
 *   - 보드 등록          : sources.json 의 `board.fileKey`
 *   - 컨셉(A/B/C)별 건수 : `figma` 항목 중 fileKey 가 보드와 같은 것 (컨셉별 MIN_PER_CONCEPT 건 이상)
 *   - 7축 분석           : `board.analysis` 의 컨셉별 노드 ID (analysis.md 를 대신한다)
 *
 * PC 의 이미지 파일(raw/) · AS-IS 장수 · sources.log.json 은 게이트 조건이 아니다.
 */
import { existsSync, readFileSync } from "node:fs";

export const CONCEPT_KEYS = ["A", "B", "C"];
export const MIN_PER_CONCEPT = 2;
const FILE_KEY = /^[0-9a-zA-Z]{22,128}$/;
const NODE_ID = /^\d+:\d+$/;

/** 보드에 올라간 레퍼런스를 컨셉별로 센다 (common 은 컨셉 건수에 넣지 않는다) */
export function countBoardRefs(cfg) {
  const key = cfg?.board?.fileKey;
  const perConcept = Object.fromEntries(CONCEPT_KEYS.map((k) => [k, 0]));
  for (const f of cfg?.figma ?? []) {
    if (key && f.fileKey === key && NODE_ID.test(f.nodeId ?? "") && f.concept in perConcept) perConcept[f.concept]++;
  }
  return perConcept;
}

export function checkReferenceBoard(sourcesPath) {
  let cfg = null;
  try {
    if (existsSync(sourcesPath)) cfg = JSON.parse(readFileSync(sourcesPath, "utf8"));
  } catch {
    /* 아래 보드 등록 항목에서 보고 */
  }
  const board = cfg?.board;
  const hasBoard = FILE_KEY.test(board?.fileKey ?? "");
  const perConcept = countBoardRefs(cfg);
  const short = CONCEPT_KEYS.filter((k) => perConcept[k] < MIN_PER_CONCEPT);
  const noAnalysis = CONCEPT_KEYS.filter((k) => !NODE_ID.test(board?.analysis?.[k] ?? ""));

  return [
    {
      name: "Figma 레퍼런스 보드 등록",
      pass: hasBoard,
      detail: hasBoard
        ? `${board.name ?? "레퍼런스 보드"} (${board.fileKey}) · 보드 읽은 날 ${board.syncedAt ?? "기록 없음"}`
        : `${sourcesPath} 에 board.fileKey 없음`,
    },
    {
      name: `컨셉별 레퍼런스 ${MIN_PER_CONCEPT}건 이상 (A·B·C · 보드 기준)`,
      pass: hasBoard && short.length === 0,
      detail:
        CONCEPT_KEYS.map((k) => `${k} ${perConcept[k]}건`).join(" · ") +
        (short.length ? ` — 부족: ${short.join(", ")} (보드에 올린 뒤 sources.json figma 에 기록)` : ""),
    },
    {
      name: "컨셉별 7축 분석 (보드)",
      pass: hasBoard && noAnalysis.length === 0,
      detail: noAnalysis.length
        ? `board.analysis 에 노드 ID 없음: ${noAnalysis.join(", ")}`
        : CONCEPT_KEYS.map((k) => `${k} ${board.analysis[k]}`).join(" · "),
    },
  ];
}
